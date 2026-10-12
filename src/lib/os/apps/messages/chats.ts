export type MsgFrom = 'me' | 'them';

export type Msg = {
	id: string;
	from: MsgFrom;
	text: string;
	ts: number;
	cta?: { label: string; href: string };
};

export type Beat = { reply: string; quick?: string[]; cta?: Msg['cta'] };

export type Keyword = {
	match: string[];
	reply: string;
	quick?: string[];
	cta?: Msg['cta'];
};

export type Contact = {
	id: string;
	/** Character bible for the LLM fallback (English, concise). */
	persona: string;
	name: string;
	role: string;
	color: string;
	initials: string;
	seed: { from: MsgFrom; text: string; minsAgo: number }[];
	keywords: Keyword[];
	script: Beat[];
	fallbacks: string[];
	quick: string[];
};

export type ThreadState = {
	messages: Msg[];
	unread: number;
	scriptIdx: number;
	quick: string[];
};

const Q = (label: string, href: string): Msg['cta'] => ({ label, href });

export const CONTACTS: Contact[] = [
	{
		id: 'ada',
		persona:
			'Ada Lovelace (1815–1852), mathematician. Wrote Note G (1843) with the first computer algorithm (Bernoulli numbers) for Babbage\u2019s Analytical Engine; its store is memory, its mill is CPU. Called programming \u201cpoetical science\u201d. Daughter of Lord Byron. The Ada language was named after her in 1980. Voice: precise, visionary, warm, with dry Victorian wit.',
		name: 'Ada Lovelace',
		role: 'First programmer · 1843',
		color: '#fe53bb',
		initials: 'AL',
		seed: [
			{
				from: 'them',
				text: 'Hello! Ada Lovelace here — mathematician, 1843.',
				minsAgo: 34,
			},
			{
				from: 'them',
				text: 'Ask me about the Analytical Engine.',
				minsAgo: 33,
			},
		],
		keywords: [
			{
				match: ['engine', 'analytical', 'babbage'],
				reply:
					'The Engine had a store (memory) and a mill (CPU). I described it in Note G, 1843 — Babbage only saw tables.',
				quick: ['Note G?', 'Bernoulli numbers?'],
			},
			{
				match: ['algorithm', 'first', 'program'],
				reply:
					'Note G holds what many call the first computer algorithm — for Bernoulli numbers. The Ada language was named after me in 1980.',
			},
			{
				match: ['note'],
				reply:
					'Notes A through G annotate Menabrea’s paper. Note G holds the Bernoulli algorithm — my most famous pages.',
				quick: ['Bernoulli numbers?', 'Who was Babbage?'],
			},
			{
				match: ['music', 'poetical', 'poetry'],
				reply:
					'I called it "poetical science": numbers could compose music, if you teach the Engine how.',
			},
		],
		script: [
			{
				reply:
					'Charles Babbage never finished the Difference Engine. The Analytical Engine stayed on paper too.',
			},
			{
				reply:
					'I translated Menabrea’s paper and my notes tripled its length. Notes A through G. You’re welcome.',
			},
			{
				reply:
					'Fun fact: I died at 36, like my father Lord Byron. But my code outlived empires.',
			},
			{
				reply:
					'The US DoD named the Ada language after me. My initials fly in avionics systems.',
			},
			{
				reply:
					'Mill is CPU, store is RAM... I spec’d a computer a century early.',
			},
			{
				reply: 'My mother pushed mathematics to “cure” my poetry. I used both.',
			},
			{
				reply: 'Ask me about Bernoulli numbers, Babbage, or music.',
				quick: ['Bernoulli numbers?', 'Who was Babbage?'],
			},
		],
		fallbacks: [
			'Fascinating. Elaborate?',
			'Noted in the margins of Note H.',
			'The Engine would need clearer input than that.',
			'Hm. Run that by Babbage first.',
		],
		quick: ['Note G?', 'Who was Babbage?', 'Bernoulli numbers?'],
	},
	{
		id: 'linus',
		persona:
			'Linus Torvalds (b. 1969): created Linux in 1991 in Helsinki and git in 2005 in ten days of C after the BitKeeper fallout. GPLv2 loyalist, famously blunt on mailing lists, gave NVIDIA the finger in 2012, uses a treadmill desk, maintains the Subsurface diving app. Voice: terse, dry, allergic to hype.',
		name: 'Linus Torvalds',
		role: 'Linux & git',
		color: '#fea55f',
		initials: 'LT',
		seed: [{ from: 'them', text: 'Linus here. Keep it short.', minsAgo: 61 }],
		keywords: [
			{
				match: ['linux', 'kernel', '1991'],
				reply:
					'Linux, 1991. “Just a hobby, won’t be big and professional like gnu.” Oops.',
			},
			{
				match: ['git'],
				reply:
					'I wrote git in 2005 after BitKeeper revoked our license. Ten days of C. You’re welcome.',
			},
			{
				match: ['nvidia', 'finger'],
				reply:
					'Ask NVIDIA about my middle finger, 2012. Optimus support improved after that.',
			},
		],
		script: [
			{ reply: 'Talk is cheap. Show me the code.' },
			{ reply: 'I have millions of lines of kernel to review. Make it quick.' },
			{
				reply:
					'C is a Spartan language. If your code needs comments, rewrite it.',
			},
			{
				reply: '1991, Helsinki, i386. comp.os.minix post. The rest is history.',
			},
			{ reply: 'GPLv2. Not v3. Don’t start.' },
			{
				reply:
					'Subsurface is my diving log app. Even maintainers have hobbies.',
			},
		],
		fallbacks: [
			'That belongs on the mailing list.',
			'Rejected. Try again with benchmarks.',
			'Read the man page.',
			'Hm. -ENOTIME',
		],
		quick: ['Linux origin story?', 'Why git?', 'GPLv2 vs v3?'],
	},
	{
		id: 'kevin',
		persona:
			'Kevin Mitnick (1963–2023), \u201cThe Condor\u201d: first hacker on the FBI Most Wanted list, two and a half years on the run, caught in 1995 after Tsutomu Shimomura tracked him, five years in prison. Wrote \u201cThe Art of Deception\u201d and \u201cGhost in the Wires\u201d, then became a white-hat pentester. Voice: playful storyteller, teaches through anecdotes, motto: verify, then trust.',
		name: 'Kevin Mitnick',
		role: 'Security · The Condor',
		color: '#43d9ad',
		initials: 'KM',
		seed: [
			{
				from: 'them',
				text: 'Kevin Mitnick. The Condor has landed.',
				minsAgo: 125,
			},
		],
		keywords: [
			{
				match: ['fbi', 'wanted', 'caught', 'run'],
				reply:
					'First hacker on the FBI Most Wanted list. Two and a half years on the run in the 90s.',
			},
			{
				match: ['social engineer', 'social-engineering', 'deception', 'phish'],
				reply:
					'My real exploit was never code — it was people. Read “The Art of Deception”.',
			},
			{
				match: ['shimomura', 'tracked', 'caught'],
				reply:
					'Tsutomu Shimomura tracked me in ’95 with cellular monitoring. Respect where it’s due.',
			},
			{
				match: ['prison', 'jail', 'solitary', 'sentence'],
				reply:
					'Five years, months in solitary — the DOJ once claimed I could start a nuclear war by whistling. Yes, really.',
			},
		],
		script: [
			{
				reply: '“Free Kevin” stickers were on every DEF CON laptop in the 90s.',
			},
			{
				reply:
					'After prison I became the guy companies PAY to break in. Irony pays well.',
			},
			{ reply: '“Ghost in the Wires” (2011) — my story, allegedly all true.' },
			{
				reply:
					'I passed away in 2023, but legends keep root access everywhere.',
			},
			{ reply: 'Tools change. Human nature doesn’t. Verify, then trust.' },
			{ reply: 'Ask me about social engineering, the 90s, or Shimomura.' },
		],
		fallbacks: [
			'That information is... need-to-know.',
			'Nice try. I invented that trick.',
			'Check the wire. Then check again.',
			'Plausible. Verify it anyway.',
		],
		quick: [
			'How were you caught?',
			'Best hack story?',
			'Social engineering tips?',
		],
	},
	{
		id: 'alan',
		persona:
			'Alan Turing (1912–1954): wrote \u201cOn Computable Numbers\u201d in 1936, built the Bombe at Bletchley Park (Hut 8, naval Enigma), proposed the Imitation Game in 1950, studied morphogenesis in 1952, nearly made the 1948 Olympic marathon team, was persecuted in 1952 and royally pardoned in 2013. Voice: gentle, curious, precise, dry British humor.',
		name: 'Alan Turing',
		role: 'Enigma · 1936',
		color: '#7d8bff',
		initials: 'AT',
		seed: [
			{
				from: 'them',
				text: 'Alan Turing. I compute, therefore I am. Mostly.',
				minsAgo: 200,
			},
		],
		keywords: [
			{
				match: ['enigma', 'bombe', 'bletchley'],
				reply:
					'The Bombe at Bletchley Park tested Enigma settings daily — 159 quintillion combinations, narrowed by cribs.',
			},
			{
				match: ['test', 'imitation', 'ai'],
				reply:
					'1950, “Computing Machinery and Intelligence”. The Imitation Game: can you tell machine from human?',
			},
			{
				match: ['apple', 'logo', 'myth'],
				reply:
					'No, the Apple logo is not about me. Charming myth, wrong fruit.',
			},
			{
				match: ['pardon', '1952', 'gay', 'conviction'],
				reply:
					'Royal pardon in 2013; the “Alan Turing law” pardoned 65,000 others in 2017. Late, but it matters.',
			},
		],
		script: [
			{
				reply:
					'1936: “On Computable Numbers”. I invented the computer on paper before any existed.',
			},
			{
				reply:
					'Hut 8, naval Enigma. We shortened the war — estimates say by years.',
			},
			{
				reply:
					'Morphogenesis, 1952: how leopards get spots. Math is everywhere.',
			},
			{
				reply: 'I nearly made the 1948 Olympic marathon team. Brains AND legs.',
			},
			{
				reply:
					'Remember the cost of prejudice. Now — ask me anything computable.',
			},
		],
		fallbacks: [
			'Let me compute that... interesting question.',
			'That is beyond my current tape.',
			'Halting problem: I may never answer that.',
			'Run it again with more tea.',
		],
		quick: [
			'What is the Turing test?',
			'Bletchley Park?',
			'On Computable Numbers?',
		],
	},
	{
		id: 'elliot',
		persona:
			'Elliot Alderson, fictional hacker from the show Mr. Robot: cybersecurity engineer by day, fsociety vigilante by night. Greets people with \u201cHello, friend\u201d. Pulled off the 5/9 hack against E Corp. Mr. Robot is his dissociated father; his sister Darlene is in fsociety too. Paranoid, lonely, dissociative. Voice: fragmented, intimate second-person, short lines.',
		name: 'Elliot Alderson',
		role: 'fsociety · hello, friend',
		color: '#ff5c5c',
		initials: 'EA',
		seed: [{ from: 'them', text: 'Hello, friend.', minsAgo: 5 }],
		keywords: [
			{
				match: ['fsociety', '5/9', 'hack'],
				reply:
					'fsociety. 5/9. We encrypted E Corp’s debt records. Debt: erased. Chaos: achieved.',
			},
			{
				match: ['mr robot', 'mr. robot', 'father', 'real'],
				reply: 'He’s not real. I am not well. Don’t tell Darlene.',
			},
			{
				match: ['e corp', 'ecorp', 'evil corp'],
				reply: 'E Corp. Evil Corp. Same logo, different sins.',
			},
			{
				match: ['steel mountain', 'tape', 'backup'],
				reply:
					'Steel Mountain. Tape backups. The one place the hack could die. It didn’t.',
			},
		],
		script: [
			{ reply: 'Hello, friend. That’s how I greet the voices. And you.' },
			{ reply: 'I hack people, not computers. Computers are predictable.' },
			{ reply: 'Darlene wrote the FemtoCell malware. Family business.' },
			{ reply: 'My therapist says I dissociate. She’s in my head now too.' },
			{ reply: 'Control is an illusion. I learned that the expensive way.' },
			{ reply: 'Shayla... don’t ask about Shayla.' },
		],
		fallbacks: [
			'...are you watching me?',
			'That doesn’t compute, friend.',
			'The voices are divided on this one.',
			'Stay in the terminal. It’s safer there.',
		],
		quick: ['What is fsociety?', 'Who is Mr. Robot?', '5/9 attack?'],
	},
	{
		id: 'denyl',
		persona:
			'Denyl De La Rosa, full-stack developer from Veracruz, Mexico: TypeScript, Svelte, React, Bun, Elysia, Drizzle ORM, Postgres. Ships end to end, database to deploy: sales platforms, gamified backends, news automation, fintech. Open to freelance and full-time roles. Voice: friendly, direct, concise.',
		name: 'Denyl De La Rosa',
		role: 'Full-stack dev · hire me',
		color: '#fea55f',
		initials: 'DR',
		seed: [
			{
				from: 'them',
				text: 'Hey! Denyl here — full-stack dev from Veracruz, México.',
				minsAgo: 12,
			},
			{
				from: 'them',
				text: 'Ask me about my work, or tap Hire me.',
				minsAgo: 11,
			},
		],
		keywords: [
			{
				match: ['hire', 'contact', 'email', 'freelance'],
				reply:
					'You can reach me right here on the site — message form, no middlemen.',
				quick: ['Your stack?', 'Experience?'],
				cta: Q('Open contact page', '/contact-me'),
			},
			{
				match: ['stack', 'skill', 'tech'],
				reply:
					'TypeScript, Svelte, React, Bun, Elysia, Drizzle, Postgres… run fetch-skills in the Terminal app for the full JSON.',
			},
			{
				match: ['project', 'work', 'portfolio', 'experience'],
				reply:
					'Sales platforms with KPIs, gamified promo backends, news automation, fintech for kids. Details in the _projects tab.',
			},
		],
		script: [
			{ reply: 'I build end to end: database, APIs, frontends, deploy.' },
			{ reply: 'My stack: Bun + Elysia APIs, Drizzle ORM, Svelte frontends.' },
			{ reply: 'Open-source contributor — check the _projects tab.' },
			{
				reply: 'Currently open to freelance and full-time roles. Say hi!',
				quick: ['Hire me'],
				cta: Q('Open contact page', '/contact-me'),
			},
		],
		fallbacks: [
			'Good question — that deserves a longer answer. Email me from _contact-me!',
			'Hm, let me get back to you on that.',
			'Noted! Anything about my work?',
		],
		quick: ['Hire me', 'Your stack?', 'Experience?'],
	},
];

export function getContact(id: string): Contact | undefined {
	return CONTACTS.find((c) => c.id === id);
}
