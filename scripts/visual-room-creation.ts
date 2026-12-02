import { existsSync } from "node:fs";
// Only the loopback visual database launcher aliases this module.
export function roomCreationManifest() {
  if (process.env.NODE_ENV !== "development" || process.env.VERCEL || process.env.DATABASE_URL ||
      process.env.QUIZOTAB_PILOT_PINS || !process.env.QT_VISUAL_PORT) return undefined;
  return process.env.QT_VISUAL_ADMISSION_MANIFEST;
}
export function offerRoomCreation(owner: number) {
  return !!roomCreationManifest() && existsSync(process.env.QT_VISUAL_ADMISSION_MARKER ?? "") && String(owner) === process.env.QT_VISUAL_CREATOR_ID;
}
