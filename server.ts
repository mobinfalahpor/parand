import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' }));

// Security headers for API responses
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// --- Admin Auth Configuration (Server-Side Only) ---
const ADMIN_ROUTE_SLUG = (process.env.ADMIN_ROUTE_SLUG || 'panel-7k9m2x-parand').trim().replace(/^\/+|\/+$/g, '');
const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || 'zahravamobin').trim();
const ENV_ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || '').trim();

const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_STORE_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 5;

interface StoredAdminHash {
  username: string;
  salt: string;
  hash: string;
  createdAt: string;
}

interface SessionEntry {
  username: string;
  expiresAt: number;
}

interface AttemptBucket {
  count: number;
  resetAt: number;
}

const sessions = new Map<string, SessionEntry>();
const loginAttempts = new Map<string, AttemptBucket>();
const paymentTransactions = new Map<
  string,
  {
    orderId: string;
    trackingCode: string;
    paymentMethod: 'bank' | 'torobpay' | 'digipay';
    amount: number;
    status: 'awaiting_gateway' | 'pending_verification' | 'paid' | 'failed';
    authority?: string;
    refId?: string;
    createdAt: number;
  }
>();

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex');
  return { salt: usedSalt, hash: derived };
}

function readStoredAdminHash(): StoredAdminHash | null {
  try {
    if (!fs.existsSync(AUTH_STORE_FILE)) return null;
    const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminHash>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string'
    ) {
      return parsed as StoredAdminHash;
    }
    return null;
  } catch {
    return null;
  }
}

function saveStoredAdminHash(record: StoredAdminHash): void {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const target = path.resolve(AUTH_STORE_FILE);
  if (!target.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid auth storage path');
  }
  fs.writeFileSync(target, JSON.stringify(record, null, 2), { mode: 0o600 });
}

function isSlugMatch(candidate: string): boolean {
  const cleaned = candidate.trim().replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned.length > 120) return false;
  return safeEqualString(cleaned, ADMIN_ROUTE_SLUG);
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= MAX_LOGIN_ATTEMPTS) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    bucket.count += 1;
  }
}

function clearAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function verifyPasswordAgainstConfig(username: string, password: string): boolean {
  if (!safeEqualString(username, ADMIN_USERNAME)) {
    return false;
  }
  if (ENV_ADMIN_PASSWORD.length > 0) {
    return safeEqualString(password, ENV_ADMIN_PASSWORD);
  }
  const stored = readStoredAdminHash();
  if (!stored) return false;
  const computed = hashPassword(password, stored.salt).hash;
  return safeEqualString(computed, stored.hash);
}

function requireAdminSession(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Invalid token' });
    return;
  }
  const entry = sessions.get(token);
  if (!entry || Date.now() > entry.expiresAt) {
    sessions.delete(token);
    res.status(401).json({ error: 'Session expired' });
    return;
  }
  res.locals.adminUser = entry.username;
  res.locals.adminToken = token;
  next();
}

function gatewayConfigStatus() {
  return {
    bank: Boolean((process.env.ZARINPAL_MERCHANT_ID || '').trim()),
    torobpay: Boolean((process.env.TOROBPAY_API_KEY || '').trim()),
    digipay: Boolean((process.env.DIGIPAY_API_KEY || '').trim()),
  };
}

// --- Public Utility Routes ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/payments/status', (_req, res) => {
  const configured = gatewayConfigStatus();
  res.json({
    configured,
    anyConfigured: configured.bank || configured.torobpay || configured.digipay,
  });
});

// Verify secret admin route without exposing the slug to clients
app.get('/api/admin/bootstrap', (req, res) => {
  const slug = typeof req.query.slug === 'string' ? req.query.slug : '';
  if (!isSlugMatch(slug)) {
    res.json({ valid: false });
    return;
  }
  const envManaged = ENV_ADMIN_PASSWORD.length > 0;
  const stored = envManaged ? null : readStoredAdminHash();
  res.json({
    valid: true,
    usernameHint: ADMIN_USERNAME,
    envManaged,
    needsSetup: !envManaged && !stored,
    gateways: gatewayConfigStatus(),
  });
});

