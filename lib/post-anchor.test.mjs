import test from "node:test";
import assert from "node:assert/strict";
import { parsePostHash, encodePostHash, findHeadingId } from "./post-anchor.mjs";

const ID = "4391dbb7727c81a29b92dc25bb9b9fa4";

test("소제목이 없는 기존 글 주소는 그대로 읽는다", () => {
  assert.deepEqual(parsePostHash(ID), { id: ID });
  assert.deepEqual(parsePostHash(ID + ":"), { id: ID });
  assert.deepEqual(parsePostHash(ID + ":   "), { id: ID });
});

test("인코딩된 한글 소제목과 그대로 쓴 소제목을 모두 읽는다", () => {
  const name = "전력이 0.0으로 나온 이유";
  assert.deepEqual(parsePostHash(ID + ":" + encodeURIComponent(name)), { id: ID, section: name });
  assert.deepEqual(parsePostHash(ID + ":" + name), { id: ID, section: name });
});

test("소제목 안에 ':'가 있어도 첫 ':' 뒤 전체를 소제목으로 읽는다", () => {
  const name = "실제 발전소에서는: MPPT와 인버터";
  assert.deepEqual(parsePostHash(ID + ":" + encodeURIComponent(name)), { id: ID, section: name });
});

test("잘못된 % 표기가 있어도 오류 없이 원문을 소제목으로 쓴다", () => {
  assert.deepEqual(parsePostHash(ID + ":%E0%A4%A"), { id: ID, section: "%E0%A4%A" });
});

test("주소 만들기와 읽기가 서로 맞는다", () => {
  assert.equal(encodePostHash(ID), "post:" + ID);
  assert.equal(encodePostHash(ID, "  "), "post:" + ID);
  const name = "0.88V가 패널 전압일 수 없는 이유";
  const hash = encodePostHash(ID, name);
  assert.deepEqual(parsePostHash(hash.slice(5)), { id: ID, section: name });
});

const headings = [
  { id: "section-2", text: "측정 조건" },
  { id: "section-21", text: "0.88V**가 패널 전압일 수 없는 이유**" },
  { id: "section-27", text: "**전력이 0.0으로 나온 이유**" },
  { id: "section-35", text: "**1. GND를 잇자 전압이 전류를 따라 움직였다**" },
];

test("굵게 표시와 띄어쓰기 차이를 무시하고 제목을 찾는다", () => {
  assert.equal(findHeadingId(headings, "전력이 0.0으로 나온 이유"), "section-27");
  assert.equal(findHeadingId(headings, "0.88V가 패널 전압일 수 없는 이유"), "section-21");
  assert.equal(findHeadingId(headings, "전력이0.0으로나온이유"), "section-27");
});

test("번호를 뺀 제목도 포함 관계로 찾는다", () => {
  assert.equal(findHeadingId(headings, "GND를 잇자 전압이 전류를 따라 움직였다"), "section-35");
});

test("없는 제목이나 빈 값이면 null을 돌려 글 맨 위에 머문다", () => {
  assert.equal(findHeadingId(headings, "없는 제목"), null);
  assert.equal(findHeadingId(headings, ""), null);
  assert.equal(findHeadingId([], "측정 조건"), null);
  assert.equal(findHeadingId(undefined, "측정 조건"), null);
});
