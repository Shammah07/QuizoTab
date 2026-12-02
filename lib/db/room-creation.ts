// The live provisioner supplies independent pins. Offering a creation control
// requires a separately authorized host; ordinary deployments do not offer it.
export function roomCreationManifest() { return process.env.QUIZOTAB_PILOT_PINS; }
export function offerRoomCreation(owner: number) { void owner; return false; }
