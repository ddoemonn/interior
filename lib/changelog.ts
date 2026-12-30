export type Update = {
  /** the date it went out, also its anchor */
  date: string;
  title: string;
  summary: string;
  /** slugs of the components it added */
  added?: string[];
  notes?: string[];
  /** a silent film in public/changelog, as <name>-light.mp4 and <name>-dark.mp4 */
  film?: { name: string; width: number; height: number; label: string };
};

/** Newest first. The first update that adds components also decides which ones carry the New label. */
export const updates: Update[] = [
  {
    date: "2026-12-30",
    title: "Eleven new components",
    summary: "The inputs every form has, and one small moment for six other places.",
    film: { name: "eleven", width: 1400, height: 902, label: "The eleven new components, each one used once" },
    added: [
      "checkbox",
      "radio-group",
      "star-rating",
      "range-slider",
      "wheel-picker",
      "theme-toggle",
      "refresh-button",
      "bell",
      "back-to-top",
      "compare-slider",
      "spoiler",
    ],
  },
  {
    date: "2026-12-23",
    title: "Smoother motion everywhere",
    summary: "Every component got another pass on how it moves, with reworked light and dark themes.",
  },
  {
    date: "2026-12-22",
    title: "Use it with your agent",
    summary: "A free MCP server. Your agent finds a component, reads its source and installs it. No key, no account.",
    notes: ["Setup for Claude, Claude Code, Codex, Cursor and VS Code is on the MCP server page."],
  },
  {
    date: "2026-12-15",
    title: "Hold to Confirm fix",
    summary: "Hold to Confirm was reworked and is simpler inside. If you copied it earlier, copy it again.",
  },
  {
    date: "2026-12-06",
    title: "Flat design",
    summary: "One surface and one thin line. Every component moved to the new look, and the bevels are gone.",
  },
  {
    date: "2026-11-26",
    title: "Nine new components",
    summary: "Meters, keys, a switch and a few small ways to answer.",
    added: [
      "spring-switch",
      "number-stepper",
      "shortcut-keys",
      "reaction-bar",
      "status-tag",
      "segment-meter",
      "spark-bars",
      "quota-ring",
      "heat-cells",
    ],
    notes: ["Install commands use the @interior name.", "Any docs page can be copied as text for your agent."],
  },
  {
    date: "2026-08-12",
    title: "Two fixes",
    summary: "Small ones, found by people using them.",
    notes: ["Command Palette closes when you click outside it.", "Presence Avatars shows photos that were already in the cache."],
  },
  {
    date: "2026-07-30",
    title: "First release",
    summary: "54 components, free and MIT licensed.",
  },
];

export const fresh = new Set(updates.find((update) => update.added)?.added);

const day = new Intl.DateTimeFormat("en", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
export const longDate = (date: string) => day.format(new Date(date));
