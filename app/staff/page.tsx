import { redirect } from "next/navigation";
import { HostFrame } from "@/components/host/frame";
import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { staffAssignments } from "@/lib/tournament/staff-workspace";
import { getTranslator } from "@/lib/i18n";
export default async function StaffPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/staff");
  const assignments = await staffAssignments(db(),session);
  const {t}=await getTranslator();
  return <HostFrame><h1 className="text-3xl font-bold">{t("Room assignments")}</h1>
    {assignments.length ? <ul className="mt-5 grid gap-3 sm:grid-cols-2">{assignments.map(a=><li key={[a.id,a.roomId,a.role].join("/")}>
      <a className="block rounded border border-line p-4" href={`/staff/${a.id}/${encodeURIComponent(a.roomId)}/${a.role}`}>
        <strong>{a.room} · {a.name}</strong><div>{t(a.role==="judge" ? "Judge" : "Room host")} · {a.status}</div></a></li>)}</ul> :
      <p className="mt-4">{t("You have no active room assignments.")}</p>}</HostFrame>;
}
