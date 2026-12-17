import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import {
	PUBLIC_APPWRITE_ENDPOINT,
	PUBLIC_APPWRITE_PROJECT_ID,
} from '$env/static/public';
import { rateLimited } from '$lib/server/rate-limit';
import type { RequestHandler } from './$types';

// Server-side write to the Appwrite contact table. Validation here is the
// real boundary check — browser checks alone are bypassable.
// With APPWRITE_API_KEY set, guest-create can be revoked on the table in
// the Appwrite console; without it, this still needs guest-create enabled.
const DATABASE_ID = '68c2305f0024382ed1b4';
const TABLE_ID = 'contact';
const PER_IP_LIMIT = 5; // per minute, best-effort (see lib/server/rate-limit.ts)

const LIMITS = { name: 100, email: 254, message: 900 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const POST: RequestHandler = async ({
	request,
	fetch,
	getClientAddress,
}) => {
	if (rateLimited(`contact:${getClientAddress()}`, PER_IP_LIMIT))
		return json({ error: 'rate-limited' }, { status: 429 });

	let body: { name?: unknown; email?: unknown; message?: unknown };
	try {
		body = (await request.json()) as typeof body;
	} catch {
		return json({ error: 'bad-request' }, { status: 400 });
	}
	const name = typeof body?.name === 'string' ? body.name.trim() : '';
	const email = typeof body?.email === 'string' ? body.email.trim() : '';
	const message = typeof body?.message === 'string' ? body.message.trim() : '';
	if (!name || name.length > LIMITS.name)
		return json({ error: 'Invalid name' }, { status: 400 });
	if (!email || email.length > LIMITS.email || !EMAIL_RE.test(email))
		return json({ error: 'Invalid email' }, { status: 400 });
	if (message.length < 10 || message.length > LIMITS.message)
		return json({ error: 'Invalid message' }, { status: 400 });

	const endpoint = PUBLIC_APPWRITE_ENDPOINT;
	const project = PUBLIC_APPWRITE_PROJECT_ID;
	if (!endpoint || !project)
		return json({ error: 'not-configured' }, { status: 503 });

	let res: Response;
	try {
		res = await fetch(
			`${endpoint.replace(/\/$/, '')}/tablesdb/${DATABASE_ID}/tables/${TABLE_ID}/rows`,
			{
				method: 'POST',
				headers: {
					'content-type': 'application/json',
					'x-appwrite-project': project,
					...(env.APPWRITE_API_KEY
						? { 'x-appwrite-key': env.APPWRITE_API_KEY }
						: {}),
				},
				body: JSON.stringify({
					rowId: crypto.randomUUID().replaceAll('-', ''),
					data: { name, email, message },
				}),
				signal: AbortSignal.timeout(10_000),
			},
		);
	} catch {
		console.error('[api/contact] upstream unreachable');
		return json({ error: 'Failed to send message' }, { status: 502 });
	}
	if (!res.ok) {
		// Status only: never log the payload (personal data) or upstream body.
		console.error(`[api/contact] upstream failed (status=${res.status})`);
		return json({ error: 'Failed to send message' }, { status: 502 });
	}
	return json({ ok: true }, { status: 201 });
};