// First-run password claim (only when ADMIN_PASSWORD env var is unset and no hash exists)
app.post('/api/admin/setup', (req, res) => {
  const slug = typeof req.body?.slug === 'string' ? req.body.slug : '';
  if (!isSlugMatch(slug)) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  if (ENV_ADMIN_PASSWORD.length > 0 || readStoredAdminHash()) {
    res.status(409).json({ error: 'Admin password is already configured.' });
    return;
  }
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!safeEqualString(username, ADMIN_USERNAME)) {
    res.status(400).json({ error: 'نام کاربری نامعتبر است.' });
    return;
  }
  if (password.length < 10) {
    res.status(400).json({ error: 'رمز عبور باید حداقل ۱۰ کاراکتر باشد.' });
    return;
  }
  const { salt, hash } = hashPassword(password);
  saveStoredAdminHash({
    username: ADMIN_USERNAME,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  });
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  sessions.set(token, { username: ADMIN_USERNAME, expiresAt });
  res.status(201).json({ ok: true, token, username: ADMIN_USERNAME, expiresAt });
});

app.post('/api/admin/login', (req, res) => {
  const slug = typeof req.body?.slug === 'string' ? req.body.slug : '';
  if (!isSlugMatch(slug)) {
    res.status(404).json({ error: 'Not found' });
    return;
  }
  const ip = getClientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.allowed) {
    res.status(429).json({
      error: `تلاش‌های ناموفق بیش از حد مجاز. لطفاً ${Math.ceil(rate.retryAfterSec / 60)} دقیقه دیگر دوباره امتحان کنید.`,
    });
    return;
  }
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!username || !password || !verifyPasswordAgainstConfig(username, password)) {
    recordFailedAttempt(ip);
    res.status(401).json({ error: 'نام کاربری یا رمز عبور اشتباه است.' });
    return;
  }
  clearAttempts(ip);
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  sessions.set(token, { username: ADMIN_USERNAME, expiresAt });
  res.json({ ok: true, token, username: ADMIN_USERNAME, expiresAt });
});

app.get('/api/admin/session', requireAdminSession, (_req, res) => {
  res.json({
    ok: true,
    username: res.locals.adminUser,
    gateways: gatewayConfigStatus(),
  });
});

app.post('/api/admin/logout', requireAdminSession, (_req, res) => {
  const token = res.locals.adminToken as string;
  sessions.delete(token);
  res.json({ ok: true });
});

