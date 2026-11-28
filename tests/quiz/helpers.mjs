// Testlerde imzalı Nostr kaydı üretmek için
import { schnorr, sha256, bytesToHex } from "../../quiz/vendor/nostr-sign.js";
const enc = new TextEncoder();
export const newKey = () => bytesToHex(schnorr.utils.randomPrivateKey());
export const pub = (sk) => bytesToHex(schnorr.getPublicKey(sk));
export function signed(sk, { kind = 30078, tags, content, at = Math.floor(Date.now() / 1000) }) {
  const e = { pubkey: pub(sk), created_at: at, kind, tags, content: typeof content === "string" ? content : JSON.stringify(content) };
  e.id = bytesToHex(sha256(enc.encode(JSON.stringify([0, e.pubkey, e.created_at, e.kind, e.tags, e.content]))));
  e.sig = bytesToHex(schnorr.sign(e.id, sk));
  return e;
}
export const scoreEv = (sk, q, s, n, at, c = 10) => signed(sk, { tags: [["d", "jqscore:" + q], ["t", "jinjaquiz-score"]], content: { v: 1, q, s, n, a: "guitar", k: "mint", c }, at });
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
