import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { getContact } from '$lib/os/apps/messages/chats';
import { buildSystem } from '$lib/os/apps/messages/llm';
import { rateLimited } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

const MODEL = env.OPENROUTER_MODEL ?? 'liquid/lfm-2.5-2.6b:free';
const MAX_TOKENS = 150;
const UPSTREAM_TIMEOUT_MS = 15_000;
const PER_IP_LIMIT = 20; // per minute, best-effort (see lib/server/rate-limit.ts)

type InMsg = { role?: unknown; content?: unknown };

export const POST: RequestHandler = async ({
	request,
	fetch,
	getClientAddress,
}) => {
	const key = env.OPENROUTER_API_KEY;
	if (!key) return json({ error: 'no-key' }, { status: 503 });
	if (rateLimited(`chat:${getClientAddress()}`, PER_IP_LIMIT))
		return json({ error: 'rate-limited' }, { status: 429 });

	// The client sends only a contact id + history. The system prompt is
	// built here from server-side data — never accept one from the caller,
	// or this endpoint is a free LLM proxy for anyone who finds it.
	let body: { contactId?: unknown; messages?: unknown };
	try {
		body = (await request.json()) as typeof body;
	} catch {
		return json({ error: 'bad-request' }, { status: 400 });
	}
	const contact =
		typeof body?.contactId === 'string'
			? getContact(body.contactId)
			: undefined;
	if (!contact) return json({ error: 'bad-request' }, { status: 400 });
	const system = buildSystem(contact);
	const raw = Array.isArray(body?.messages)
		? (body.messages as InMsg[]).slice(-10)
		: [];
	const messages = [
		{ role: 'system', content: system },
		...raw
			.filter(
				(m): m is { role: 'user' | 'assistant'; content: string } =>
					!!m &&
					(m.role === 'user' || m.role === 'assistant') &&
					typeof m.content === 'string' &&
					m.content.trim() !== '',
			)
			.map((m) => ({ role: m.role, content: m.content.slice(0, 500) })),
	];
	if (messages.length < 2)
		return json({ error: 'bad-request' }, { status: 400 });

	let res: Response | null = null;
	let lastStatus = 0;
	let lastBody = '';
	for (let attempt = 0; attempt < 2; attempt++) {
		if (attempt > 0) await new Promise((r) => setTimeout(r, 1500));
		try {
			res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
				method: 'POST',
				headers: {
					'content-type': 'application/json',
					authorization: `Bearer ${key}`,
					'HTTP-Referer': new URL(request.url).origin,
					'X-Title': 'Portfolio PhoneOS Messages',
				},
				body: JSON.stringify({
					model: MODEL,
					messages,
					temperature: 0.8,
					max_tokens: MAX_TOKENS,
				}),
				signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
			});
		} catch {
			res = null;
			continue;
		}
		lastStatus = res.status;
		if (res.ok) break;
		try {
			lastBody = (await res.text()).slice(0, 300);
		} catch {
			lastBody = '';
		}
		// Retry only on rate limits / transient upstream errors.
		if (res.status === 429 || res.status >= 500) {
			res = null;
			continue;
		}
		break;
	}
	if (!res?.ok) {
		// Never log the key: only status + upstream message for diagnosis.
		console.error(
			`[api/chat] upstream failed (model=${MODEL} status=${lastStatus}):`,
			lastBody,
		);
		const code =
			lastStatus === 401 || lastStatus === 403
				? 'upstream-auth'
				: lastStatus === 429
					? 'upstream-rate'
					: lastStatus === 404
						? 'upstream-model'
						: 'upstream';
		return json({ error: code }, { status: 502 });
	}
	let data: { choices?: { message?: { content?: unknown } }[] };
	try {
		data = (await res.json()) as typeof data;
	} catch {
		return json({ error: 'upstream' }, { status: 502 });
	}
	const text = data?.choices?.[0]?.message?.content;
	const clean = typeof text === 'string' ? text.trim() : '';
	if (!clean) return json({ error: 'empty' }, { status: 502 });
	return json({ text: clean.slice(0, 600) });
};
