import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_PREFIX } from "../constants";
import { appStorage, clearAllAppStorage } from "../storage";

describe("appStorage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("round-trips valid state", async () => {
    await appStorage!.setItem("test-key", { state: { value: 1 }, version: 1 });
    const stored = await appStorage!.getItem("test-key");
    expect(stored).toEqual({ state: { value: 1 }, version: 1 });
  });

  it("discards corrupted JSON instead of throwing", async () => {
    localStorage.setItem("bad-key", "{not valid json!!");
    const stored = await appStorage!.getItem("bad-key");
    expect(stored).toBeNull();
    expect(localStorage.getItem("bad-key")).toBeNull();
  });
});

describe("clearAllAppStorage", () => {
  it("removes only this app's keys", () => {
    localStorage.setItem(`${STORAGE_PREFIX}settings`, "{}");
    localStorage.setItem(`${STORAGE_PREFIX}tasks`, "{}");
    localStorage.setItem("unrelated", "keep");
    clearAllAppStorage();
    expect(localStorage.getItem(`${STORAGE_PREFIX}settings`)).toBeNull();
    expect(localStorage.getItem(`${STORAGE_PREFIX}tasks`)).toBeNull();
    expect(localStorage.getItem("unrelated")).toBe("keep");
  });
});
