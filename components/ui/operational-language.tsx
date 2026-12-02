"use client";
import {createContext,useContext,type ReactNode} from "react";
import sw from "@/messages/operations-sw.json";

const Language=createContext<"en"|"sw">("en");
export function OperationalLanguage({lang,children}:{lang:"en"|"sw";children:ReactNode}) {
  return <Language.Provider value={lang}>{children}</Language.Provider>;
}
const words:Record<string,string>=sw;
export function useOperationalText(){
  const lang=useContext(Language);
  return lang==="sw" ? kiswahili : english;
}
const english=(label:string)=>label;
const kiswahili=(label:string)=>words[label] ?? label;
