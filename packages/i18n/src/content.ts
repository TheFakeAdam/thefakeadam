import type { Locale } from "./index";
import { resources } from "./resources";

// The seed portfolio content (locales/<locale>/content.json), shaped like the API's public content.
// The API fills an empty database with it; the web falls back to it if the API is unreachable.

type I18nText = { fr: string; en: string; ar: string };
const C = { fr: resources.fr.content, en: resources.en.content, ar: resources.ar.content };
const tri = (f: (l: Locale) => string): I18nText => ({ fr: f("fr"), en: f("en"), ar: f("ar") });

/** Which seed projects (by index in content.json) belong to which category. */
const categories = [
  { slug: "web", projects: [0, 2] },
  { slug: "design", projects: [1, 3] },
  { slug: "video", projects: [4] },
  { slug: "management", projects: [5] },
] as const;

export const defaultContent = {
  categories: categories.map((c, ci) => ({
    id: `default-${c.slug}`,
    slug: c.slug,
    name: tri((l) => C[l].categories[c.slug]),
    sortOrder: ci,
    projects: c.projects.map((pi, j) => ({
      id: `default-project-${pi}`,
      categoryId: `default-${c.slug}`,
      title: tri((l) => C[l].projects[pi].title),
      text: tri((l) => C[l].projects[pi].text),
      tag: tri((l) => C[l].projects[pi].tag),
      stack: tri((l) => C[l].projects[pi].stack),
      url: null as string | null,
      published: true,
      sortOrder: j,
    })),
  })),
  journey: C.fr.journey.map((_, i) => ({
    id: `default-journey-${i}`,
    period: tri((l) => C[l].journey[i].when),
    title: tri((l) => C[l].journey[i].title),
    text: tri((l) => C[l].journey[i].text),
    current: i === 0,
    sortOrder: i,
  })),
  skills: C.fr.skills.map((_, i) => ({
    id: `default-skill-${i}`,
    label: tri((l) => C[l].skills[i].k),
    value: tri((l) => C[l].skills[i].v),
    sortOrder: i,
  })),
};
