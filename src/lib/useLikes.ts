import { useEffect, useState } from "react";
import { ref, onValue, set, remove } from "firebase/database";
import { db, ensureUser } from "./firebase";

export function useLikes() {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);
  const [uid, setUid] = useState<string | null>(null);

  useEffect(() => {
    let off: (() => void) | undefined;
    let cancelled = false;
    (async () => {
      const user = await ensureUser();
      if (cancelled) return;
      setUid(user.uid);
      off = onValue(ref(db, "likedBy"), s => {
        setCount(s.size);
        setLiked(s.hasChild(user.uid));
      });
    })().catch(e => console.error("likes init:", e));
    return () => { cancelled = true; off?.(); };
  }, []);

  const toggle = () => {
    if (!uid) return console.warn("ยังไม่ได้ล็อกอิน Anonymous");
    const r = ref(db, `likedBy/${uid}`);
    
    (liked ? remove(r) : set(r, true)).catch(e => console.error("like:", e));
  };

  return { count, liked, toggle };
}