// --- Server-Side Payment Transaction & Verification Scaffold ---
app.post('/api/payments/create', async (req, res) => {
  const body = req.body ?? {};
  const idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.trim() : '';
  const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
  const paymentMethod = body.paymentMethod as 'bank' | 'torobpay' | 'digipay';
  const amount = Number(body.amount);

  if (
    !idempotencyKey ||
    !/^[a-zA-Z0-9_-]{6,80}$/.test(idempotencyKey) ||
    !orderId ||
    !/^[a-zA-Z0-9_-]{6,64}$/.test(orderId) ||
    !['bank', 'torobpay', 'digipay'].includes(paymentMethod) ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    res.status(400).json({ error: 'اطلاعات تراکنش نامعتبر است.' });
    return;
  }

  // Prevent duplicate orders/transactions
  const existingTx = paymentTransactions.get(idempotencyKey);
  if (existingTx) {
    res.json({
      ok: true,
      duplicate: true,
      mode: existingTx.authority ? 'live_redirect' : 'pending_gateway',
      orderId: existingTx.orderId,
      trackingCode: existingTx.trackingCode,
      paymentStatus: existingTx.status,
      authority: existingTx.authority,
    });
    return;
  }

  const trackingCode = `PRN-${crypto.randomInt(100000, 999999)}`;
  const configured = gatewayConfigStatus();
  const isLive = configured[paymentMethod];

  if (!isLive) {
    paymentTransactions.set(idempotencyKey, {
      orderId,
      trackingCode,
      paymentMethod,
      amount,
      status: 'awaiting_gateway',
      createdAt: Date.now(),
    });
    res.json({
      ok: true,
      mode: 'pending_gateway',
      gatewayConfigured: false,
      orderId,
      trackingCode,
      paymentStatus: 'awaiting_gateway',
      message:
        'درگاه پرداخت آنلاین هنوز متصل نشده است. سفارش شما با وضعیت «در انتظار پرداخت» ثبت شد و هیچ مبلغی از حساب شما کسر نشده است.',
    });
    return;
  }

  // Real Zarinpal gateway initiation when ZARINPAL_MERCHANT_ID is configured
  if (paymentMethod === 'bank') {
    const merchantId = (process.env.ZARINPAL_MERCHANT_ID || '').trim();
    const baseUrl = (process.env.APP_URL || '').replace(/\/+$/, '');
    const callbackUrl = `${baseUrl}/?paymentCallback=1&orderId=${encodeURIComponent(orderId)}`;
    try {
      const gwRes = await fetch('https://payment.zarinpal.com/pg/v4/payment/request.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          merchant_id: merchantId,
          amount: Math.round(amount * 10), // Toman -> Rial
          description: `سفارش پرند استایل ${orderId}`,
          callback_url: callbackUrl,
        }),
      });
      const gwData = (await gwRes.json()) as {
        data?: { code?: number; authority?: string };
      };
      if (gwData?.data?.code === 100 && gwData.data.authority) {
        const authority = gwData.data.authority;
        paymentTransactions.set(idempotencyKey, {
          orderId,
          trackingCode,
          paymentMethod,
          amount,
          status: 'pending_verification',
          authority,
          createdAt: Date.now(),
        });
        res.json({
          ok: true,
          mode: 'live_redirect',
          gatewayConfigured: true,
          orderId,
          trackingCode,
          authority,
          paymentStatus: 'pending_verification',
          redirectUrl: `https://payment.zarinpal.com/pg/StartPay/${encodeURIComponent(authority)}`,
        });
        return;
      }
      res.status(502).json({ error: 'اتصال به درگاه بانکی برقرار نشد.' });
      return;
    } catch {
      res.status(502).json({ error: 'خطا در برقراری ارتباط با درگاه بانکی.' });
      return;
    }
  }

  // TorobPay / DigiPay merchant credentials require provider-specific endpoint setup
  res.status(503).json({
    error: 'این روش پرداخت اعتباری در انتظار تکمیل اتصال رسمی پذیرنده است.',
  });
});

app.post('/api/payments/verify', async (req, res) => {
  const merchantId = (process.env.ZARINPAL_MERCHANT_ID || '').trim();
  if (!merchantId) {
    res.status(503).json({ error: 'درگاه بانکی هنوز متصل نشده است.' });
    return;
  }
  const authority = typeof req.body?.authority === 'string' ? req.body.authority.trim() : '';
  const amount = Number(req.body?.amount);
  if (!authority || !Number.isFinite(amount) || amount <= 0) {
    res.status(400).json({ error: 'پارامترهای تأیید تراکنش نامعتبر است.' });
    return;
  }
  try {
    const gwRes = await fetch('https://payment.zarinpal.com/pg/v4/payment/verify.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        merchant_id: merchantId,
        amount: Math.round(amount * 10),
        authority,
      }),
    });
    const gwData = (await gwRes.json()) as {
      data?: { code?: number; ref_id?: number | string };
    };
    if (gwData?.data?.code === 100 || gwData?.data?.code === 101) {
      res.json({ ok: true, paid: true, refId: String(gwData.data.ref_id ?? '') });
      return;
    }
    res.status(402).json({ ok: false, paid: false, error: 'پرداخت توسط بانک تأیید نشد.' });
  } catch {
    res.status(502).json({ ok: false, paid: false, error: 'خطا در استعلام وضعیت پرداخت.' });
  }
});

// --- Discount Code Validation Helper ---
app.post('/api/discounts/validate', (req, res) => {
  const raw = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  if (!/^[A-Z0-9_-]{2,40}$/.test(raw)) {
    res.status(400).json({ ok: false, error: 'فرمت کد تخفیف نامعتبر است.' });
    return;
  }
  res.json({ ok: true, code: raw });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Parand Style server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
