import type {ReactNode} from "react";
import {getLang} from "@/lib/i18n";
import {OperationalLanguage} from "./operational-language";

export default async function OperationalLayout({children}:{children:ReactNode}){
  return <OperationalLanguage lang={await getLang()}>{children}</OperationalLanguage>;
}
