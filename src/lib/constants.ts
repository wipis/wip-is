export const SITE_URL = "https://wip.is";
/** Every other hostname on the Worker 301s here. See src/worker.ts. */
export const CANONICAL_HOST = "wip.is";
export const SITE_TITLE = "WIP — Design and Engineering Studio";
export const SITE_DESCRIPTION =
  "Work In Progress is Bridger Tower’s independent design and engineering studio. I work with founders and software teams to build products and launch websites.";
export const APP_BACKGROUND = "#222";
export const APP_FOREGROUND = "#f5f5f5";
export const APP_FOREGROUND_MUTED = "#888";
export const CONTACT_EMAIL = "bt@wip.is";
export const BRAND_NAME = "Work In Progress";
export const COPYRIGHT_NAME = "Bridger Tower";
/**
 * Color only: `transition-colors` also animates outline-color, so the focus
 * ring would fade in from the text color instead of appearing in the accent.
 */
export const LINK_CLASSNAME =
  "text-[var(--app-fg)] transition-[color] duration-150 hover:text-[var(--app-accent)] active:text-[var(--app-accent)]";
/**
 * A label and value on one line, as in the Service and Work lists. The label
 * keeps its full width while the value wraps, down to the value's longest
 * word; only a label too long for the row wraps itself.
 */
export const ROW_CLASSNAME = "grid grid-cols-[minmax(0,max-content)_minmax(min-content,1fr)] gap-x-4";
/**
 * Two peers on one line, as in the Social list: each keeps its width while
 * both fit, and they split the row when neither does.
 */
export const PAIR_ROW_CLASSNAME = "grid grid-cols-[minmax(0,max-content)_minmax(0,max-content)] justify-between gap-x-4";
export const SOCIAL_LINKS = [
  "https://x.com/wipdes",
  "https://www.linkedin.com/company/wipdes",
  "https://github.com/wipis",
  "https://t.me/wipis",
  "https://bridger.to",
] as const;
export const OG_IMAGE_PATH = "/opengraph-image.png";
export const OG_IMAGE_WIDTH = 1120;
export const OG_IMAGE_HEIGHT = 1120;
