// เพิ่มงานใหม่: สร้างไฟล์ในโฟลเดอร์นี้ แล้วเพิ่มลงใน EXPERIENCES (เรียงตามลำดับที่แสดง)
import { abcatShop } from "./data/abcatshopData";
import { clicknext } from "./data/clicknextData";
import type { Experience } from "./components/Types";
 import { smartRfq }  from "./data/smartrfqData";

export const EXPERIENCES: Experience[] = [clicknext, abcatShop, smartRfq];
export type * from "./components/Types";