// 큰 사진을 올리기 전에 브라우저에서 줄인다. 휴대폰 사진은 5MB를 넘는 일이 많아서다.
// 줄이면서 JPG로 다시 만들기 때문에 사진에 든 위치 정보(촬영 장소)도 함께 빠진다.
import { PHOTO_QUALITY, fitSize } from "./photos";

export async function shrinkPhoto(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { w, h } = fitSize(bmp.width, bmp.height);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    c.getContext("2d")?.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", PHOTO_QUALITY));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // 읽지 못한 파일은 그대로 두고, 뒤의 검사가 걸러 낸다
  }
}
