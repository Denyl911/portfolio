import type { Contact } from './chats';

export type LlmMsg = { role: 'user' | 'assistant'; content: string };

/** System prompt: character bible + reply rules. */
export function buildSystem(contact: Contact): string {
	return [
		`You are roleplaying as ${contact.name} in a portfolio demo chat app.`,
		`Character: ${contact.persona}`,
		'Rules: stay in character at all times; reply in English; under 45 words; a single short message; humor welcome when it fits the character.',
		'Never mention you are an AI, a language model, or break character.',
	].join(' ');
}

const TIMEOUT_MS = 20000;

/** Calls our server proxy (key and system prompt never leave the server). Throws on any failure. */
export async function complete(
	contactId: string,
	history: LlmMsg[],
): Promise<string> {
	const ctrl = new AbortController();
	const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
	try {
		const res = await fetch('/api/chat', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ contactId, messages: history.slice(-10) }),
			signal: ctrl.signal,
		});
		if (!res.ok) throw new Error(`http ${res.status}`);
		const data = (await res.json()) as { text?: unknown };
		const text = typeof data?.text === 'string' ? data.text.trim() : '';
		if (!text) throw new Error('empty');
		return text;
	} finally {
		clearTimeout(timer);
	}
}
