import { CONTACT_EMAIL, COPYRIGHT_NAME } from "./constants";
import { SERVICES, SOCIAL_ITEMS, WORK_ITEMS, type WorkItem } from "./work";
import type { WorkPost } from "./work-post";
import { WORK_IMAGES } from "./work-posts";

export interface HomeData {
  services: typeof SERVICES;
  work: WorkItem[];
  independent?: WorkItem[];
  archive?: WorkItem[];
  social: WorkItem[];
  email: string;
  copyright: string;
  /** Omitted for real data, so the intro keeps its own list. */
  phrases?: string[];
  images: WorkPost[];
}

// Keep the homepage in editorial order and the rest of the ledger chronological.
const select = (...ids: string[]) =>
  ids.flatMap((id) => WORK_ITEMS.filter((post) => post.id === id));
const clients = select("vercel", "laravel", "browserbase", "supermetal", "julius", "file-logic");
const independent = select("shape-fs", "gui", "bodo", "pshot", "brijr-ui");

const REAL: HomeData = {
  services: SERVICES,
  work: clients,
  independent,
  archive: WORK_ITEMS.filter((post) => !clients.includes(post) && !independent.includes(post)),
  social: SOCIAL_ITEMS,
  email: CONTACT_EMAIL,
  copyright: COPYRIGHT_NAME,
  images: WORK_IMAGES,
};

export const DATASETS = ["demo", "worst", "empty", "one", "huge"] as const;
export type Dataset = (typeof DATASETS)[number];

/**
 * Dev only: /data/worst, /data/empty, /data/one and /data/huge render the
 * homepage with the stress-test fixtures in demo-data.ts (see
 * pages/data/[dataset].astro). Production builds always get real data.
 */
export function homeDataset(url: URL): Dataset {
  if (!import.meta.env.DEV) return "demo";
  const value = url.pathname.match(/^\/data\/([a-z]+)\/?$/)?.[1];
  return DATASETS.includes(value as Dataset) ? (value as Dataset) : "demo";
}

export async function homeData(url: URL): Promise<HomeData> {
  const dataset = homeDataset(url);
  if (dataset === "demo") return REAL;
  const { FIXTURES } = await import("./demo-data");
  return FIXTURES[dataset];
}
