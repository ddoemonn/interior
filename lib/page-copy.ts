type PageCopy = { title: string; description: string; about: string[]; related: string[] };

export const pageCopy: Record<string, PageCopy> = {
  "loading-button": {
    title: "React Loading Button Without Layout Shift",
    description: "A free React loading button that keeps its width from Save to Saving to Saved, keeps keyboard focus and ignores double clicks. TypeScript source and live demo.",
    about: [
      "Use it for anything that talks to a server and takes long enough to notice: save, publish, pay, send. You pass one async function. The button shows the wait, then success or failure, and returns to its first label by itself.",
      "Most loading buttons swap the label for a spinner and set disabled. The first changes the width, so the button beside it moves. The second makes the keyboard lose its place. This one does neither.",
    ],
    related: ["refresh-button", "hold-to-confirm", "copy-button", "progress-bar"],
  },
  "scroll-spy": {
    title: "React Scroll Spy for a Table of Contents",
    description: "A free React scroll spy that marks the section you are in, also the short ones at the end of the page. TypeScript source, live demo and shadcn CLI install.",
    about: [
      "Use it for documentation, long settings pages and articles, where people want to know where they are and jump somewhere else. It takes the sections of the page and shows them as one strip that follows the reader.",
      "Two things usually go wrong in a scroll spy. The last sections never become active, because the page ends before their headings reach the top. And a click makes the marker run through every section on the way. Both are handled here.",
    ],
    related: ["reading-progress", "sticky-header", "back-to-top", "tabs"],
  },
  "snap-carousel": {
    title: "React Snap Carousel With Real Momentum",
    description: "A free React carousel you can drag and flick. It always lands on a slide, can be caught in the middle and works with the keyboard. TypeScript source and live demo.",
    about: [
      "Use it for product photos, onboarding cards and anything that is looked at one at a time. It follows the finger, reads the speed on release and picks the slide before the landing starts, so it never rests between two.",
      "CSS scroll snap is enough for a plain row of cards. Take this one when you need to know which slide is active, limit how far a flick can go, or keep the slides out of view away from the Tab key.",
    ],
    related: ["swipe-deck", "lightbox", "compare-slider", "slider-detents"],
  },
  "sortable-table": {
    title: "React Sortable Table With Animated Rows",
    description: "A free React sortable table whose rows travel to their new place, so you can follow one through a sort. Screen reader support, TypeScript source, live demo.",
    about: [
      "Use it for lists people compare: deploys, invoices, players, prices. You pass rows and columns. A click on a header sorts, a second click turns the order round, and a third returns to the order the data came in.",
      "It is made for tables you can read on one page. It has no virtual scrolling, so for many thousands of rows use a data grid.",
    ],
    related: ["filter-grid", "pagination", "value-flash", "reorder-list"],
  },
};
