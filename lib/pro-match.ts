export type ProMatch = { slug: string; name: string; line: string };

const block = (slug: string, name: string, line: string): ProMatch => ({ slug, name, line });

const map = block("codebase-map", "Codebase Map", "every agent at work in your code");
const reactions = block("reaction-bar", "Reaction Bar", "emoji reactions on a message");
const toolbar = block("morphing-toolbar", "Morphing Toolbar", "one surface that grows into each tool");
const signUp = block("sign-up", "Sign-up", "the whole form, start to finish");
const checkout = block("checkout", "Checkout", "seats, tax, promo code and payment");
const filterBar = block("filter-bar", "Filter Bar", "filters built from three-part chips");
const metrics = block("metrics-dashboard", "Metrics Dashboard", "a bento of charts where any tile opens up");
const thinking = block("thinking-disclosure", "Thinking Disclosure", "a reply that shows its reasoning");
const table = block("data-table", "Data Table", "sort, filter and select rows");
const quotas = block("usage-quotas", "Usage Quotas", "how much of each limit is used");
const image = block("image-generator", "Image Generator", "an image revealed as it renders");

const matches: Record<string, ProMatch> = {
  "copy-button": block("api-keys", "API Keys", "create, reveal and revoke keys"),
  "loading-button": block("deployments", "Deployments", "every deploy with its status and rollback"),
  "hold-to-confirm": block("delete-account", "Delete Account", "a careful way out"),
  "like-burst": reactions,
  "ripple": block("idea-board", "Idea Board", "vote on requests and watch them climb"),
  "icon-morph": toolbar,
  "press-depth": block("composer-launch", "Composer Launch", "a composer that starts an agent task"),
  "reaction-bar": reactions,
  "status-tag": block("system-status", "System Status", "services and incidents at a glance"),
  "floating-label": signUp,
  "inline-validation": checkout,
  "password-strength": signUp,
  "otp-input": block("two-factor-setup", "Two-factor Setup", "an authenticator, step by step"),
  "tag-input": block("invite-members", "Invite Members", "invite people with a role"),
  "expanding-search": filterBar,
  "spring-switch": block("notification-preferences", "Notification Preferences", "choose what reaches you and where"),
  "number-stepper": checkout,
  "shortcut-keys": block("selection-toolbar", "Selection Toolbar", "act on many rows at once"),
  "skeleton-swap": metrics,
  "progress-bar": block("upload-queue", "Upload Queue", "files uploading with progress"),
  "load-more": block("runtime-logs", "Runtime Logs", "a live stream you can filter"),
  "streaming-text": thinking,
  "task-steps": block("plan-build", "Plan Build", "a plan the agent builds step by step"),
  "live-activity": block("background-run", "Background Run", "a task that keeps running, with its progress"),
  "collapsible-banner": block("approval-toasts", "Approval Toasts", "approvals that arrive as toasts"),
  "presence-avatars": map,
  "typing-indicator": block("message-thread", "Message Thread", "a chat with typing and read states"),
  "new-items-pill": block("notifications", "Notifications", "a feed of what needs you"),
  "modal": block("share-dialog", "Share Dialog", "share with people or by link"),
  "popover": block("mention-autocomplete", "Mention Autocomplete", "@mention someone while typing"),
  "tooltip-group": toolbar,
  "command-palette": block("model-picker", "Model Picker", "a model menu inside the composer"),
  "drawer": block("source-drawer", "Source Drawer", "cited sources, with the full list in a drawer"),
  "context-menu": block("workspace-switcher", "Workspace Switcher", "move between workspaces"),
  "dropdown": block("account-menu", "Account Menu", "account actions behind your avatar"),
  "tabs": block("agent-tabs", "Agent Tabs", "several agent sessions at once"),
  "segmented-control": block("pricing-table", "Pricing Table", "plans side by side"),
  "accordion": block("quickstart", "Quickstart", "from nothing to a first request"),
  "wizard-steps": block("multi-step-form", "Multi-step Form", "a form in steps, with a review at the end"),
  "pagination": table,
  "tree-view": block("subagent-tree", "Subagent Tree", "every subagent and what it is doing"),
  "sticky-header": block("sidebar", "Sidebar", "navigation that collapses to a rail"),
  "reading-progress": block("session-transcript", "Session Transcript", "an agent session you can read"),
  "scroll-spy": block("changelog", "Changelog", "releases on a timeline"),
  "snap-carousel": block("roadmap", "Roadmap", "drag work and dependents move with it"),
  "hide-on-scroll": toolbar,
  "sortable-table": table,
  "filter-grid": filterBar,
  "value-flash": block("kpi-strip", "KPI Strip", "the numbers that matter, in one row"),
  "poll-results": block("funnel", "Funnel", "where people drop off, step by step"),
  "segment-meter": quotas,
  "spark-bars": block("traffic-chart", "Traffic Chart", "traffic by metric, range and source"),
  "quota-ring": quotas,
  "heat-cells": metrics,
  "slider-detents": block("effort-picker", "Effort Picker", "how much effort the model spends"),
  "swipe-deck": block("inbox-triage", "Inbox Triage", "swipe through conversations to clear them"),
  "reorder-list": block("kanban-board", "Kanban Board", "drag cards across columns"),
  "long-press": block("passkeys", "Passkeys", "add a passkey with a fingerprint scan"),
  "lightbox": image,
  "text-reveal": thinking,
  "logo-marquee": block("integrations", "Integrations", "connect, configure and disconnect apps"),
  "blur-up-image": image,
  "show-more": block("task-list", "Task List", "tick off and organise tasks"),
};

export function proMatch(slug: string): ProMatch {
  return matches[slug] ?? map;
}
