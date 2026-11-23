export type HitStore = Map<string, number[]>;

export function allowHit(
  store: HitStore,
  key: string,
  limit: number,
  windowMs: number,
  now: number,
): boolean {
  const recent = (store.get(key) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    store.set(key, recent);
    return false;
  }
  recent.push(now);
  store.set(key, recent);
  return true;
}
