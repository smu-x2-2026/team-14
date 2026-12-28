"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import tagList from "@/data/review-tags.json";
import { CRITERIA } from "@/lib/seatmap";
import { checkReview, type ReviewInput } from "@/lib/reviewForm";
import { PHOTO_ACCEPT, PHOTO_MAX, checkPhotos } from "@/lib/photos";
import { shrinkPhoto } from "@/lib/shrinkPhoto";

const TAGS: string[] = tagList;
const KEYS = Object.keys(CRITERIA) as (keyof typeof CRITERIA)[];

type Props = {
  initial?: ReviewInput; // 고칠 때는 지금 내용을 넣는다
  photoCount?: number; // 이미 붙어 있는 사진 수
  onSave: (d: ReviewInput, files: File[]) => Promise<string | null>; // 실패하면 안내 글을 돌려준다
  onClose: () => void;
};

// 후기 쓰기와 고치기 칸. 점수 세 가지, 해당하는 점, 글, 사진.
export default function ReviewForm({ initial, photoCount = 0, onSave, onClose }: Props) {
  const [d, setD] = useState<ReviewInput>(initial ?? { view: 0, sound: 0, comfort: 0, text: "", tags: [] });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [agreed, setAgreed] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const room = PHOTO_MAX - photoCount - files.length; // 더 올릴 수 있는 장 수
  // 고른 사진을 미리 보여 준다. 화면에서만 쓰는 임시 주소라 다 쓰면 치운다.
  const previews = useMemo(() => files.map((x) => URL.createObjectURL(x)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const addFiles = async (list: FileList | null) => {
    const picked = Array.from(list ?? []);
    if (pick.current) pick.current.value = "";
    if (picked.length > room) return setMsg(`사진은 후기 하나에 ${PHOTO_MAX}장까지 올릴 수 있습니다.`);
    if (picked.some((x) => !PHOTO_ACCEPT.split(",").includes(x.type))) return setMsg("JPG, PNG, WebP 사진만 올릴 수 있습니다.");
    setBusy(true);
    setMsg("사진을 줄이는 중입니다…");
    const small = await Promise.all(picked.map(shrinkPhoto)); // 큰 사진은 줄여서 올린다
    setBusy(false);
    const next = [...files, ...small];
    const bad = checkPhotos(next, photoCount, true); // 확인 칸은 등록할 때 본다
    if (bad) setMsg(bad);
    else { setFiles(next); setMsg(""); }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const bad = checkReview(d, TAGS) ?? checkPhotos(files, photoCount, agreed);
    if (bad) return setMsg(bad);
    setBusy(true);
    setMsg("");
    const err = await onSave({ ...d, text: d.text.trim() }, files);
    setBusy(false);
    if (err) setMsg(err);
  };

  return (
    <form className="stackf" onSubmit={submit} noValidate>
      <p className="small">1점은 아쉬움, 5점은 아주 좋음입니다.</p>
      {KEYS.map((k) => (
        <fieldset key={k}>
          <legend>{CRITERIA[k]}</legend>
          <div className="pts">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n}>
                <input type="radio" name={k} value={n} checked={d[k] === n} onChange={() => setD({ ...d, [k]: n })} />
                <span>{n}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <fieldset>
        <legend>해당하는 점 (선택)</legend>
        <div className="ticks">
          {TAGS.map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                checked={d.tags.includes(t)}
                onChange={(e) => setD({ ...d, tags: e.target.checked ? [...d.tags, t] : d.tags.filter((x) => x !== t) })}
              />
              {t}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        후기 (10자 이상)
        <textarea className="field" rows={3} maxLength={500} value={d.text} onChange={(e) => setD({ ...d, text: e.target.value })} />
      </label>
      <fieldset className="photos">
        <legend>시야 사진 (선택, 최대 {PHOTO_MAX}장)</legend>
        <p className="small">
          상영 전이나 끝난 뒤에 찍은 사진만 올려 주세요. 영화가 상영 중인 화면은 올리지 마세요. 다른 관객의 얼굴이 나오지 않게 해 주세요.
        </p>
        {files.length > 0 && (
          <ul className="thumbs">
            {files.map((x, i) => (
              <li key={previews[i]}>
                {/* eslint-disable-next-line @next/next/no-img-element -- 아직 올리지 않은 임시 미리보기 */}
                <img src={previews[i]} alt={`고른 사진 ${i + 1}`} />
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} disabled={busy}>
                  빼기
                </button>
              </li>
            ))}
          </ul>
        )}
        <input
          ref={pick}
          type="file"
          accept={PHOTO_ACCEPT}
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
        {room > 0 ? (
          <button className="btn wide" type="button" onClick={() => pick.current?.click()} disabled={busy}>
            사진 추가
          </button>
        ) : (
          <p className="small">사진을 {PHOTO_MAX}장까지 채웠습니다.</p>
        )}
        {files.length > 0 && (
          <label className="agree">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            영화가 상영 중인 화면이 아니고, 다른 사람 얼굴이 나오지 않은 사진입니다.
          </label>
        )}
      </fieldset>
      <p className="fmsg" role="alert">
        {msg}
      </p>
      <div className="bar">
        <button className="btn main" disabled={busy}>
          {busy ? "저장하는 중…" : initial ? "고친 내용 저장" : "등록하기"}
        </button>
        <button className="btn" type="button" onClick={onClose} disabled={busy}>
          닫기
        </button>
      </div>
    </form>
  );
}
