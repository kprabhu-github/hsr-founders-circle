import { test } from "node:test";
import assert from "node:assert/strict";
import {
  autoAdvances, checkField, firstErrorIndex, fromRawValues, isEmptyValue, optionIndexForKey, optionLetter,
  omitKey, toFormData, toRawValues, toggleOption, withAnswer, type StepField,
} from "./step-form.ts";

const text = (over: Partial<StepField> = {}): StepField => ({ key: "t", type: "text", label: "T", ...over });

test("option letters cover A to Z only", () => {
  assert.equal(optionLetter(0), "A");
  assert.equal(optionLetter(25), "Z");
  assert.equal(optionLetter(26), null);
  assert.equal(optionLetter(-1), null);
});

test("a key picks the matching option, case-insensitively, within range", () => {
  assert.equal(optionIndexForKey("c", 5), 2);
  assert.equal(optionIndexForKey("C", 5), 2);
  assert.equal(optionIndexForKey("f", 5), -1);
  assert.equal(optionIndexForKey("Enter", 5), -1);
  assert.equal(optionIndexForKey("1", 5), -1);
});

test("only a single choice auto-advances", () => {
  assert.equal(autoAdvances(text({ type: "choice" })), true);
  assert.equal(autoAdvances(text({ type: "multi" })), false);
  assert.equal(autoAdvances(text({ type: "select" })), false);
});

test("empty values", () => {
  assert.equal(isEmptyValue(undefined), true);
  assert.equal(isEmptyValue("  "), true);
  assert.equal(isEmptyValue([]), true);
  assert.equal(isEmptyValue(false), true);
  assert.equal(isEmptyValue(0), false);
  assert.equal(isEmptyValue(true), false);
});

test("required fields explain what is missing by type", () => {
  assert.match(checkField(text({ required: true }), "")!, /answer/);
  assert.match(checkField(text({ type: "consent", required: true }), false)!, /tick/);
  assert.match(checkField(text({ type: "choice", required: true }), undefined)!, /choose an option/);
  assert.match(checkField(text({ type: "multi", required: true }), [])!, /at least one/);
  assert.equal(checkField(text(), ""), undefined);
  assert.equal(checkField(text({ type: "statement", required: true }), undefined), undefined);
});

test("text lengths, email, url and phone", () => {
  assert.match(checkField(text({ min: 5 }), "abc")!, /at least 5/);
  assert.match(checkField(text({ max: 3 }), "abcd")!, /under 3/);
  assert.equal(checkField(text({ type: "email" }), "a@b.co"), undefined);
  assert.ok(checkField(text({ type: "email" }), "a@b"));
  assert.equal(checkField(text({ type: "url" }), "example.com/page"), undefined);
  assert.ok(checkField(text({ type: "url" }), "javascript:alert(1)"));
  assert.ok(checkField(text({ type: "url" }), "nope"));
  assert.equal(checkField(text({ type: "tel" }), "+91 98765 43210"), undefined);
  assert.ok(checkField(text({ type: "tel" }), "12345"));
});

test("number range and multi counts", () => {
  assert.equal(checkField(text({ type: "number", min: 1, max: 60 }), 8), undefined);
  assert.ok(checkField(text({ type: "number", min: 1, max: 60 }), 61));
  assert.ok(checkField(text({ type: "number" }), "x"));
  assert.ok(checkField(text({ type: "multi", max: 2 }), ["a", "b", "c"]));
  assert.ok(checkField(text({ type: "multi", min: 2 }), ["a"]));
});

test("firstErrorIndex follows field order", () => {
  const fields = [text({ key: "a" }), text({ key: "b" }), text({ key: "c" })];
  assert.equal(firstErrorIndex(fields, { c: "x", b: "y" }), 1);
  assert.equal(firstErrorIndex(fields, {}), -1);
  assert.equal(firstErrorIndex(fields, undefined), -1);
});

test("raw values: lists stay lists, ticks become yes, unticked is dropped", () => {
  assert.deepEqual(toRawValues({ a: ["x", "y"], b: true, c: false, d: 4, e: "hi" }), { a: ["x", "y"], b: "yes", d: "4", e: "hi" });
});

test("FormData repeats list values and keeps extras first", () => {
  const data = toFormData({ tags: ["x", "y"], ok: true }, { kind: "news" });
  assert.deepEqual([...data.keys()], ["kind", "tags", "tags", "ok"]);
  assert.deepEqual(data.getAll("tags"), ["x", "y"]);
  assert.equal(data.get("ok"), "yes");
});

test("fromRawValues rebuilds answers by field type", () => {
  const fields: StepField[] = [
    text({ key: "m", type: "multi" }), text({ key: "c", type: "consent" }), text({ key: "t" }), text({ key: "n", type: "consent" }),
  ];
  assert.deepEqual(fromRawValues(fields, { m: "one", c: "yes", t: ["first"], n: "no", unknown: "z" }), { m: ["one"], c: true, t: "first" });
  assert.deepEqual(fromRawValues(fields, undefined), {});
});

test("toggleOption adds, removes and respects the cap without mutating", () => {
  const start = ["a"];
  assert.deepEqual(toggleOption(start, "b"), ["a", "b"]);
  assert.deepEqual(toggleOption(start, "a"), []);
  assert.deepEqual(toggleOption(["a", "b"], "c", 2), ["a", "b"]);
  assert.deepEqual(start, ["a"]);
});

test("withAnswer sets and removes without mutating", () => {
  const start = { a: "x", b: 2 };
  assert.deepEqual(withAnswer(start, "c", true), { a: "x", b: 2, c: true });
  assert.deepEqual(withAnswer(start, "a", undefined), { b: 2 });
  assert.deepEqual(start, { a: "x", b: 2 });
  assert.deepEqual(omitKey({ a: 1, b: 2 }, "b"), { a: 1 });
});
