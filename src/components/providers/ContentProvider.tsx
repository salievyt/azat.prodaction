"use client";

import { createContext, useContext } from "react";
import type { Content, Contact } from "@/lib/cms";

const Ctx = createContext<Content | null>(null);

export function ContentProvider({ value, children }: { value: Content; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent(): Content {
  const v = useContext(Ctx);
  if (!v) throw new Error("useContent must be used inside <ContentProvider>");
  return v;
}

export function contactLinks(c: Contact) {
  return {
    whatsapp: (text?: string) => `https://wa.me/${c.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`,
    instagram: `https://instagram.com/${c.instagram}`,
    email: `mailto:${c.email}`,
  };
}

export function useLinks() {
  return contactLinks(useContent().site.contact);
}
