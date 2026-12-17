import { describe, expect, test } from 'bun:test';
import type { Contact } from '../src/lib/os/apps/messages/chats';
import {
	fallbackReply,
	nextScriptBeat,
	resolveReply,
	typingDelay,
} from '../src/lib/os/apps/messages/engine';
import { resolvePath } from '../src/lib/os/apps/terminal/commands';
import { rateLimited } from '../src/lib/server/rate-limit';

const contact = {
	id: 'x',
	keywords: [{ match: ['ai', 'note g'], reply: 'hit' }],
	script: [{ reply: 'beat-0' }, { reply: 'beat-1' }],
	fallbacks: ['fb-0', 'fb-1'],
	quick: ['q'],
} as unknown as Contact;

const thread = (nMsgs: number, scriptIdx = 0) =>
	({
		messages: Array.from({ length: nMsgs }, () => ({})),
		scriptIdx,
		quick: [],
		unread: 0,
	}) as unknown as Parameters<typeof nextScriptBeat>[1];

describe('resolveReply', () => {
	test("'ai' does not match inside 'said'", () => {
		expect(resolveReply(contact, 'I said hello').kind).toBe('llm');
	});
	test('keyword phrase hits with word boundaries', () => {
		const r = resolveReply(contact, 'tell me about Note G!');
		expect(r).toMatchObject({ kind: 'scripted', text: 'hit' });
	});
});

describe('script beats & fallbacks', () => {
	test('serves beats in order, then null', () => {
		expect(nextScriptBeat(contact, thread(0, 0))?.text).toBe('beat-0');
		expect(nextScriptBeat(contact, thread(0, 2))).toBeNull();
	});
	test('fallback rotates by message count', () => {
		expect(fallbackReply(contact, thread(0)).text).toBe('fb-0');
		expect(fallbackReply(contact, thread(1)).text).toBe('fb-1');
		expect(fallbackReply(contact, thread(2)).text).toBe('fb-0');
	});
});

describe('typingDelay', () => {
	test('clamps to [800, 2200]', () => {
		expect(typingDelay('')).toBe(800);
		expect(typingDelay('x'.repeat(5000))).toBe(2200);
	});
});

describe('terminal resolvePath', () => {
	test('relative, dotdot, tilde, unknown', () => {
		expect(resolvePath('/', 'about-me')).toBe('/about-me');
		expect(resolvePath('/projects', '..')).toBe('/');
		expect(resolvePath('/projects', '~')).toBe('/');
		expect(resolvePath('/', 'nope')).toBeNull();
	});
});

describe('rateLimited', () => {
	test('allows up to limit, then blocks', () => {
		const key = `test:${crypto.randomUUID()}`;
		expect(rateLimited(key, 2, 60_000)).toBe(false);
		expect(rateLimited(key, 2, 60_000)).toBe(false);
		expect(rateLimited(key, 2, 60_000)).toBe(true);
	});
});
