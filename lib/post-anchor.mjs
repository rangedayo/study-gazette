import { inlinePlainText } from "./inline-markdown.mjs";

/* 글 안의 소제목으로 바로 가는 주소: #post:<글ID>:<소제목>
   소제목 부분이 없으면 지금처럼 글 맨 위로 간다. 글 ID에는 ":"가 없으므로
   첫 ":" 뒤를 모두 소제목으로 읽는다. */
const safeDecode = (value) => {
  try { return decodeURIComponent(value); } catch { return value; }
};

export function parsePostHash(rest) {
  const text = String(rest ?? "");
  const cut = text.indexOf(":");
  if (cut < 0) return { id: text };
  const id = text.slice(0, cut);
  const section = safeDecode(text.slice(cut + 1)).trim();
  return section ? { id, section } : { id };
}

export function encodePostHash(id, section) {
  const name = String(section ?? "").trim();
  return "post:" + id + (name ? ":" + encodeURIComponent(name) : "");
}

const normalize = (value) => inlinePlainText(String(value ?? "")).normalize("NFC").replace(/\s+/g, "").toLowerCase();

/* 주소의 소제목과 글의 목차를 비교해 이동할 제목 id를 찾는다.
   굵게 표시나 띄어쓰기 차이는 무시하고, 똑같은 제목이 없으면 그 말을 포함한 첫 제목을 쓴다. */
export function findHeadingId(headings, section) {
  const target = normalize(section);
  if (!target) return null;
  const list = (headings || []).map((h) => ({ id: h.id, text: normalize(h.text) }));
  return (list.find((h) => h.text === target) || list.find((h) => h.text.includes(target)))?.id ?? null;
}
