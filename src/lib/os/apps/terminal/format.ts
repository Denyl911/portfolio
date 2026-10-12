export type Seg = { t: string; c?: string };

export const C_KEY = '#7d8bff';
export const C_STR = '#43d9ad';
export const C_NUM = '#fea55f';
export const C_BOOL = '#fe53bb';
export const C_PUNCT = '#607b96';

/** Splits one JSON line into colored segments. Pure and dependency-free. */
export function highlightJson(line: string): Seg[] {
	const segs: Seg[] = [];
	const re =
		/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|-?\b\d+(\.\d+)?\b/g;
	let last = 0;
	for (;;) {
		const m = re.exec(line);
		if (m === null) break;
		if (m.index > last) segs.push({ t: line.slice(last, m.index), c: C_PUNCT });
		if (m[1] !== undefined) {
			// string: key (followed by colon) or value
			segs.push({ t: m[1], c: m[2] !== undefined ? C_KEY : C_STR });
			if (m[2] !== undefined) segs.push({ t: m[2], c: C_PUNCT });
		} else if (m[3] !== undefined) {
			segs.push({ t: m[3], c: C_BOOL });
		} else {
			segs.push({ t: m[0], c: C_NUM });
		}
		last = m.index + m[0].length;
	}
	if (last < line.length) segs.push({ t: line.slice(last), c: C_PUNCT });
	return segs;
}
