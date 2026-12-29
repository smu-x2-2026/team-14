import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkLogin, checkNewPassword, isResetLink, checkReview, loginError } from "./reviewForm.ts";

const tags = JSON.parse(readFileSync(new URL("../data/review-tags.json", import.meta.url), "utf8"));
const ok = { view: 4, sound: 4, comfort: 5, text: "화면이 잘 보이고 편했습니다.", tags: [tags[0]] };

test("바르게 쓴 후기는 통과한다", () => {
  assert.equal(checkReview(ok, tags), null);
});

test("점수가 빠지거나 1~5를 벗어나면 막는다", () => {
  assert.ok(checkReview({ ...ok, sound: 0 }, tags));
  assert.ok(checkReview({ ...ok, view: 6 }, tags));
  assert.ok(checkReview({ ...ok, comfort: 2.5 }, tags));
});

test("후기는 앞뒤 빈칸을 빼고 10자부터 500자까지", () => {
  assert.ok(checkReview({ ...ok, text: "  짧아요   " }, tags));
  assert.equal(checkReview({ ...ok, text: "가".repeat(10) }, tags), null);
  assert.equal(checkReview({ ...ok, text: "가".repeat(500) }, tags), null);
  assert.ok(checkReview({ ...ok, text: "가".repeat(501) }, tags));
});

test("목록에 없는 태그는 막는다", () => {
  assert.ok(checkReview({ ...ok, tags: ["없는 태그"] }, tags));
  assert.equal(checkReview({ ...ok, tags: [] }, tags), null);
});

test("로그인 입력: 이메일 모양과 비밀번호 8자", () => {
  assert.equal(checkLogin("someone@example.com", "abcd1234"), null);
  assert.ok(checkLogin("someone", "abcd1234"));
  assert.ok(checkLogin("someone@example.com", "abc"));
});

test("로그인 오류를 쉬운 말로 바꾼다", () => {
  assert.equal(loginError("Invalid login credentials"), "이메일이나 비밀번호가 맞지 않습니다.");
  assert.equal(loginError("Email not confirmed"), "가입 확인 메일의 링크를 먼저 눌러 주세요.");
  assert.ok(loginError("something else"));
});

test("새 비밀번호: 8자 이상이고 두 칸이 같아야 한다", () => {
  assert.equal(checkNewPassword("abcd1234", "abcd1234"), null);
  assert.ok(checkNewPassword("abc", "abc"));
  assert.equal(checkNewPassword("abcd1234", "abcd1235"), "두 칸의 비밀번호가 서로 달라요.");
});

test("비밀번호 찾기 링크만 받는다", () => {
  assert.equal(isResetLink("#access_token=x&type=recovery"), true);
  assert.equal(isResetLink("#access_token=x&type=signup"), false);
  assert.equal(isResetLink("#error=access_denied&error_code=otp_expired"), false);
  assert.equal(isResetLink(""), false);
});

test("전과 같은 비밀번호는 따로 알려 준다", () => {
  assert.equal(
    loginError("New password should be different from the old password."),
    "지금 쓰는 비밀번호와 다르게 정해 주세요.",
  );
});
