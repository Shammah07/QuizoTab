import {redirect} from "next/navigation";
import Link from "next/link";
import {getSession,listDevices} from "@/lib/auth/session";
import {getTranslator,labelsFor} from "@/lib/i18n";
import {stagingEnabled} from "@/lib/staging";
import {db} from "@/lib/db";
import {HostFrame} from "@/components/host/frame";
import {Button} from "@/components/ui/button";
import {logoutAction} from "@/app/(auth)/actions";
import {DeviceList} from "./sessions";

export default async function AccountPage(){
  const actor=await getSession();
  if(!actor) redirect("/login?next=/account");
  const {t,lang}=await getTranslator();
  const devices=stagingEnabled()?await listDevices(db(),actor):null;
  return <HostFrame><h1 className="text-4xl font-extrabold">{t("Account")}</h1>
    <p className="mt-3 break-words text-muted">{actor.name} · {t(actor.role==="host"?"Host":"Judge")}</p>
    <section className="my-7 space-y-4 border-l-4 border-live bg-panel p-5">
      <h2 className="text-xl font-bold">{t("Sign-in and security")}</h2>
      <Link className="inline-flex min-h-11 items-center underline" href="/forgot">{t("Reset password")}</Link>
      <form action={logoutAction}><Button type="submit" variant="line">{t("Logout")}</Button></form>
    </section>
    {devices && <section><h2 className="text-xl font-bold">{t("Active sessions")}</h2>
      <p className="my-3 text-muted">{t("Lost a device? Sign out the matching session. Resetting your password signs out all devices.")}</p>
      <DeviceList lang={lang} devices={devices.map(d=>({...d,createdAt:d.createdAt.toISOString(),expiresAt:d.expiresAt.toISOString()}))}
        labels={labelsFor(t,["This device","Signed in","Expires","Sign out device","Confirm sign-out","Cancel","Session signed out.","Could not confirm sign-out. Reload to check active sessions."])}/></section>}
  </HostFrame>;
}
