import type { ReactNode } from "react";
import { QuizFrame } from "@/components/quiz/frame";
import {getSession} from "@/lib/auth/session";
import {getTranslator} from "@/lib/i18n";
import {OperationalLanguage} from "@/components/ui/operational-language";

// The frame around the tournament pages: the logo, a few links out, one column of content

export async function HostFrame({ children, links, wide }: { children: ReactNode; links?: Array<{ href: string; label: string }>; wide?: boolean }) {
  const session=links ? null : await getSession();
  const {lang,t}=await getTranslator();
  return (
    <QuizFrame
      links={
        links ?? [
          ...(session?.role==="host" ? [{href:"/host",label:t("My tournaments")}] : []),
          {href:"/staff",label:t("Room assignments")},
          {href:"/quiz",label:t("Live quizzes")},
          {href:"/account",label:t("Account")},
        ]
      }
      width={wide ? "max-w-[1100px]" : "max-w-[920px]"}
    >
      <OperationalLanguage lang={lang}>{children}</OperationalLanguage>
    </QuizFrame>
  );
}
