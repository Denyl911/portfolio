// Best-effort fixed-window limiter. Per server instance/process — on
// serverless this resets with cold starts, so it slows abuse down but is
// not a hard guarantee; use a platform/WAF limit for a strict cap.
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimited(
	key: string,
	limit: number,
	windowMs = 60_000,
): boolean {
	const now = Date.now();
	const entry = hits.get(key);
	if (!entry || entry.resetAt <= now) {
		hits.set(key, { count: 1, resetAt: now + windowMs });
		if (hits.size > 1000) {
			for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
		}
		return false;
	}
	if (entry.count >= limit) return true;
	entry.count++;
	return false;
}
