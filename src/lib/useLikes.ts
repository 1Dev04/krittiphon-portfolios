import { useEffect, useRef, useState } from "react";
import { ref, onValue, get, set, remove } from "firebase/database";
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
    ensureUser().then(u => setUid(u.uid)).catch(e => console.error("likes login:", e));
    return off;
  }, []);

  const toggle = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      // ถ้ายังล็อกอินไม่เสร็จ (หรือครั้งก่อนล้มเหลว) จะรอ/ลองใหม่ตรงนี้ ไม่เงียบหาย
      const user = await ensureUser();
      setUid(user.uid);
      const r = ref(db, `likedBy/${user.uid}`);
      const already = (await get(r)).exists();
      await (already ? remove(r) : set(r, true));
    } catch (e) {
      console.error("like:", e);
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