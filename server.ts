import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

const PORT = 3000;
const INITIAL_ADMIN_EMAIL = 'gracaonesim@gmail.com';
const PRIVATE_RECEIPTS_DIR = path.resolve(process.cwd(), 'private_uploads', 'receipts');

fs.mkdirSync(PRIVATE_RECEIPTS_DIR, { recursive: true });

// Guarded firebase-admin initialization strictly for verifying ID tokens (zero IAM needed).
const adminApp =
  firebaseConfig.projectId && firebaseConfig.projectId !== 'remixed-project-id'
    ? getApps().length
      ? getApp()
      : initializeApp({ projectId: firebaseConfig.projectId })
    : null;

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'application/pdf': '.pdf',
};

function matchesMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'application/pdf') {
    return (
      buffer[0] === 0x25 && // %
      buffer[1] === 0x50 && // P
      buffer[2] === 0x44 && // D
      buffer[3] === 0x46 // F
    );
  }
  return false;
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._\- ]/g, '_');
  return base.slice(0, 180) || 'justificante';
}

function resolveSafeReceiptPath(storageKey: string): string | null {
  if (!/^[a-f0-9-]{20,80}\.(jpg|png|pdf)$/.test(storageKey)) {
    return null;
  }
  const resolved = path.resolve(PRIVATE_RECEIPTS_DIR, storageKey);
  if (!resolved.startsWith(PRIVATE_RECEIPTS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // Hard server ceiling; configurable <= 5MB enforced dynamically per request
  },
});

