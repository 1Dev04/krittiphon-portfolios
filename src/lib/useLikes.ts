import { useEffect, useRef, useState } from "react";
import { ref, onValue, get, set, remove } from "firebase/database";
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider,
  linkWithPopup, signInWithPopup, signInWithCredential, type User,
} from "firebase/auth";
import { db, ensureUser } from "./firebase";

// จำสถานะล่าสุดไว้ในเครื่อง เพื่อให้หัวใจแสดงถูกตั้งแต่เปิดเว็บ (ของจริงยังยึดตาม Firebase)
const CACHE = "pf-like";
function readCache(): { liked: boolean; count: number } {
  try {
    const v = JSON.parse(localStorage.getItem(CACHE) ?? "null");
    return { liked: v?.liked === true, count: Number(v?.count) || 0 };
  } catch {
    return { liked: false, count: 0 };
  }
}

const isGoogle = (u: User) => u.providerData.some(p => p.providerId === "google.com");

// ล็อกอิน Google เพื่อให้หัวใจผูกกับบัญชี (เปลี่ยนเครื่องก็ยังอยู่)
// ต้องเรียกจากการกดปุ่มโดยตรง และห้ามมี await ก่อนเปิด popup ไม่งั้นเบราว์เซอร์จะบล็อก
async function signInGoogle(): Promise<User> {
  const auth = getAuth();
  const current = auth.currentUser;
  const provider = new GoogleAuthProvider();
  if (!current) return (await signInWithPopup(auth, provider)).user;
  try {
    // ครั้งแรกของบัญชีนี้: อัปเกรดผู้ใช้ anonymous เดิม (uid เดิม หัวใจเดิมยังอยู่)
    return (await linkWithPopup(current, provider)).user;
  } catch (e: any) {
    if (e?.code !== "auth/credential-already-in-use") throw e;
    const credential = GoogleAuthProvider.credentialFromError(e);
    if (!credential) throw e;
    // บัญชีนี้เคยใช้จากเครื่องอื่น: ลบใจแบบ anonymous ของเครื่องนี้ก่อน จะได้ไม่นับซ้ำ
    await remove(ref(db, `likedBy/${current.uid}`)).catch(() => {});
    return (await signInWithCredential(auth, credential)).user;
  }
}

export function useLikes() {
  const [likers, setLikers] = useState<string[] | null>(null); // null = ยังโหลดไม่เสร็จ
  const [cache] = useState(readCache);
  const [uid, setUid] = useState<string | null>(null);
  const busy = useRef(false); // กันกดรัวระหว่างกำลังบันทึก

  useEffect(() => {
    // อ่านยอดได้เลย ไม่ต้องรอล็อกอิน
    const off = onValue(
      ref(db, "likedBy"),
      s => setLikers(Object.keys(s.val() ?? {})),
      e => console.error("likes read:", e),
    );
    const offAuth = onAuthStateChanged(getAuth(), u => setUid(u?.uid ?? null));
    ensureUser().catch(e => console.error("likes login:", e));
    return () => { off(); offAuth(); };
  }, []);

  const toggle = async () => {
    if (busy.current) return;
    const user = getAuth().currentUser;
    try {
      if (!user || !isGoogle(user)) {
        // ยังไม่ได้ล็อกอิน: ล็อกอินแล้ว "กดใจ" เท่านั้น ไม่ยกเลิกใจที่เคยกดไว้
        const google = await signInGoogle();
        setUid(google.uid);
        await set(ref(db, `likedBy/${google.uid}`), true);
        return;
      }
      busy.current = true;
      const r = ref(db, `likedBy/${user.uid}`);
      const already = (await get(r)).exists();
      await (already ? remove(r) : set(r, true));
    } catch (e: any) {
      if (e?.code === "auth/popup-closed-by-user" || e?.code === "auth/cancelled-popup-request") return;
      console.error("like:", e);
      const hint: Record<string, string> = {
        "auth/operation-not-allowed": "ยังไม่ได้เปิด Google ใน Firebase (Authentication → Sign-in method)",
        "auth/unauthorized-domain": `ยังไม่ได้เพิ่ม ${location.hostname} ใน Authorized domains`,
        "auth/popup-blocked": "เบราว์เซอร์บล็อกหน้าต่างล็อกอิน กรุณาอนุญาต popup",
        PERMISSION_DENIED: "Firebase Rules ไม่อนุญาตให้บันทึก",
      };
      const code = e?.code ?? "unknown";
      window.alert(`กดใจไม่สำเร็จ / Couldn't like\n${hint[code] ?? e?.message ?? ""}\n(${code})`);
    } finally {
      busy.current = false;
    }
  };

  const count = likers ? likers.length : cache.count;
  const known = likers !== null && uid !== null;
  const liked = known ? likers.includes(uid) : cache.liked;

  useEffect(() => {
    if (!known) return;
    try {
      localStorage.setItem(CACHE, JSON.stringify({ liked, count }));
    } catch { /* เบราว์เซอร์ปิด storage: ไม่เป็นไร */ }
  }, [known, liked, count]);

  return { count, liked, toggle };
}