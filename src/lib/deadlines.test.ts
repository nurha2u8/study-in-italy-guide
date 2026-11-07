import { describe, it, expect } from "vitest";
import { callStatus, sortCalls, type CallRow } from "./deadlines";

const now = new Date("2026-11-08T10:00:00Z");
const mk = (id: string, open: string | null, close: string | null): CallRow => ({
  id, university_slug: id, call_name: "First Call", level: "", open_date: open, close_date: close, fee: null, portal_url: null, notes: null,
});

describe("deadline status", () => {
  it("is open from the start date until the deadline", () => {
    expect(callStatus(mk("a", "2026-11-08", "2026-12-01"), now)).toBe("open");
  });
  it("is opening soon when start date is within 30 days", () => {
    expect(callStatus(mk("a", "2026-11-20", "2027-01-01"), now)).toBe("soon");
  });
  it("is closed after the deadline", () => {
    expect(callStatus(mk("a", "2026-10-01", "2026-11-07"), now)).toBe("closed");
  });
  it("sorts open on top, soon in the middle, closed at the bottom", () => {
    const sorted = sortCalls([mk("closed", "2026-09-01", "2026-10-01"), mk("soon", "2026-11-25", null), mk("open", "2026-11-01", "2027-01-01")], now);
    expect(sorted.map((c) => c.id)).toEqual(["open", "soon", "closed"]);
  });
});
