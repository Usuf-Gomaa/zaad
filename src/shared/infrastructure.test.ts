import { describe, expect, it, vi } from "vitest";
import { modules, moduleIds } from "../app/modules";
import { messages } from "../i18n/messages";
import { localCivilDay, validCivilDay, addCivilDays } from "./civil-day";
import { detectCapabilities, originStorageEstimate } from "./capabilities";
import { secureId } from "./ids";
describe("stable module and browser contracts", () => {
  it("keeps existing routes and bilingual honest planned states", () => {
    expect(new Set(modules.map((m) => m.id)).size).toBe(moduleIds.length);
    expect(new Set(modules.map((m) => m.path)).size).toBe(modules.length);
    expect(
      modules.filter((m) => m.availability !== "planned").map((m) => m.path),
    ).toEqual(["/", "/duas", "/umrah", "/more"]);
    for (const module of modules) {
      for (const key of [
        module.titleKey,
        module.descriptionKey,
        `modules.status.${module.availability}`,
      ])
        expect(messages[key]?.every((text) => text.trim())).toBe(true);
    }
    expect(modules.find((m) => m.id === "quran")?.availability).toBe("planned");
    expect(modules.find((m) => m.id === "ruqyah")?.parent).toBe("dua");
  });
  it("uses local civil days across midnight, DST and travel instead of UTC slicing", () => {
    expect(localCivilDay(new Date("2026-12-09T22:30:00Z"), "Asia/Riyadh")).toBe(
      "2026-12-10",
    );
    expect(
      localCivilDay(new Date("2026-12-09T00:30:00Z"), "America/New_York"),
    ).toBe("2026-12-08");
    expect(
      localCivilDay(new Date("2026-03-08T06:59:00Z"), "America/New_York"),
    ).toBe("2026-03-08");
    expect(
      localCivilDay(new Date("2026-03-08T07:01:00Z"), "America/New_York"),
    ).toBe("2026-03-08");
    expect(
      localCivilDay(new Date("2026-12-09T12:00:00Z"), "Pacific/Kiritimati"),
    ).toBe("2026-12-10");
    expect(addCivilDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addCivilDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(validCivilDay("2026-02-29")).toBe(false);
    expect(validCivilDay("2026-04-31")).toBe(false);
    expect(() => localCivilDay(new Date("bad"))).toThrow();
    expect(() => localCivilDay(new Date(), "invalid/zone")).toThrow();
  });
  it("detects optional APIs without requiring them or asking permissions", async () => {
    const permission = vi.fn();
    const c = detectCapabilities({
      navigator: { geolocation: { getCurrentPosition: permission } },
    } as unknown as typeof globalThis);
    expect(c.geolocation).toBe(true);
    expect(c.storageEstimate).toBe(false);
    expect(c.offlineCache).toBe(false);
    expect(c.clipboard).toBe(false);
    expect(permission).not.toHaveBeenCalled();
    expect(await originStorageEstimate()).toBeNull();
  });
  it("falls back to secure random bytes for IDs without changing existing identifiers", () => {
    const fallback = {
      getRandomValues: (bytes: Uint8Array) => bytes.fill(17),
    } as unknown as Crypto;
    expect(secureId(fallback)).toMatch(
      /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
    );
    expect(() => secureId({} as Crypto)).toThrow();
  });
});
