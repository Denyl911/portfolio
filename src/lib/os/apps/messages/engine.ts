import type { Contact, Msg, ThreadState } from './chats';

export type ScriptedReply = {
	kind: 'scripted';
	text: string;
	quick: string[];
	advance: boolean;
	cta?: Msg['cta'];
};

export type Resolution = ScriptedReply | { kind: 'llm' };

/** Resolve the next reply: keyword hit → script beat → LLM. Pure. */
export function resolveReply(
	contact: Contact,
	thread: ThreadState,
	text: string,
): Resolution {
	const t = text.toLowerCase();
	for (const k of contact.keywords) {
		if (k.match.some((m) => t.includes(m))) {
			return {
				kind: 'scripted',
				text: k.reply,
				quick: k.quick ?? contact.quick,
				advance: false,
				cta: k.cta,
			};
		}
	}
	if (thread.scriptIdx < contact.script.length) {
		const b = contact.script[thread.scriptIdx];
		return {
			kind: 'scripted',
			text: b.reply,
			quick: b.quick ?? contact.quick,
			advance: true,
			cta: b.cta,
		};
	}
	return { kind: 'llm' };
}

/** Generic fallback when the LLM is unavailable. Pure. */
export function fallbackReply(
	contact: Contact,
	thread: ThreadState,
): ScriptedReply {
	const fb =
		contact.fallbacks[thread.messages.length % contact.fallbacks.length];
	return { kind: 'scripted', text: fb, quick: contact.quick, advance: false };
}

/** Typing delay scaled to reply length, clamped. */
export function typingDelay(text: string): number {
	return Math.min(2200, Math.max(800, 800 + text.length * 22));
}

/** Short timestamp: time today, weekday within a week, date older. */
export function fmtTime(ts: number): string {
	const d = new Date(ts);
	const now = new Date();
	if (d.toDateString() === now.toDateString()) {
		return d
			.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
			.replace(/\s?[AP]M/i, '');
	}
	const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
	if (diffDays >= 0 && diffDays < 7) {
		return d.toLocaleDateString([], { weekday: 'short' });
	}
	return d.toLocaleDateString([], { day: '2-digit', month: '2-digit' });
}

let uid = 0;
export function makeMsg(
	from: Msg['from'],
	text: string,
	ts = Date.now(),
	cta?: Msg['cta'],
): Msg {
	return { id: `m${Date.now()}-${uid++}`, from, text, ts, cta };
}
