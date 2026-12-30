// สั่งให้หน้า Projects เลื่อนไปที่การ์ดตาม id (ใช้ได้จากทุกหน้า)
export const OPEN_PROJECT = "open-project";

let pending: string | null = null;

export function openProject(id: string) {
  pending = id;
  window.dispatchEvent(new Event(OPEN_PROJECT));
}

export function takePendingProject() {
  const id = pending;
  pending = null;
  return id;
}