import {
  ensureExamSchema,
  getSql,
  jsonResponse,
  signCertificateRecord,
  timingSafeEqualHex,
} from '../_lib/db.js';

export async function GET(request: Request): Promise<Response> {
  try {
    await ensureExamSchema();
    const sql = getSql();
    const url = new URL(request.url);
    const parts = url.pathname.split('/').filter(Boolean);
    const certId = decodeURIComponent(parts[parts.length - 1] ?? '').trim().toUpperCase();

    if (!/^AKQ-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(certId)) {
      return jsonResponse({ valid: false, reason: 'INVALID_CERT_ID_FORMAT' }, 404);
    }

    const rows = await sql`
      SELECT cert_id, session_id, candidate_name, typing_lang, duration_sec, skin_id,
             net_wpm, raw_wpm, accuracy, consistency, honor_tier,
             correct_chars, incorrect_chars, completed_words, keystroke_count,
             median_dwell_ms, iki_cv, checkpoint_count, server_elapsed_ms,
             integrity_score, integrity_flags, prompt_excerpt, signature_hmac, issued_at, revoked
      FROM verified_certificates
      WHERE cert_id = ${certId}
      LIMIT 1
    `;

    const row = rows[0] as
      | {
          cert_id: string;
          session_id: string;
          candidate_name: string;
          typing_lang: 'en' | 'km';
          duration_sec: number;
          skin_id: string;
          net_wpm: number;
          raw_wpm: number;
          accuracy: string | number;
          consistency: number;
          honor_tier: string;
          correct_chars: number;
          incorrect_chars: number;
          completed_words: number;
          keystroke_count: number;
          median_dwell_ms: number;
          iki_cv: string | number;
          checkpoint_count: number;
          server_elapsed_ms: number;
          integrity_score: number;
          integrity_flags: string[];
          prompt_excerpt: string;
          signature_hmac: string;
          issued_at: string | Date;
          revoked: boolean;
        }
      | undefined;

    if (!row) {
      return jsonResponse({ valid: false, reason: 'CERTIFICATE_NOT_FOUND' }, 404);
    }

    if (row.revoked) {
      return jsonResponse({ valid: false, reason: 'CERTIFICATE_REVOKED' }, 410);
    }

    // Re-verify cryptographic HMAC signature against EXAM_SIGNING_SECRET!
    const issuedAtIso = new Date(row.issued_at).toISOString();
    const accuracyFixed = Number(row.accuracy).toFixed(1);
    const expectedHmac = signCertificateRecord({
      certId: row.cert_id,
      sessionId: row.session_id,
      candidateName: row.candidate_name,
      typingLang: row.typing_lang,
      durationSec: row.duration_sec,
      netWpm: row.net_wpm,
      rawWpm: row.raw_wpm,
      accuracy: accuracyFixed,
      consistency: row.consistency,
      honorTier: row.honor_tier,
      issuedAtIso,
    });

    const signatureValid = timingSafeEqualHex(row.signature_hmac, expectedHmac);
    if (!signatureValid) {
      console.error('[api/certificates] HMAC tamper mismatch for:', certId);
      return jsonResponse({ valid: false, reason: 'SIGNATURE_TAMPER_DETECTED' }, 422);
    }

    const origin = url.origin;
    return jsonResponse(
      {
        valid: true,
        certificate: {
          certId: row.cert_id,
          candidateName: row.candidate_name,
          typingLang: row.typing_lang,
          durationSec: row.duration_sec,
          skinId: row.skin_id,
          netWpm: row.net_wpm,
          rawWpm: row.raw_wpm,
          accuracy: Number(accuracyFixed),
          consistency: row.consistency,
          honorTier: row.honor_tier,
          correctChars: row.correct_chars,
          incorrectChars: row.incorrect_chars,
          completedWords: row.completed_words,
          keystrokeCount: row.keystroke_count,
          medianDwellMs: row.median_dwell_ms,
          ikiCv: Number(row.iki_cv),
          checkpointCount: row.checkpoint_count,
          serverElapsedMs: row.server_elapsed_ms,
          integrityScore: row.integrity_score,
          integrityFlags: Array.isArray(row.integrity_flags) ? row.integrity_flags : [],
          promptExcerpt: row.prompt_excerpt,
          hmacShort: row.signature_hmac.slice(0, 16).toUpperCase(),
          issuedAt: issuedAtIso,
          verifyUrl: `${origin}/verify/${row.cert_id}`,
        },
      },
      200,
      'public, max-age=60'
    );
  } catch (err) {
    console.error('[api/certificates] error:', err);
    return jsonResponse({ valid: false, reason: 'SERVER_ERROR' }, 500);
  }
}
