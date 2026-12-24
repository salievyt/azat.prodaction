"use client";

import { useSyncExternalStore } from "react";
import { site as config } from "@/config/site";
import { useContent, useLinks } from "@/components/providers/ContentProvider";
import { Logo, RecIndicator } from "@/components/ui/primitives";
import { FitText } from "@/components/ui/FitText";

const noop = () => () => {};
const capitalize = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function Footer() {
  const { site } = useContent();
  const links = useLinks();
  const year = useSyncExternalStore(noop, () => String(new Date().getFullYear()), () => "");
  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] pt-20">
      <div className="gutter grid grid-cols-2 gap-10 md:grid-cols-4">
        <div className="col-span-2">
          <RecIndicator />
          <p className="mt-5 max-w-sm text-mute">{capitalize(site.description.split("—")[1]?.trim() ?? site.description)}</p>
        </div>
        <nav aria-label="Навигация в подвале">
          <ul className="label space-y-3 text-mute">
            {config.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="hover:text-paper">{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="label space-y-3 text-mute">
          <li><a href={links.instagram} target="_blank" rel="noreferrer" className="hover:text-paper">Instagram ↗</a></li>
          <li><a href={links.whatsapp()} target="_blank" rel="noreferrer" className="hover:text-paper">WhatsApp ↗</a></li>
          <li><a href={links.email} className="hover:text-paper">Почта ↗</a></li>
          <li><a href="#home" className="text-paper hover:text-rec">Наверх ↑</a></li>
        </ul>
      </div>

      <div className="mt-20 select-none px-[1vw] pb-[0.6vw]" aria-hidden="true">
        <FitText className="leading-[0.78]">
          <Logo className="tracking-[-0.01em] text-paper/[0.92]" />
        </FitText>
      </div>

      <div className="gutter label flex flex-col justify-between gap-2 border-t border-white/[0.06] py-6 text-mute sm:flex-row">
        <p>© {year} {site.brand}. Все права защищены.</p>
        <p>{site.disciplines.join(" / ")}</p>
      </div>
    </footer>
  );
}
