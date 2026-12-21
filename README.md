# interior[.]dev

<img width="2400" height="1260" alt="og-2026-12-17" src="https://github.com/user-attachments/assets/892e5112-9644-4622-8a00-dfeb1fe22026" />


Micro-interactions for React, built for the half-second after a click.

Everybody builds these components. Almost nobody finishes them. The missing
twenty percent is always the same three things: a jump, a restart, an animation
that ignores the person watching it. This set ships that last twenty percent.

Need the whole screen? [**interior Pro**](https://pro.interior.dev) has billing,
data tables, agent runs and more, finished to the same half-second.

## Use it with your agent

Free, no key. In Claude Code:

```
claude mcp add --transport http interior https://www.interior.dev/api/mcp
```

Claude, Codex, Cursor and VS Code are on [the setup page](https://www.interior.dev/docs/ai).

## How it works

There is no package. Every component is one file in
[`components/interior/`](components/interior/) that you copy into your project.
Each file exports two things:

- a headless hook (`useX`) that owns all the behaviour and touches zero class names
- a styled component (`X`) built on the hook, as an example you can keep or replace

The behaviour lives entirely in the hook, so reskinning a component to your own
design language costs nothing but classes. The only dependency is
[`motion`](https://motion.dev).

## The idea

Trust is won in the half-second after a click, and lost in exactly the same
place. A button that resizes when its label changes, a list that jumps as it
loads, a drag that gets stuck because the tab lost focus: none of these are
bugs anyone files, but every one of them teaches the person to stop believing
the interface.

So every component here is argued out to the frame. Nothing moves unless
something happened; motion that models a physical process obeys that process
instead of taste; every state the component can reach has its space reserved
before it arrives; and every gesture knows all the ways it can be abandoned.
The keyboard is not a fallback but a second complete implementation, and under
`prefers-reduced-motion` the information still arrives; only the trip is
skipped.

## Running the docs

```
bun install
bun run dev
```

The design language behind every decision lives in DESIGN.md.
