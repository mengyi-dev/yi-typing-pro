import {
  evaluateExamSubmission,
  RawKeystrokeEvent,
  ServerCheckpoint,
} from '../_lib/antiCheat.js';
import {
  ensureExamSchema,
  generateCertId,
  getClientIpHash,
  getSql,
  jsonResponse,
  signCertificateRecord,
  signSessionToken,
  timingSafeEqualHex,
} from '../_lib/db.js';

export async function POST(request: Request): Promise<Response> {
  try {
    await ensureExamSchema();
    const sql = getSql();
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid JSON body.' }, 400);
    }

    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
    const sessionToken = typeof body.sessionToken === 'string' ? body.sessionToken.trim() : '';
    const events = Array.isArray(body.events) ? (body.events as RawKeystrokeEvent[]) : [];
    const blurCount = Math.max(0, Math.floor(Number(body.blurCount) || 0));
    const totalBlurMs = Math.max(0, Math.floor(Number(body.totalBlurMs) || 0));
    const pasteAttempts = Math.max(0, Math.floor(Number(body.pasteAttempts) || 0));
    const untrustedCount = Math.max(0, Math.floor(Number(body.untrustedCount) || 0));

    if (!sessionId || !sessionToken) {
      return jsonResponse({ error: 'Missing session credentials.' }, 400);
    }
    if (events.length > 4500) {
      return jsonResponse({ error: 'Keystroke telemetry exceeds safety limit.' }, 413);
    }

    const ipHash = getClientIpHash(request);

    // Fetch session & verify HMAC BEFORE mutating state
    const rows = await sql`
      SELECT id, candidate_name, typing_lang, duration_sec, skin_id, playground_id,
             prompt_words, prompt_hash, nonce, started_at, expires_at, status, checkpoints
      FROM exam_sessions
      WHERE id = ${sessionId}
      LIMIT 1
    `;
    const session = rows[0] as
      | {
          id: string;
          candidate_name: string;
          typing_lang: 'en' | 'km';
          duration_sec: 30 | 60 | 120;
          skin_id: string;
          playground_id: string;
          prompt_words: string[];
          prompt_hash: string;
          nonce: string;
          started_at: string;
          expires_at: string;
          status: string;
          checkpoints: ServerCheckpoint[];
        }
      | undefined;

    if (!session) {
      return jsonResponse({ error: 'Exam session not found.' }, 404);
    }

    const expectedToken = signSessionToken({
      sessionId: session.id,
      candidateName: session.candidate_name,
      promptHash: session.prompt_hash,
      nonce: session.nonce,
      durationSec: session.duration_sec,
      typingLang: session.typing_lang,
    });
    if (!timingSafeEqualHex(sessionToken, expectedToken)) {
      return jsonResponse({ error: 'Invalid session signature.' }, 403);
    }

    // Atomic single-use claim prevents replay & concurrent double-submit race conditions!
    const claimed = await sql`
      UPDATE exam_sessions
      SET status = 'rejected', reject_reason = 'PROCESSING'
      WHERE id = ${sessionId} AND status = 'active'
      RETURNING id
    `;
    if (claimed.length === 0) {
      return jsonResponse({ error: 'This exam session was already submitted or expired.' }, 409);
    }

    const submittedAtMs = Date.now();
    const evalResult = evaluateExamSubmission({
      promptWords: Array.isArray(session.prompt_words) ? session.prompt_words : [],
      typingLang: session.typing_lang,
      durationSec: session.duration_sec,
      startedAtMs: new Date(session.started_at).getTime(),
      submittedAtMs,
      checkpoints: Array.isArray(session.checkpoints) ? session.checkpoints : [],
      events,
      blurCount,
      totalBlurMs,
      pasteAttempts,
      untrustedCount,
    });

    if (!evalResult.passed) {
      const reasonStr = evalResult.reasons.join(', ');
      await sql`
        UPDATE exam_sessions
        SET status = 'rejected', reject_reason = ${reasonStr}
        WHERE id = ${sessionId}
      `;
      await sql`
        INSERT INTO exam_audit_logs (session_id, event_type, reason_codes, metrics_summary, client_ip_hash)
        VALUES (
          ${sessionId},
          'REJECT',
          ${JSON.stringify(evalResult.reasons)}::jsonb,
          ${JSON.stringify({
            netWpm: evalResult.netWpm,
            accuracy: evalResult.accuracy,
            keystrokeCount: evalResult.keystrokeCount,
            medianDwellMs: evalResult.medianDwellMs,
            ikiCv: evalResult.ikiCv,
            checkpointCount: evalResult.checkpointCount,
            serverElapsedMs: evalResult.serverElapsedMs,
          })}::jsonb,
          ${ipHash}
        )
      `;

      return jsonResponse({
        passed: false,
        verified: false,
        reasons: evalResult.reasons,
        metrics: {
          netWpm: evalResult.netWpm,
          rawWpm: evalResult.rawWpm,
          accuracy: evalResult.accuracy,
          consistency: evalResult.consistency,
          completedWords: evalResult.completedWords,
          correctChars: evalResult.correctChars,
          incorrectChars: evalResult.incorrectChars,
          integrityScore: evalResult.integrityScore,
        },
      });
    }

    // PASSED ALL SERVER ANTI-CHEAT CHECKS -> Issue immutable HMAC-signed Certificate in Postgres!
    const certId = generateCertId();
    const issuedAtDate = new Date(submittedAtMs);
    const issuedAtIso = issuedAtDate.toISOString();
    const accuracyFixed = evalResult.accuracy.toFixed(1);

    const signatureHmac = signCertificateRecord({
      certId,
      sessionId,
      candidateName: session.candidate_name,
      typingLang: session.typing_lang,
      durationSec: session.duration_sec,
      netWpm: evalResult.netWpm,
      rawWpm: evalResult.rawWpm,
      accuracy: accuracyFixed,
      consistency: evalResult.consistency,
      honorTier: evalResult.honorTier,
      issuedAtIso,
    });

    await sql`
      INSERT INTO verified_certificates (
        cert_id, session_id, candidate_name, typing_lang, duration_sec, skin_id,
        net_wpm, raw_wpm, accuracy, consistency, honor_tier,
        correct_chars, incorrect_chars, completed_words, keystroke_count,
        median_dwell_ms, iki_cv, checkpoint_count, server_elapsed_ms,
        integrity_score, integrity_flags, prompt_excerpt, signature_hmac, issued_at
      ) VALUES (
        ${certId},
        ${sessionId},
        ${session.candidate_name},
        ${session.typing_lang},
        ${session.duration_sec},
        ${session.skin_id},
        ${evalResult.netWpm},
        ${evalResult.rawWpm},
        ${Number(accuracyFixed)},
        ${evalResult.consistency},
        ${evalResult.honorTier},
        ${evalResult.correctChars},
        ${evalResult.incorrectChars},
        ${evalResult.completedWords},
        ${evalResult.keystrokeCount},
        ${evalResult.medianDwellMs},
        ${evalResult.ikiCv},
        ${evalResult.checkpointCount},
        ${evalResult.serverElapsedMs},
        ${evalResult.integrityScore},
        ${JSON.stringify(evalResult.flags)}::jsonb,
        ${evalResult.promptExcerpt},
        ${signatureHmac},
        ${issuedAtIso}
      )
    `;

    await sql`
      UPDATE exam_sessions
      SET status = 'completed', reject_reason = NULL
      WHERE id = ${sessionId}
    `;

    await sql`
      INSERT INTO exam_audit_logs (session_id, event_type, reason_codes, metrics_summary, client_ip_hash)
      VALUES (
        ${sessionId},
        'PASS',
        ${JSON.stringify(evalResult.flags)}::jsonb,
        ${JSON.stringify({
          certId,
          netWpm: evalResult.netWpm,
          accuracy: evalResult.accuracy,
          integrityScore: evalResult.integrityScore,
        })}::jsonb,
        ${ipHash}
      )
    `;

    const origin = new URL(request.url).origin;
    const verifyUrl = `${origin}/verify/${certId}`;

    return jsonResponse({
      passed: true,
      verified: true,
      certificate: {
        certId,
        candidateName: session.candidate_name,
        typingLang: session.typing_lang,
        durationSec: session.duration_sec,
        skinId: session.skin_id,
        netWpm: evalResult.netWpm,
        rawWpm: evalResult.rawWpm,
        accuracy: Number(accuracyFixed),
        consistency: evalResult.consistency,
        honorTier: evalResult.honorTier,
        correctChars: evalResult.correctChars,
        incorrectChars: evalResult.incorrectChars,
        completedWords: evalResult.completedWords,
        keystrokeCount: evalResult.keystrokeCount,
        medianDwellMs: evalResult.medianDwellMs,
        ikiCv: evalResult.ikiCv,
        checkpointCount: evalResult.checkpointCount,
        serverElapsedMs: evalResult.serverElapsedMs,
        integrityScore: evalResult.integrityScore,
        promptExcerpt: evalResult.promptExcerpt,
        hmacShort: signatureHmac.slice(0, 16).toUpperCase(),
        issuedAt: issuedAtIso,
        verifyUrl,
      },
    });
  } catch (err) {
    console.error('[api/exam/submit] error:', err);
    return jsonResponse({ error: 'Failed to verify and grade official exam.' }, 500);
  }
}
