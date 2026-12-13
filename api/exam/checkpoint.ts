import {
  ensureExamSchema,
  getSql,
  jsonResponse,
  signSessionToken,
  timingSafeEqualHex,
} from '../_lib/db.js';
import type { ServerCheckpoint } from '../_lib/antiCheat.js';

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
    const eventCount = Math.max(0, Math.min(5000, Math.floor(Number(body.eventCount) || 0)));
    const clientElapsedMs = Math.max(0, Math.min(200_000, Math.floor(Number(body.clientElapsedMs) || 0)));
    const chainHash = typeof body.chainHash === 'string' ? body.chainHash.trim().slice(0, 16) : '';
    const blurCount = Math.max(0, Math.min(100, Math.floor(Number(body.blurCount) || 0)));

    if (!sessionId || !sessionToken || !/^[0-9a-f]{8}$/i.test(chainHash)) {
      return jsonResponse({ error: 'Invalid checkpoint parameters.' }, 400);
    }

    const rows = await sql`
      SELECT id, candidate_name, typing_lang, duration_sec, prompt_hash, nonce, status, expires_at, checkpoints
      FROM exam_sessions
      WHERE id = ${sessionId}
      LIMIT 1
    `;
    const session = rows[0] as
      | {
          id: string;
          candidate_name: string;
          typing_lang: string;
          duration_sec: number;
          prompt_hash: string;
          nonce: string;
          status: string;
          expires_at: string;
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

    if (session.status !== 'active' || Date.now() > new Date(session.expires_at).getTime()) {
      return jsonResponse({ error: 'Exam session is no longer active.' }, 409);
    }

    const existing = Array.isArray(session.checkpoints) ? session.checkpoints : [];
    if (existing.length >= 20) {
      return jsonResponse({ ok: true, count: existing.length });
    }

    const nextCp: ServerCheckpoint = {
      serverMs: Date.now(),
      clientElapsedMs,
      eventCount,
      chainHash: chainHash.toLowerCase(),
      blurCount,
    };

    const updated = [...existing, nextCp];
    await sql`
      UPDATE exam_sessions
      SET checkpoints = ${JSON.stringify(updated)}::jsonb
      WHERE id = ${sessionId} AND status = 'active'
    `;

    return jsonResponse({ ok: true, count: updated.length });
  } catch (err) {
    console.error('[api/exam/checkpoint] error:', err);
    return jsonResponse({ error: 'Failed to record exam checkpoint.' }, 500);
  }
}
