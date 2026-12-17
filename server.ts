import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 60 * 1000;

// Ephemeral fallback signing key when ADMIN_SESSION_SECRET is not configured
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface StoredAdminHash {
  salt: string;
  hash: string;
}

// Server-side in-memory store for first-run claimed admin hash (used only when ADMIN_PASSCODE env is unset)
let claimedAdminHash: StoredAdminHash | null = null;
const revokedTokens = new Map<string, number>();
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getEnvAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || '';
}

function constantTimeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPasswordScrypt(password: string, saltHex?: string): StoredAdminHash {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPasswordScrypt(password: string, stored: StoredAdminHash): boolean {
  const derived = crypto.scryptSync(password, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function createSignedToken(): string {
  const jti = crypto.randomBytes(16).toString('hex');
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', jti, exp })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifySignedToken(token: string): { jti: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      jti?: string;
      exp?: number;
    };
    if (decoded.role !== 'admin' || !decoded.jti || typeof decoded.exp !== 'number') {
      return null;
    }
    if (Date.now() > decoded.exp) {
      return null;
    }
    const revokedExp = revokedTokens.get(decoded.jti);
    if (revokedExp !== undefined) {
      return null;
    }
    return { jti: decoded.jti, exp: decoded.exp };
  } catch {
    return null;
  }
}

function cleanupExpiredMaps() {
  const now = Date.now();
  for (const [jti, exp] of revokedTokens.entries()) {
    if (now > exp) revokedTokens.delete(jti);
  }
  for (const [ip, entry] of failedAttempts.entries()) {
    if (now > entry.resetAt) failedAttempts.delete(ip);
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim() || null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  cleanupExpiredMaps();
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Autentikasi admin diperlukan.' });
    return;
  }
  const verified = verifySignedToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Sesi admin tidak valid atau sudah berakhir.' });
    return;
  }
  res.locals.adminSession = verified;
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Check whether admin password is configured via env or claimed on first run
  app.get('/api/admin/status', (_req, res) => {
    const envPasscode = getEnvAdminPasscode();
    const usingEnvPasscode = envPasscode.length > 0;
    const isClaimed = claimedAdminHash !== null;
    res.json({
      configured: usingEnvPasscode || isClaimed,
      needsSetup: !usingEnvPasscode && !isClaimed,
      usingEnvPasscode,
    });
  });

  // One-time bootstrap route when ADMIN_PASSCODE env is unset and no hash is claimed yet
  app.post('/api/admin/setup', (req, res) => {
    const envPasscode = getEnvAdminPasscode();
    if (envPasscode.length > 0 || claimedAdminHash !== null) {
      res.status(409).json({
        error: 'Kata sandi admin sudah dikonfigurasi dan tidak dapat diatur ulang di sini.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.trim().length < 8) {
      res.status(400).json({ error: 'Kata sandi admin minimal 8 karakter.' });
      return;
    }

    claimedAdminHash = hashPasswordScrypt(password);
    const token = createSignedToken();
    res.status(201).json({ token, expiresInMs: SESSION_TTL_MS });
  });

  // Server-verified admin login
  app.post('/api/admin/login', (req, res) => {
    cleanupExpiredMaps();
    const clientIp = req.ip || 'unknown';
    const attempt = failedAttempts.get(clientIp);
    if (attempt && attempt.count >= MAX_LOGIN_ATTEMPTS && Date.now() < attempt.resetAt) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan gagal. Coba lagi dalam 1 menit.',
      });
      return;
    }

    const envPasscode = getEnvAdminPasscode();
    if (envPasscode.length === 0 && claimedAdminHash === null) {
      res.status(409).json({
        error: 'Kata sandi admin belum diatur. Silakan buat kata sandi terlebih dahulu.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Masukkan kata sandi admin.' });
      return;
    }

    let valid = false;
    if (envPasscode.length > 0) {
      valid = constantTimeCompareStrings(password, envPasscode);
    } else if (claimedAdminHash !== null) {
      valid = verifyPasswordScrypt(password, claimedAdminHash);
    }

    if (!valid) {
      const current = failedAttempts.get(clientIp);
      if (!current || Date.now() > current.resetAt) {
        failedAttempts.set(clientIp, { count: 1, resetAt: Date.now() + LOGIN_WINDOW_MS });
      } else {
        current.count += 1;
      }
      res.status(401).json({ error: 'Kata sandi admin salah.' });
      return;
    }

    failedAttempts.delete(clientIp);
    const token = createSignedToken();
    res.json({ token, expiresInMs: SESSION_TTL_MS });
  });

  app.get('/api/admin/verify-session', requireAdminAuth, (_req, res) => {
    res.json({ authenticated: true });
  });

  app.post('/api/admin/logout', requireAdminAuth, (_req, res) => {
    const session = res.locals.adminSession as { jti: string; exp: number } | undefined;
    if (session) {
      revokedTokens.set(session.jti, session.exp);
    }
    res.json({ ok: true });
  });

  // Protected admin action endpoint so mutations verify server-side admin auth
  app.post('/api/admin/action', requireAdminAuth, (req, res) => {
    const actionType = typeof req.body?.type === 'string' ? req.body.type : '';
    const allowedTypes = new Set([
      'add_match',
      'delete_match',
      'update_tribun',
      'verify_order',
    ]);
    if (!allowedTypes.has(actionType)) {
      res.status(400).json({ error: 'Jenis aksi admin tidak valid.' });
      return;
    }
    res.json({ authorized: true, actionType });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TiketBola server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
