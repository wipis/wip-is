/**
 * Stress-test fixtures for the homepage, loaded only in dev via
 * `?data=worst|empty|one|huge` (see home-data.ts). Each worst-case value is
 * plausible or sits at the limit work-post.ts enforces (company 120 chars,
 * project 200, up to 12 images), and the failures are spread across rows the
 * way real data arrives. Keep this as the regression check for list layout.
 */
import type { HomeData } from "./home-data";
import { SERVICES, SOCIAL_ITEMS, WORK_ITEMS, type WorkItem } from "./work";
import type { WorkPost } from "./work-post";

const shots = (name: string, count = 3) =>
  Array.from({ length: count }, (_, i) => `/src/assets/work/${name}-${(i % 3) + 1}-{theme}.webp`);

const post = (id: string, company: string, images: string[], imageAlt: string): WorkPost => ({
  id,
  company,
  year: 2026,
  published: true,
  images,
  imageAlt,
});

const WORST_WORK: WorkItem[] = [
  // Long name and a long project with no short version for phones.
  { company: "Northwind Industries Holdings International", year: 2026, href: "https://example.com", project: "Product Design and Engineering for Clinical Operations" },
  // A company whose name is its domain: no break opportunities.
  { company: "northwindindustriesholdings.com", year: 2026, href: "https://example.com", project: "Brand" },
  // One letter, no link, no project.
  { company: "X", year: 2026 },
  { company: "Aleksandra Wiśniewska-Kowalczyk Studio", year: 2025, href: "https://example.com", project: "Brand and Web Design", projectShort: "Brand, Web" },
  // Non-Latin, and right-to-left next to a left-to-right year.
  { company: "株式会社ノースウィンド・インダストリーズ", year: 2025, href: "https://example.com", project: "Web Design and Development", projectShort: "Web Design" },
  { company: "شركة نورثويند للصناعات", year: 2024, href: "https://example.com", project: "Brand Strategy" },
  // Near the 120 / 200 character limits.
  {
    company: "The Metropolitan Opera Guild Department of Digital Media, Education, and Community Engagement",
    year: 2024,
    href: "https://example.com",
    project: "Product Design, Engineering, Brand Identity, Design Systems, Marketing Website, Developer Documentation, and an Ongoing Design Engineering Retainer for the Platform Team",
    projectShort: "Product, Engineering, Brand, Retainer",
  },
  { company: "Jo", year: 2023, href: "https://example.com", project: "Design/Engineering/Brand" },
  { company: "Café Ñandú ☕", year: 1999, href: "https://example.com", project: "Identity" },
];

const WORST_SOCIAL: WorkItem[] = [
  { company: "Aleksandra Wiśniewska-Kowalczyk on LinkedIn", href: "https://www.linkedin.com/in/aleksandra-wisniewska-kowalczyk", handle: "@aleksandra-wisniewska-kowalczyk" },
  { company: "Mastodon", href: "https://mastodon.social/@bartholomew_fitzgerald", handle: "@bartholomew_fitzgerald@mastodon.social" },
  // Not live yet: no link.
  { company: "Bluesky", handle: "@wip.is" },
  // No handle: falls back to the company name.
  { company: "YouTube", href: "https://youtube.com/@wip" },
  { company: "X", href: "https://x.com/x", handle: "@x" },
];

const WORST_SERVICES: HomeData["services"] = [
  // The phone set skips the first item, and the group name is long.
  { group: "Brand, Identity, and Packaging Systems", items: ["Naming", "Visual Identity Systems", "Packaging"], mobile: ["Visual Identity Systems"] },
  { group: "AI", items: ["Retrieval-Augmented Generation Pipelines", "Evals"], mobile: ["Retrieval-Augmented Generation Pipelines"] },
  // Nothing marked for phones.
  { group: "Engineering", items: ["Infrastructure-as-Code"], mobile: [] },
  // Nothing at all.
  { group: "Research", items: [], mobile: [] },
  { group: "Développement d’applications natives", items: ["iOS", "Android"], mobile: ["iOS", "Android"] },
];

const WORST: HomeData = {
  services: WORST_SERVICES,
  work: WORST_WORK,
  social: WORST_SOCIAL,
  email: "bartholomew.fitzgerald@northwind-industries-holdings.example.com",
  copyright: "Aleksandra Wiśniewska-Kowalczyk",
  phrases: ["an independent product design and engineering studio", "a studio", "practicing kaizen"],
  images: [
    post("max-shots", "Northwind Industries Holdings International", shots("gui-app", 12), "Twelve shots, the most an entry allows, so the counter reaches double digits."),
    post("one-shot", "X", shots("shipgtm", 1), "A single shot, which renders without the carousel."),
  ],
};

const EMPTY: HomeData = {
  services: [],
  work: [],
  social: [],
  email: "bt@wip.is",
  copyright: "Bridger Tower",
  phrases: ["a design studio"],
  images: [],
};

const ONE: HomeData = {
  services: [{ group: "Product Design", items: ["Interfaces"], mobile: ["Interfaces"] }],
  work: [{ company: "Gui", year: 2026, href: "https://usegui.com", project: "Creator" }],
  social: [SOCIAL_ITEMS[0]!],
  email: "bt@wip.is",
  copyright: "Bridger Tower",
  phrases: ["a design studio"],
  images: [post("one", "Gui", shots("gui-app", 1), "One entry with one shot.")],
};

// The realistic ceiling for an unpaginated studio ledger: years of client work.
const HUGE: HomeData = {
  services: Array.from({ length: 3 }, () => SERVICES).flat(),
  work: Array.from({ length: 160 }, (_, i) => ({ ...WORK_ITEMS[i % WORK_ITEMS.length]!, year: 2026 - Math.floor(i / 5) })),
  social: Array.from({ length: 3 }, () => SOCIAL_ITEMS).flat(),
  email: "bt@wip.is",
  copyright: "Bridger Tower",
  images: Array.from({ length: 12 }, (_, i) => post(`huge-${i}`, `Entry ${i + 1}`, shots(["gui-app", "wrk-so", "router-so", "components"][i % 4]!), "Repeated shots.")),
};

export const FIXTURES = { worst: WORST, empty: EMPTY, one: ONE, huge: HUGE } satisfies Record<string, HomeData>;
