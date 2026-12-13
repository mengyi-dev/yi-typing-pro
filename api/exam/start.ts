import {
  ensureExamSchema,
  generateNonce,
  generateSessionId,
  getClientIpHash,
  getSql,
  jsonResponse,
  sha256Hex,
  signSessionToken,
} from '../_lib/db.js';
import { generateServerExamPrompt } from '../_lib/examPrompts.js';

const VALID_SKINS = new Set(['krama', 'guardian', 'hanuman', 'cybercat', 'naga', 'keybot', 'lotus', 'scholar']);
const VALID_PGS = new Set([
  'angkor_sunrise',
  'mekong_dusk',
  'rice_terraces',
  'ta_prohm',
  'koh_rong',
  'kampot_salt',
  'cyber_pp',
  'kulen_falls',
  'celestial_naga',
  'volcano_citadel',
]);

export async function POST(request: Request): Promise<Response> {
  try {
    await ensureExamSchema();
    const sql = getSql();
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
    }

    const rawName = typeof body.candidateName === 'string' ? body.candidateName.trim().replace(/\s+/g, ' ') : '';
    if (rawName.length < 2 || rawName.length > 44) {
      return jsonResponse({ error: 'Candidate name must be between 2 and 44 characters.' }, 400);
    }
    const typingLang: 'en' | 'km' = body.typingLang === 'km' ? 'km' : 'en';
    const rawDur = Number(body.durationSec);
    const durationSec: 30 | 60 | 120 = rawDur === 30 || rawDur === 120 ? rawDur : 60;
    const skinId = typeof body.skinId === 'string' && VALID_SKINS.has(body.skinId) ? body.skinId : 'krama';
    const playgroundId =
      typeof body.playgroundId === 'string' && VALID_PGS.has(body.playgroundId)
        ? body.playgroundId
        : 'angkor_sunrise';

    const ipHash = getClientIpHash(request);

    // Rate-limit: max 15 official exam starts per IP per 15 minutes
    const recentRows = await sql`
      SELECT COUNT(*)::int AS cnt
      FROM exam_sessions
      WHERE client_ip_hash = ${ipHash}
        AND started_at > NOW() - INTERVAL '15 minutes'
    `;
    const recentCount = Number((recentRows[0] as { cnt?: number } | undefined)?.cnt ?? 0);
    if (recentCount >= 15) {
      await sql`
        INSERT INTO exam_audit_logs (session_id, event_type, reason_codes, metrics_summary, client_ip_hash)
        VALUES (NULL, 'RATE_LIMIT', '["TOO_MANY_STARTS"]'::jsonb, ${JSON.stringify({ recentCount })}::jsonb, ${ipHash})
      `;
      return jsonResponse({ error: 'Too many exam attempts. Please wait a few minutes before retrying.' }, 429);
    }

    const promptWords = generateServerExamPrompt(typingLang, durationSec);
    const promptHash = sha256Hex(promptWords.join(' '));
    const sessionId = generateSessionId();
    const nonce = generateNonce();
    const startedAtMs = Date.now();
    const expiresAtIso = new Date(startedAtMs + (durationSec + 35) * 1000).toISOString();
    const userAgent = (request.headers.get('user-agent') ?? '').slice(0, 220);

    await sql`
      INSERT INTO exam_sessions (
        id, candidate_name, typing_lang, duration_sec, skin_id, playground_id,
        prompt_words, prompt_hash, nonce, started_at, expires_at, status, client_ip_hash, user_agent
      ) VALUES (
        ${sessionId},
        ${rawName},
        ${typingLang},
        ${durationSec},
        ${skinId},
        ${playgroundId},
        ${JSON.stringify(promptWords)}::jsonb,
        ${promptHash},
        ${nonce},
        ${new Date(startedAtMs).toISOString()},
        ${expiresAtIso},
        'active',
        ${ipHash},
        ${userAgent}
      )
    `;

    await sql`
      INSERT INTO exam_audit_logs (session_id, event_type, reason_codes, metrics_summary, client_ip_hash)
      VALUES (${sessionId}, 'START', '[]'::jsonb, ${JSON.stringify({ typingLang, durationSec })}::jsonb, ${ipHash})
    `;

    const sessionToken = signSessionToken({
      sessionId,
      candidateName: rawName,
      promptHash,
      nonce,
      durationSec,
      typingLang,
    });

    const checkpointIntervalSec = durationSec === 30 ? 8 : durationSec === 60 ? 10 : 12;

    return jsonResponse({
      sessionId,
      sessionToken,
      candidateName: rawName,
      typingLang,
      durationSec,
      promptWords,
      startedAtMs,
      checkpointIntervalSec,
    });
  } catch (err) {
    console.error('[api/exam/start] error:', err);
    return jsonResponse({ error: 'Failed to start official exam session.' }, 500);
  }
}
