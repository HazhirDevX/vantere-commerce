import { describe, expect, it, vi } from "vitest";
import { createCatalogCache } from "@/server/catalog/catalog-cache";

describe("catalog snapshot cache", () => {
  it("shares concurrent misses, caches only a successful read, and refreshes at expiry", async () => {
    let clock = 0;
    let value = 4500;
    const load = vi.fn(async () => value);
    const catalog = createCatalogCache(load, 60_000, () => clock);
    const [first, second] = await Promise.all([catalog.read(), catalog.read()]);
    expect(first).toEqual({ value: 4500, refreshedAt: 0, state: "miss" });
    expect(second.state).toBe("shared");
    expect(load).toHaveBeenCalledTimes(1);
    value = 5000;
    clock = 59_999;
    expect(await catalog.read()).toMatchObject({ value: 4500, state: "hit" });
    clock = 60_000;
    expect(catalog.peek()).toBeUndefined();
    expect(await catalog.read()).toMatchObject({ value: 5000, state: "miss" });
  });

  it("keeps instances isolated and recovers after a failed refresh without serving stale data", async () => {
    let clock = 0;
    const load = vi
      .fn()
      .mockResolvedValueOnce("preview")
      .mockRejectedValueOnce(new Error("unavailable"))
      .mockResolvedValueOnce("recovered");
    const preview = createCatalogCache(load, 10, () => clock);
    const development = createCatalogCache(
      async () => "development",
      10,
      () => clock,
    );
    expect((await preview.read()).value).toBe("preview");
    expect((await development.read()).value).toBe("development");
    clock = 10;
    await expect(preview.read()).rejects.toThrow("unavailable");
    expect(preview.peek()).toBeUndefined();
    expect((await preview.read()).value).toBe("recovered");
  });
});
