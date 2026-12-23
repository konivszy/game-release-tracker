import { describe, expect, it } from "vitest";
import { calendarDaysUntil, formatReleaseDate, groupByWindow, parseReleaseDate, releaseWindow, timeUntil } from "@/lib/dates";

const now = new Date(2027, 0, 10, 15, 30); // 10 Jan 2027, 15:30 local

describe("parseReleaseDate", () => {
  it("reads RAWG dates as local midnight", () => {
    expect(parseReleaseDate("2027-03-12")?.getTime()).toBe(new Date(2027, 2, 12).getTime());
  });
  it("rejects anything that isn't YYYY-MM-DD", () => {
    expect(parseReleaseDate(null)).toBeNull();
    expect(parseReleaseDate("2027")).toBeNull();
    expect(parseReleaseDate("12/03/2027")).toBeNull();
  });
});

describe("releaseWindow", () => {
  it.each([
    ["2027-01-10", "out-now"],
    ["2027-01-09", "out-now"],
    ["2027-01-11", "this-week"],
    ["2027-01-17", "this-week"],
    ["2027-01-18", "this-month"],
    ["2027-02-09", "this-month"],
    ["2027-02-10", "next-3-months"],
    ["2027-06-30", "later"],
  ])("%s is %s", (date, expected) => {
    expect(releaseWindow(date, false, now)).toBe(expected);
  });
  it("treats TBA and missing dates as tba", () => {
    expect(releaseWindow("2027-02-01", true, now)).toBe("tba");
    expect(releaseWindow(null, false, now)).toBe("tba");
  });
});

describe("groupByWindow", () => {
  it("orders windows, keeps item order and drops empty windows", () => {
    const groups = groupByWindow(
      [
        { name: "b", released: "2027-05-01", tba: false },
        { name: "tba", released: null, tba: true },
        { name: "a", released: "2027-01-12", tba: false },
        { name: "c", released: "2027-01-13", tba: false },
      ],
      now,
    );
    expect(groups.map((g) => g.window)).toEqual(["this-week", "later", "tba"]);
    expect(groups[0].items.map((i) => i.name)).toEqual(["a", "c"]);
  });
});

describe("calendarDaysUntil", () => {
  it("counts calendar days, not 24-hour periods", () => {
    // 10 Jan 15:30 → 12 Jan is "in 2 days" even though only ~32 hours remain
    expect(calendarDaysUntil("2027-01-12", now)).toBe(2);
    expect(calendarDaysUntil("2027-01-11", new Date(2027, 0, 10, 23, 59))).toBe(1);
    expect(calendarDaysUntil("2027-01-10", now)).toBe(0);
    expect(calendarDaysUntil(null, now)).toBeNull();
  });
  it("is not thrown off by a daylight saving change", () => {
    // Europe switches to summer time on 28 Mar 2027: that day has 23 hours
    expect(calendarDaysUntil("2027-03-30", new Date(2027, 2, 27, 12))).toBe(3);
  });
});

describe("timeUntil", () => {
  it("splits the remaining time", () => {
    const target = new Date(2027, 0, 12, 18, 31, 5);
    expect(timeUntil(target, now)).toMatchObject({ days: 2, hours: 3, minutes: 1, seconds: 5 });
  });
  it("never goes negative", () => {
    expect(timeUntil(new Date(2020, 0, 1), now)).toMatchObject({ days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 });
  });
});

describe("formatReleaseDate", () => {
  it("formats known dates and falls back to TBA", () => {
    expect(formatReleaseDate("2027-03-12", false)).toBe("12 Mar 2027");
    expect(formatReleaseDate("2027-03-12", true)).toBe("TBA");
    expect(formatReleaseDate(null, false)).toBe("TBA");
  });
});