// Optional SMTP transporter configured exclusively via environment variables
function getMailTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) {
    return null;
  }
  const port = Number(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true';
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

async function verifyAdminBearer(
  req: express.Request,
  res: express.Response
): Promise<{ email: string; uid: string } | null> {
  if (!adminApp) {
    res.status(503).json({ error: 'Verificación de autenticación no disponible.' });
    return null;
  }
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Autenticación requerida.' });
    return null;
  }
  const idToken = header.slice('Bearer '.length).trim();
  if (!idToken) {
    res.status(401).json({ error: 'Token de sesión inválido.' });
    return null;
  }
  try {
    const decoded = await getAuth(adminApp).verifyIdToken(idToken);
    if (!decoded.email || decoded.email_verified !== true) {
      res.status(403).json({ error: 'Correo electrónico no verificado.' });
      return null;
    }
    const extraAdmins = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const allowedEmails = new Set([INITIAL_ADMIN_EMAIL.toLowerCase(), ...extraAdmins]);
    if (!allowedEmails.has(decoded.email.toLowerCase())) {
      res.status(403).json({ error: 'Permisos insuficientes para acceder a este recurso.' });
      return null;
    }
    return { email: decoded.email, uid: decoded.uid };
  } catch {
    res.status(401).json({ error: 'Sesión expirada o no válida.' });
    return null;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Simple in-memory rate limit for receipt uploads and email notifications
  const ipBuckets = new Map<string, { count: number; resetAt: number }>();
  const checkRateLimit = (key: string, max: number, windowMs: number): boolean => {
    const now = Date.now();
    const bucket = ipBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      ipBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (bucket.count >= max) return false;
    bucket.count += 1;
    return true;
  };

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, smtpConfigured: Boolean(getMailTransporter()) });
  });

  // Private upload endpoint for customer bank transfer proof (JPG, JPEG, PNG, PDF)
  app.post('/api/receipts/upload', upload.single('receipt'), (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`upload:${ip}`, 20, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Demasiados intentos. Inténtalo de nuevo en unos minutos.' });
      return;
    }

    const file = req.file;
    const orderCode = String(req.body?.orderCode || '').trim().toUpperCase();
    const maxMbRaw = Number(req.body?.maxSizeMb || 5);
    const maxMb = Number.isFinite(maxMbRaw) && maxMbRaw >= 1 && maxMbRaw <= 10 ? maxMbRaw : 5;

    if (!/^CV-[0-9A-Z-]{3,28}$/.test(orderCode)) {
      res.status(400).json({ error: 'Código de pedido no válido.' });
      return;
    }
    if (!file) {
      res.status(400).json({ error: 'Debes adjuntar un archivo de justificante.' });
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      res.status(400).json({ error: 'Formato no admitido. Solo se aceptan JPG, JPEG, PNG o PDF.' });
      return;
    }
    if (file.size <= 0 || file.size > maxMb * 1024 * 1024) {
      res.status(400).json({ error: `El archivo supera el tamaño máximo permitido de ${maxMb} MB.` });
      return;
    }
    if (!matchesMagicBytes(file.buffer, file.mimetype)) {
      res.status(400).json({ error: 'El contenido del archivo no coincide con su formato declarado.' });
      return;
    }

    const ext = MIME_TO_EXT[file.mimetype];
    const storageKey = `${crypto.randomUUID()}${ext}`;
    const safePath = resolveSafeReceiptPath(storageKey);
    if (!safePath) {
      res.status(500).json({ error: 'No se pudo almacenar el justificante.' });
      return;
    }

    try {
      fs.writeFileSync(safePath, file.buffer, { mode: 0o600 });
      res.status(201).json({
        storageKey,
        originalFileName: sanitizeFileName(file.originalname),
        mimeType: file.mimetype,
        fileSize: file.size,
      });
    } catch (err) {
      console.error('Receipt write error:', err);
      res.status(500).json({ error: 'Error al guardar el justificante en el servidor.' });
    }
  });

  // Protected admin endpoint to preview/download private receipt files
  app.get('/api/admin/receipts/:storageKey', async (req, res) => {
    const admin = await verifyAdminBearer(req, res);
    if (!admin) return;

    const storageKey = String(req.params.storageKey || '');
    const safePath = resolveSafeReceiptPath(storageKey);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).json({ error: 'Justificante no encontrado.' });
      return;
    }

    const ext = path.extname(storageKey).toLowerCase();
    const contentType =
      ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png' : 'image/jpeg';

    res.setHeader('Content-Type', contentType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    if (req.query.download === '1') {
      res.setHeader('Content-Disposition', `attachment; filename="${storageKey}"`);
    } else {
      res.setHeader('Content-Disposition', `inline; filename="${storageKey}"`);
    }
    res.sendFile(safePath);
  });

  // Email notification dispatcher (real SMTP when configured, clean server log fallback otherwise)
  app.post('/api/notifications/send', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`mail:${ip}`, 30, 10 * 60 * 1000)) {
      res.status(429).json({ error: 'Límite de notificaciones alcanzado.' });
      return;
    }

    const { orderCode, event, recipientEmail, subject, body } = req.body || {};
    const validEvents = new Set([
      'pedido_creado',
      'instrucciones_pago_enviadas',
      'justificante_recibido',
      'pago_confirmado',
      'pago_rechazado',
      'pedido_preparado',
      'pedido_enviado',
      'pedido_entregado',
      'pedido_cancelado',
    ]);
    const guestEvents = new Set([
      'pedido_creado',
      'instrucciones_pago_enviadas',
      'justificante_recibido',
    ]);

    if (
      typeof orderCode !== 'string' ||
      !/^CV-[0-9A-Z-]{3,28}$/.test(orderCode) ||
      typeof event !== 'string' ||
      !validEvents.has(event) ||
      typeof recipientEmail !== 'string' ||
      !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(recipientEmail) ||
      typeof subject !== 'string' ||
      subject.trim().length < 2 ||
      subject.length > 200 ||
      typeof body !== 'string' ||
      body.length > 4000
    ) {
      res.status(400).json({ error: 'Datos de notificación no válidos.' });
      return;
    }

    if (!guestEvents.has(event)) {
      const admin = await verifyAdminBearer(req, res);
      if (!admin) return;
    }

    const transporter = getMailTransporter();
    if (!transporter) {
      res.status(200).json({
        status: 'registrado',
        smtpConfigured: false,
        message: 'Notificación registrada (SMTP no configurado en este entorno).',
      });
      return;
    }

    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'CASAVERA <pedidos@casavera.es>',
        to: recipientEmail,
        subject: subject.trim(),
        text: body,
      });
      res.status(200).json({
        status: 'enviado',
        smtpConfigured: true,
        message: 'Correo enviado correctamente.',
      });
    } catch (err) {
      console.error('SMTP dispatch error:', err);
      res.status(502).json({
        status: 'error',
        smtpConfigured: true,
        error: 'No se pudo enviar el correo mediante SMTP.',
      });
    }
  });

  // Mount Vite middleware in development or serve built dist/ in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CASAVERA server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
