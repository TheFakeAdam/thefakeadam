import type { Locale } from "./index";
import { portfolio } from "./portfolio";

// The portfolio content as it was written in portfolio.ts, shaped like the API's public content.
// The API seeds an empty database with it; the web falls back to it if the API is unreachable.

type I18nText = { fr: string; en: string; ar: string };
const tri = (f: (l: Locale) => string): I18nText => ({ fr: f("fr"), en: f("en"), ar: f("ar") });
const P = portfolio;

const categories = [
  {
    slug: "web",
    name: { fr: "Développement web", en: "Web development", ar: "تطوير الويب" },
    projects: [0, 2],
  },
  {
    slug: "design",
    name: { fr: "Design d’interfaces", en: "Interface design", ar: "تصميم الواجهات" },
    projects: [1, 3],
  },
  {
    slug: "video",
    name: { fr: "Vidéo & motion", en: "Video & motion", ar: "الفيديو والموشن" },
    projects: [4],
  },
  {
    slug: "management",
    name: { fr: "Gestion de projet", en: "Project management", ar: "إدارة المشاريع" },
    projects: [5],
  },
];

export const defaultContent = {
  categories: categories.map((c, ci) => ({
    id: `default-${c.slug}`,
    slug: c.slug,
    name: c.name,
    sortOrder: ci,
    projects: c.projects.map((pi, j) => ({
      id: `default-project-${pi}`,
      categoryId: `default-${c.slug}`,
      title: tri((l) => P[l].work.projects[pi].title),
      text: tri((l) => P[l].work.projects[pi].text),
      tag: tri((l) => P[l].work.projects[pi].tag),
      stack: tri((l) => P[l].work.projects[pi].stack),
      url: null as string | null,
      published: true,
      sortOrder: j,
    })),
  })),
  journey: P.fr.journey.items.map((_, i) => ({
    id: `default-journey-${i}`,
    period: tri((l) => P[l].journey.items[i].when),
    title: tri((l) => P[l].journey.items[i].title),
    text: tri((l) => P[l].journey.items[i].text),
    current: i === 0,
    sortOrder: i,
  })),
  skills: P.fr.skills.items.map((_, i) => ({
    id: `default-skill-${i}`,
    label: tri((l) => P[l].skills.items[i].k),
    value: tri((l) => P[l].skills.items[i].v),
    sortOrder: i,
  })),
};
