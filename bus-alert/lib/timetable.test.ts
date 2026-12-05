import { test } from "node:test";
import assert from "node:assert/strict";
import { toMinutes, inWindow, clockAfter, formatArrivalLine } from "./timetable.ts";
import { extractItems, mapItem } from "./bus-api.ts";

test("toMinutes parses HH:MM", () => {
  assert.equal(toMinutes("07:00"), 420);
  assert.equal(toMinutes("07:30"), 450);
});

test("toMinutes rejects bad input", () => {
  assert.throws(() => toMinutes("7시"));
  assert.throws(() => toMinutes("25:00"));
});

test("inWindow includes both ends of 07:00~07:30", () => {
  assert.equal(inWindow("06:59"), false);
  assert.equal(inWindow("07:00"), true);
  assert.equal(inWindow("07:30"), true);
  assert.equal(inWindow("07:31"), false);
});

test("clockAfter uses Seoul time", () => {
  // 2026-12-05 00:00 UTC == 09:00 KST
  const now = new Date("2026-12-05T00:00:00Z");
  assert.equal(clockAfter(now, 4), "09:04");
  assert.equal(clockAfter(now, 24), "09:24");
});

test("formatArrivalLine renders the agreed format", () => {
  const now = new Date("2026-12-04T22:00:00Z"); // 07:00 KST
  assert.equal(
    formatArrivalLine({ routeName: "441", predictMin: 12, remainSeats: 5 }, now),
    "[441] 07:12 도착 · 12분 후 · 빈자리 5석",
  );
  assert.equal(
    formatArrivalLine({ routeName: "441", predictMin: 3, remainSeats: null }, now),
    "[441] 07:03 도착 · 3분 후 · 빈자리 정보 없음",
  );
});

test("extractItems handles single object and array", () => {
  assert.equal(extractItems({ msgBody: { itemList: { routeName: "441" } } }).length, 1);
  assert.equal(extractItems({ msgBody: { itemList: [{}, {}] } }).length, 2);
  assert.equal(extractItems({}).length, 0);
});

test("mapItem reads seconds and seat count", () => {
  const v = mapItem({ routeName: "441", predictTime1Sec: 240, remainSeatCnt1: "7" });
  assert.deepEqual(v, { routeName: "441", predictMin: 4, remainSeats: 7 });
});
