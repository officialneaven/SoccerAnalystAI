import test from "node:test";
import assert from "node:assert/strict";
import { classifyPass, passMetrics, fromSimPassTag, type PassInput } from "./pass-classes.ts";

const base: PassInput = { zone: "own", ownHalf: true, underPressure: false, progressive: false, lineBroken: false, success: true };

test("vi du cua ba: chuyen sat san nha khi bi pressing = ESCAPE, khong phai build-up", () => {
  const p = classifyPass({ ...base, underPressure: true, progressive: false, lineBroken: false });
  assert.equal(p.cls, "escape");
  assert.equal(p.escapedPress, false);
});

test("pressing + tien trien = BUILD-UP kem flag escapedPress (credit thuoc build-up)", () => {
  const p = classifyPass({ ...base, underPressure: true, progressive: true });
  assert.equal(p.cls, "build-up");
  assert.equal(p.escapedPress, true);
});

test("khong ap luc, khong tien trien = CIRCULATION (khong tinh build-up)", () => {
  assert.equal(classifyPass({ ...base }).cls, "circulation");
});

test("vung final luon la FINAL-THIRD, subtype theo keypass/cross/into-box", () => {
  const k = classifyPass({ ...base, zone: "final", ownHalf: false, keypass: true });
  assert.equal(k.cls, "final-third");
  assert.equal(k.subtype, "keypass");
  const c = classifyPass({ ...base, zone: "final", ownHalf: false, isCross: true });
  assert.equal(c.subtype, "cross");
});

test("vung mid + tien trien = PROGRESSION; lineBroken cung tinh advancing", () => {
  assert.equal(classifyPass({ ...base, zone: "mid", ownHalf: null, progressive: true }).cls, "progression");
  assert.equal(classifyPass({ ...base, zone: "mid", ownHalf: null, lineBroken: true }).cls, "progression");
});

test("chuyen hong van mang class ngu canh (mau so effectiveness gom ca attempt)", () => {
  const p = classifyPass({ ...base, progressive: true, success: false });
  assert.equal(p.cls, "build-up");
  assert.equal(p.success, false);
});

test("bay so luong: accuracy cao hon nhung effectiveShare thap hon", () => {
  const A = [
    ...Array.from({ length: 65 }, () => classifyPass({ ...base })),
    ...Array.from({ length: 20 }, () => classifyPass({ ...base, underPressure: true })),
    ...Array.from({ length: 8 }, () => classifyPass({ ...base, progressive: true })),
  ];
  const B = [
    ...Array.from({ length: 30 }, () => classifyPass({ ...base, progressive: true, lineBroken: true })),
    ...Array.from({ length: 10 }, () => classifyPass({ ...base })),
    ...Array.from({ length: 5 }, () => classifyPass({ ...base, progressive: true, success: false })),
  ];
  const mA = passMetrics(A);
  const mB = passMetrics(B);
  assert.ok(mA.accuracy > mB.accuracy); // A 100% > B 88.9%
  assert.ok(mA.effectiveShare < mB.effectiveShare); // nhung A ~8.6% < B ~66.7%
});

test("NGOAI LE transition: pressing + san nha + tien trien trong cua so = TRANSITION, khong phai escape/build-up", () => {
  const p = classifyPass({ ...base, underPressure: true, progressive: true, lineBroken: true, ticksSinceRegain: 60 });
  assert.equal(p.cls, "transition");
  assert.equal(p.inTransitionWindow, true);
  assert.equal(p.escapedPress, true);
});

test("transition dung ca vung mid va subtype keypass; ngoai cua so thi ve build-up", () => {
  const m = classifyPass({ ...base, zone: "mid", ownHalf: null, progressive: true, ticksSinceRegain: 120 });
  assert.equal(m.cls, "transition");
  const k = classifyPass({ ...base, zone: "final", ownHalf: false, progressive: true, keypass: true, ticksSinceRegain: 30 });
  assert.equal(k.cls, "transition");
  assert.equal(k.subtype, "keypass");
  const old = classifyPass({ ...base, underPressure: true, progressive: true, ticksSinceRegain: 151 });
  assert.equal(old.cls, "build-up");
  assert.equal(old.inTransitionWindow, false);
  const none = classifyPass({ ...base, underPressure: true, progressive: true });
  assert.equal(none.cls, "build-up");
});

test("ticks am khong phai trong cua so (du lieu loi, guard NB1)", () => {
  const p = classifyPass({ ...base, underPressure: true, progressive: true, ticksSinceRegain: -5 });
  assert.equal(p.cls, "build-up");
  assert.equal(p.inTransitionWindow, false);
});

test("trong cua so nhung KHONG tien trien thi van la escape (chua mo phan cong)", () => {
  const p = classifyPass({ ...base, underPressure: true, ticksSinceRegain: 45 });
  assert.equal(p.cls, "escape");
});

test("thong so transition: tong, /tran, /90 cho ca attempts va successes", () => {
  const list = [
    ...Array.from({ length: 17 }, () => classifyPass({ ...base, underPressure: true, progressive: true, ticksSinceRegain: 60 })),
    ...Array.from({ length: 7 }, () => classifyPass({ ...base, underPressure: true, progressive: true, success: false, ticksSinceRegain: 90 })),
    ...Array.from({ length: 10 }, () => classifyPass({ ...base })),
  ];
  const m = passMetrics(list, { matches: 10, minutes: 850 });
  assert.equal(m.transition.attempts, 24);
  assert.equal(m.transition.successes, 17);
  assert.ok(Math.abs(m.transition.perMatch!.attempts - 2.4) < 1e-9);
  assert.ok(Math.abs(m.transition.perMatch!.successes - 1.7) < 1e-9);
  assert.ok(Math.abs(m.transition.per90!.attempts - 2.54) < 0.01);
  assert.ok(Math.abs(m.transition.per90!.successes - 1.8) < 0.01);
  // Khong truyen matches/minutes thi perMatch/per90 la null (BLANK).
  const m2 = passMetrics(list);
  assert.equal(m2.transition.perMatch, null);
  assert.equal(m2.transition.per90, null);
});

test("adapter sim: third mid + pressing + khong tien trien = circulation, khong phai escape (ownHalf null)", () => {
  const p = fromSimPassTag({ type: "pass", third: "mid", underPressure: true, progressive: false, lineBroken: false });
  assert.ok(p);
  assert.equal(p.cls, "circulation");
  assert.equal(p.underPressure, true);
  const e = fromSimPassTag({ type: "pass", third: "own", underPressure: true, progressive: false, lineBroken: false });
  assert.ok(e);
  assert.equal(e.cls, "escape");
  assert.equal(fromSimPassTag({ type: "shot", third: "own" }), null);
  assert.equal(fromSimPassTag({ type: "pass", third: "unknown" }), null);
});
