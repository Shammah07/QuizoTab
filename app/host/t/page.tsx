import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getTranslator } from "@/lib/i18n";
import { listedTournaments, validCode } from "@/lib/tournament/spectator";
import { HostFrame } from "@/components/host/frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";
export default async function TournamentDirectory({ searchParams }: PageProps<"/host/t">) {
  const { code } = await searchParams;
  if (typeof code === "string" && validCode(code.trim())) redirect("/host/t/" + code.trim().toUpperCase());
  const { t } = await getTranslator();
  const listed = await listedTournaments(db());
  return <HostFrame links={[{href:"/",label:"QuizoTab"}]}>
    <h1 className="mb-8 text-4xl font-extrabold sm:text-5xl">{t("Watch a tournament")}</h1>
    <form className="mb-10 grid items-end gap-4 border-l-4 border-live bg-panel p-5 sm:grid-cols-[1fr_auto] sm:p-8">
      <Input name="code" label={t("Guest code")} required maxLength={6} autoCapitalize="characters"
        spellCheck={false} autoComplete="off" className="font-mono uppercase tracking-widest"
        hint={t("Enter the six-character code from the organizer.")}
        error={code === undefined ? undefined : t("Check the guest code and try again.")}/>
      <Button type="submit">{t("Open tournament")}</Button>
    </form>
    <h2 className="mb-4 text-xl font-bold">{t("Listed tournaments")}</h2>
    {listed.length ? <ul className="divide-y divide-line border-y border-line">
      {listed.map(item => <li key={item.code}><Link href={"/host/t/"+item.code}
        className="flex min-h-14 items-center justify-between gap-4 py-3 hover:underline">
        <span className="break-words font-semibold">{item.name}</span><span className="font-mono text-muted">{item.code}</span>
      </Link></li>)}
    </ul> : <p className="text-muted">{t("No tournaments are listed. You can still use a guest code from the organizer.")}</p>}
  </HostFrame>;
}
