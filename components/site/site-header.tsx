import type { Session } from "@/lib/auth/session";
import { ButtonLink } from "@/components/ui/button";
import type { Lang } from "@/lib/i18n/config";
import type { Translate } from "@/lib/i18n";
import { LangSwitch } from "./lang-switch";
import { Logo } from "./logo";
import { ProductMenu } from "./product-menu";
import { productMenus } from "./product-navigation";

export function SiteHeader({lang,t,session}:{lang:Lang;t:Translate;session:Session|null}) {
  const menus=productMenus.map(menu=>({title:t(menu.title),groups:menu.groups.map(group=>({
    heading:group.heading && t(group.heading),
    links:group.links.filter(link=>session?.role!=="judge" || link.href!=="/host/new").map(link=>({
      href:session?.role==="judge" && link.href==="/host"?"/staff":link.href,label:t(link.label),
      description:link.description && t(link.description)
    }))
  }))}));
  return <header className="daylight product-header">
    <div className="product-bar"><Logo/>
      <ProductMenu menus={menus} label={t("Main navigation")} toggle={t("Product navigation")}/>
      <div className="product-actions"><LangSwitch lang={lang}/>
        <ButtonLink variant="ghost" size="sm" href={session?"/account":"/login"}>{t(session?"Account":"Login")}</ButtonLink>
        <ButtonLink size="sm" href="/play">{t("Join")}</ButtonLink>
      </div>
    </div>
  </header>;
}
