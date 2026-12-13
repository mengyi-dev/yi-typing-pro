import crypto from 'node:crypto';
import { neon, NeonQueryFunction } from '@neondatabase/serverless';

let _sql: NeonQueryFunction<false, false> | null = null;
let _schemaReadyPromise: Promise<void> | null = null;

export function getSql(): NeonQueryFunction<false, false> {
  if (!_sql) {
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!url) {
      throw new Error('DATABASE_URL is not configured on this server.');
    }
    _sql = neon(url);
  }
  return _sql;
}

export async function ensureExamSchema(): Promise<void> {
  if (!_schemaReadyPromise) {
    _schemaReadyPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS exam_sessions (
          id              TEXT PRIMARY KEY,
          candidate_name  TEXT NOT NULL,
          typing_lang     TEXT NOT NULL CHECK (typing_lang IN ('en', 'km')),
          duration_sec    INTEGER NOT NULL CHECK (duration_sec IN (30, 60, 120)),
          skin_id         TEXT NOT NULL,
          playground_id   TEXT NOT NULL,
          prompt_words    JSONB NOT NULL,
          prompt_hash     TEXT NOT NULL,
          nonce           TEXT NOT NULL,
          started_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          expires_at      TIMESTAMPTZ NOT NULL,
          status          TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'rejected', 'expired')),
          checkpoints     JSONB NOT NULL DEFAULT '[]'::jsonb,
          reject_reason   TEXT,
          client_ip_hash  TEXT NOT NULL,
          user_agent      TEXT
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_exam_sessions_ip_time
        ON exam_sessions (client_ip_hash, started_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS verified_certificates (
          cert_id            TEXT PRIMARY KEY,
          session_id         TEXT NOT NULL UNIQUE REFERENCES exam_sessions(id),
          candidate_name     TEXT NOT NULL,
          typing_lang        TEXT NOT NULL CHECK (typing_lang IN ('en', 'km')),
          duration_sec       INTEGER NOT NULL,
          skin_id            TEXT NOT NULL,
          net_wpm            INTEGER NOT NULL,
          raw_wpm            INTEGER NOT NULL,
          accuracy           NUMERIC(5,1) NOT NULL,
          consistency        INTEGER NOT NULL,
          honor_tier         TEXT NOT NULL,
          correct_chars      INTEGER NOT NULL,
          incorrect_chars    INTEGER NOT NULL,
          completed_words    INTEGER NOT NULL,
          keystroke_count    INTEGER NOT NULL,
          median_dwell_ms    INTEGER NOT NULL,
          iki_cv             NUMERIC(6,3) NOT NULL,
          checkpoint_count   INTEGER NOT NULL,
          server_elapsed_ms  INTEGER NOT NULL,
          integrity_score    INTEGER NOT NULL,
          integrity_flags    JSONB NOT NULL DEFAULT '[]'::jsonb,
          prompt_excerpt     TEXT NOT NULL,
          signature_hmac     TEXT NOT NULL,
          issued_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          revoked            BOOLEAN NOT NULL DEFAULT FALSE
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_verified_certs_issued
        ON verified_certificates (issued_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS exam_audit_logs (
          id              BIGSERIAL PRIMARY KEY,
          session_id      TEXT,
          event_type      TEXT NOT NULL,
          reason_codes    JSONB NOT NULL DEFAULT '[]'::jsonb,
          metrics_summary JSONB NOT NULL DEFAULT '{}'::jsonb,
          client_ip_hash  TEXT NOT NULL,
          created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      _schemaReadyPromise = null;
      throw err;
    });
  }
  await _schemaReadyPromise;
}

export function getSigningSecret(): string {
  const secret = process.env.EXAM_SIGNING_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('EXAM_SIGNING_SECRET is not configured.');
  }
  return secret;
}

export function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function hmacSha256Hex(payload: string): string {
  return crypto.createHmac('sha256', getSigningSecret()).update(payload, 'utf8').digest('hex');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try {
    const ba = Buffer.from(a, 'hex');
    const bb = Buffer.from(b, 'hex');
    if (ba.length !== bb.length || ba.length === 0) return false;
    return crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

export function getClientIpHash(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for') ?? '';
  const realIp = forwarded.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  return hmacSha256Hex(`ip:${realIp}`).slice(0, 32);
}

export function generateSessionId(): string {
  return `EXM-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
}

export function generateCertId(): string {
  const raw = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `AKQ-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function generateNonce(): string {
  return crypto.randomBytes(16).toString('hex');
}

export function signSessionToken(params: {
  sessionId: string;
  candidateName: string;
  promptHash: string;
  nonce: string;
  durationSec: number;
  typingLang: string;
}): string {
  const canonical = `${params.sessionId}|${params.candidateName}|${params.promptHash}|${params.nonce}|${params.durationSec}|${params.typingLang}`;
  return hmacSha256Hex(`session:${canonical}`);
}

export function signCertificateRecord(params: {
  certId: string;
  sessionId: string;
  candidateName: string;
  typingLang: string;
  durationSec: number;
  netWpm: number;
  rawWpm: number;
  accuracy: string;
  consistency: number;
  honorTier: string;
  issuedAtIso: string;
}): string {
  const canonical = [
    params.certId,
    params.sessionId,
    params.candidateName,
    params.typingLang,
    params.durationSec,
    params.netWpm,
    params.rawWpm,
    params.accuracy,
    params.consistency,
    params.honorTier,
    params.issuedAtIso,
  ].join('|');
  return hmacSha256Hex(`cert:${canonical}`);
}

export function jsonResponse(body: unknown, status = 200, cacheControl = 'no-store'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
