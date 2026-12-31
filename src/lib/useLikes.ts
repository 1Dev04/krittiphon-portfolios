import { useEffect, useRef, useState } from "react";
import { ref, onValue, get, set, remove } from "firebase/database";
import { db, ensureUser } from "./firebase";

export function useLikes() {
  const [likers, setLikers] = useState<string[]>([]);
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

  return { count: likers.length, liked: uid !== null && likers.includes(uid), toggle };
}