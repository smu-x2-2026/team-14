import assert from "node:assert/strict";
import { test } from "node:test";
import { checkPhotos, fitSize, photoPath, PHOTO_MAX } from "./photos.ts";

const jpg = { type: "image/jpeg", size: 1000 };
const U = "11111111-2222-3333-4444-555555555555";
const R = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

test("사진이 없으면 확인 칸 없이도 통과한다", () => {
  assert.equal(checkPhotos([], 0, false), null);
});
test("사진이 있으면 확인 칸에 표시해야 한다", () => {
  assert.match(checkPhotos([jpg], 0, false) ?? "", /확인 칸/);
  assert.equal(checkPhotos([jpg], 0, true), null);
});
test("이미 있는 사진과 합쳐 3장을 넘으면 막는다", () => {
  assert.equal(PHOTO_MAX, 3);
  assert.equal(checkPhotos([jpg, jpg, jpg], 0, true), null);
  assert.match(checkPhotos([jpg, jpg], 2, true) ?? "", /3장/);
});
test("사진이 아닌 파일과 5MB 넘는 파일은 막는다", () => {
  assert.match(checkPhotos([{ type: "application/pdf", size: 10 }], 0, true) ?? "", /JPG/);
  assert.match(checkPhotos([{ type: "image/gif", size: 10 }], 0, true) ?? "", /JPG/);
  assert.match(checkPhotos([{ type: "image/png", size: 5242881 }], 0, true) ?? "", /5MB/);
  assert.equal(checkPhotos([{ type: "image/png", size: 5242880 }], 0, true), null);
  assert.match(checkPhotos([{ type: "image/png", size: 0 }], 0, true) ?? "", /빈 파일/);
});
test("저장 위치는 내 폴더 아래 임의 이름이다", () => {
  assert.equal(photoPath(U, R, "image/webp"), `${U}/${R}.webp`);
  assert.equal(photoPath(U, R, "image/gif"), null);
  assert.equal(photoPath("../x", R, "image/png"), null);
  assert.equal(photoPath(U, "a/b", "image/png"), null);
});
test("큰 사진은 긴 쪽을 1600에 맞추고 작은 사진은 그대로 둔다", () => {
  assert.deepEqual(fitSize(4000, 3000), { w: 1600, h: 1200 });
  assert.deepEqual(fitSize(3000, 4000), { w: 1200, h: 1600 });
  assert.deepEqual(fitSize(800, 600), { w: 800, h: 600 });
  assert.deepEqual(fitSize(8000, 10), { w: 1600, h: 2 });
});
