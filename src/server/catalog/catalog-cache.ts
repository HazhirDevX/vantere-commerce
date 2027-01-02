export function createCatalogCache<T>(
  load: () => Promise<T>,
  ttlMs: number,
  now = Date.now,
) {
  type Snapshot = { value: T; refreshedAt: number };
  let snapshot: Snapshot | undefined;
  let pending: Promise<Snapshot> | undefined;

  function peek() {
    if (snapshot && now() - snapshot.refreshedAt < ttlMs) return snapshot;
  }

  async function read() {
    const current = peek();
    if (current) return { ...current, state: "hit" as const };
    const state = pending ? ("shared" as const) : ("miss" as const);
    pending ??= Promise.resolve()
      .then(load)
      .then((value) => (snapshot = { value, refreshedAt: now() }))
      .finally(() => {
        pending = undefined;
      });
    return { ...(await pending), state };
  }

  return { peek, read };
}
