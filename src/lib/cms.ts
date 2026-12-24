import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { site } from "@/config/site";
import { projects, type Project } from "@/content/projects";
import { about, behindTheFrame, grade, services, type BtsShot, type Service } from "@/content/content";

/**
 * Site content. Comes from the Django CMS (`CMS_URL/api/content/`) and falls
 * back to the static files in `src/config` + `src/content` whenever the CMS
 * is unreachable or a field is empty — the site never renders blank.
 */

export type Contact = {
  whatsapp: string;
  phoneDisplay: string;
  instagram: string;
  email: string;
  location: string;
  responseNote: string;
};

export type Content = {
  site: {
    brand: string;
    videographer: string;
    role: string;
    tagline: string;
    disciplines: string[];
    marquee: string[];
    logo: string | null;
    description: string;
    hero: {
      video: string;
      videoMobile: string;
      poster: string;
      posterMobile: string;
      shots: string[];
      shotLength: number;
    };
    contact: Contact;
  };
  projects: Project[];
  services: Service[];
  about: {
    portrait: string;
    portraitAlt: string;
    statement: string[];
    bio: string[];
    approach: { title: string; text: string };
    philosophy: { title: string; text: string };
    equipment: { category: string; item: string }[];
  };
  behindTheFrame: BtsShot[];
  grade: { before: string; after: string; alt: string };
  /** Where the content came from — handy for debugging. */
  source: "cms" | "static";
};

export const fallback: Content = {
  site: {
    brand: site.brand,
    videographer: site.videographer,
    role: site.role,
    tagline: site.tagline,
    disciplines: [...site.disciplines],
    marquee: ["Реклама", "Мероприятия", "Свадьбы", "Авто", "Арт-фильмы", "Рилс"],
    logo: site.logo,
    description: site.description,
    hero: { ...site.hero, shots: [...site.hero.shots] },
    contact: { ...site.contact },
  },
  projects,
  services,
  about: { ...about, statement: [...about.statement], bio: [...about.bio] },
  behindTheFrame,
  grade,
  source: "static",
};

/* ── merge helpers: CMS value if present, otherwise fallback ── */

type Json = Record<string, unknown>;
const str = (v: unknown, fb: string) => (typeof v === "string" && v.trim() ? v : fb);
const arr = <T>(v: unknown, fb: T[]) => (Array.isArray(v) && v.length ? (v as T[]) : fb);
const obj = (v: unknown): Json => (v && typeof v === "object" ? (v as Json) : {});

function merge(data: Json): Content {
  const s = obj(data.site);
  const h = obj(s.hero);
  const c = obj(s.contact);
  const a = obj(data.about);
  const g = obj(data.grade);
  const f = fallback;
  const fs = f.site;

  return {
    site: {
      brand: str(s.brand, fs.brand),
      videographer: str(s.videographer, fs.videographer),
      role: str(s.role, fs.role),
      tagline: str(s.tagline, fs.tagline),
      disciplines: arr(s.disciplines, fs.disciplines),
      marquee: arr(s.marquee, fs.marquee),
      logo: typeof s.logo === "string" && s.logo ? s.logo : fs.logo,
      description: str(s.description, fs.description),
      hero: {
        video: str(h.video, fs.hero.video),
        videoMobile: str(h.videoMobile, str(h.video, fs.hero.videoMobile)),
        poster: str(h.poster, fs.hero.poster),
        posterMobile: str(h.posterMobile, str(h.poster, fs.hero.posterMobile)),
        shots: arr(h.shots, fs.hero.shots),
        shotLength: typeof h.shotLength === "number" && h.shotLength > 0 ? h.shotLength : fs.hero.shotLength,
      },
      contact: {
        whatsapp: str(c.whatsapp, fs.contact.whatsapp),
        phoneDisplay: str(c.phoneDisplay, fs.contact.phoneDisplay),
        instagram: str(c.instagram, fs.contact.instagram),
        email: str(c.email, fs.contact.email),
        location: str(c.location, fs.contact.location),
        responseNote: str(c.responseNote, fs.contact.responseNote),
      },
    },
    // Lists are authoritative from the CMS (an empty list means "none published").
    projects: Array.isArray(data.projects)
      ? (data.projects as Json[]).map((p) => ({ ...(p as unknown as Project), preview: (p.preview as string) || undefined }))
      : f.projects,
    services: Array.isArray(data.services) ? (data.services as Service[]) : f.services,
    about: {
      portrait: str(a.portrait, f.about.portrait),
      portraitAlt: str(a.portraitAlt, f.about.portraitAlt),
      statement: arr(a.statement, f.about.statement),
      bio: arr(a.bio, f.about.bio),
      approach: { title: str(obj(a.approach).title, f.about.approach.title), text: str(obj(a.approach).text, f.about.approach.text) },
      philosophy: { title: str(obj(a.philosophy).title, f.about.philosophy.title), text: str(obj(a.philosophy).text, f.about.philosophy.text) },
      equipment: Array.isArray(a.equipment) ? (a.equipment as Content["about"]["equipment"]) : f.about.equipment,
    },
    behindTheFrame: Array.isArray(data.behindTheFrame) ? (data.behindTheFrame as BtsShot[]) : f.behindTheFrame,
    grade: { before: str(g.before, f.grade.before), after: str(g.after, f.grade.after), alt: str(g.alt, f.grade.alt) },
    source: "cms",
  };
}

export async function getContent(): Promise<Content> {
  "use cache";
  cacheTag("cms");

  // The static fallback is only cached briefly, so real content shows up soon
  // after the CMS becomes reachable.
  const base = process.env.CMS_URL;
  if (!base) {
    cacheLife("minutes");
    return fallback;
  }
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/api/content/`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error(`CMS responded ${res.status}`);
    const content = merge(await res.json());
    cacheLife("hours");
    return content;
  } catch (err) {
    console.warn("[cms] using static fallback:", (err as Error).message);
    cacheLife("minutes");
    return fallback;
  }
}
