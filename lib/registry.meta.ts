import { generated } from "./registry.generated";

export type Prop = {
  name: string;
  type: string;
  default?: string;
  note: string;
};

export type ComponentMeta = {
  /** the named export a consumer imports */
  export: string;
  /** a real usage example, not a hello-world */
  usage: string;
  props: Prop[];
  /** what this component refuses to get wrong */
  notes: string[];
};

/**
 * A slug appearing here is what makes a component `ready`. Each component
 * owns exactly two source files and one entry in this map, so nothing that
 * builds a component ever has to touch a file another component also touches.
 */
const handAuthored: Record<string, ComponentMeta> = {
  "segment-meter": {
    export: "SegmentMeter",
    usage: "import { SegmentMeter } from \"@/components/interior/segment-meter\";\n\nexport function BuildMinutes({ used }: { used: number }) {\n  return <SegmentMeter value={used} max={1000} label=\"Build minutes\" unit=\"min\" />;\n}\n",
    props: [
      { name: "value", type: "number", note: "The current amount." },
      { name: "max", type: "number", note: "The amount the full meter stands for.", default: "100" },
      { name: "segments", type: "number", note: "How many segments the track is cut into.", default: "28" },
      { name: "warnAt", type: "number", note: "Share of the track after which segments are amber.", default: "0.7" },
      { name: "overAt", type: "number", note: "Share of the track after which segments are red.", default: "0.9" },
      { name: "label", type: "string", note: "Names the meter, on screen and for assistive tech." },
      { name: "unit", type: "string", note: "Printed after the totals." },
      { name: "format", type: "(value: number) => string", note: "Formats the two totals.", default: "toLocaleString(\"en-US\")" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "A segment's colour comes from where it sits on the track, not from the current value, so the meter reads like a level meter: green, then amber, then red.",
      "One edge moves along the track, so the level flows from where it was to where it is and can turn back halfway.",
      "The figure and the colours follow the same edge. The number turns amber when the edge passes the mark, not before.",
      "It is a real meter for assistive tech: role, range, value and a sentence with the percentage.",
      "With reduced motion the segments change at once.",
    ],
  },
  "spark-bars": {
    export: "SparkBars",
    usage: "import { SparkBars } from \"@/components/interior/spark-bars\";\n\nexport function RequestsToday({ hours }: { hours: { label: string; value: number }[] }) {\n  return <SparkBars data={hours} label=\"Requests today\" unit=\"requests\" mark=\"bar = 1 hour\" />;\n}\n",
    props: [
      { name: "data", type: "{ label: string; value: number }[]", note: "One bar per point, in order." },
      { name: "label", type: "string", note: "Names the chart and labels the total." },
      { name: "unit", type: "string", note: "Printed after the figure." },
      { name: "mark", type: "string", note: "Says what one bar stands for, top right." },
      { name: "format", type: "(value: number) => string", note: "Formats the figure.", default: "toLocaleString(\"en-US\")" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The legend is the readout: at rest it shows the total, under the pointer it shows that bar's label and value.",
      "One plate follows the pointer on a spring and the other bars dim to 45 percent; nothing appears or disappears.",
      "The chart says what one mark is, and the tallest bar is tagged at rest.",
      "The plot is a slider for the keyboard: arrows move bar to bar, Home and End jump to the ends, Escape lets go.",
      "Bars grow in from the baseline once on arrival, staggered, with a transform only.",
    ],
  },
  "quota-ring": {
    export: "QuotaRing",
    usage: "import { QuotaRing } from \"@/components/interior/quota-ring\";\n\nexport function Storage({ usedGb }: { usedGb: number }) {\n  return <QuotaRing value={usedGb} max={100} label=\"Storage\" unit=\"GB\" />;\n}\n",
    props: [
      { name: "value", type: "number", note: "The amount used." },
      { name: "max", type: "number", note: "The full quota." },
      { name: "warnAt", type: "number", note: "Share at which the dial turns amber.", default: "0.7" },
      { name: "overAt", type: "number", note: "Share at which the dial turns red.", default: "0.9" },
      { name: "label", type: "string", note: "Names the quota." },
      { name: "unit", type: "string", note: "Printed after the totals." },
      { name: "format", type: "(value: number) => string", note: "Formats the totals.", default: "toLocaleString(\"en-US\")" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The arc is driven by a spring and settles without overshoot, with the ticks lighting as it passes them; a second change redirects it mid-flight instead of waiting.",
      "The percentage counts with the arc by writing to the DOM directly, so a moving dial does not re-render the component every frame.",
      "Colour is the state: green, amber, then red, and the tag under the label says the same thing in words with how much is left.",
      "It is a meter for assistive tech, with the totals and percentage in one sentence.",
      "With reduced motion the arc and the figure jump to their values.",
    ],
  },
  "theme-toggle": {
    export: "ThemeToggle",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { ThemeToggle } from \"@/components/interior/theme-toggle\";\n\nexport function Appearance() {\n  const [dark, setDark] = useState(false);\n  return (\n    <ThemeToggle\n      dark={dark}\n      onDarkChange={(next) => {\n        setDark(next);\n        document.documentElement.classList.toggle(\"dark\", next);\n      }}\n    />\n  );\n}\n",
    props: [
      { name: "dark", type: "boolean", note: "The state. Leave it out to let the button keep its own." },
      { name: "defaultDark", type: "boolean", note: "The first state when uncontrolled.", default: "false" },
      { name: "onDarkChange", type: "(dark: boolean) => void", note: "Called with the next state. Switching the theme itself is yours." },
      { name: "label", type: "string", note: "The accessible name.", default: "\"Dark theme\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "One value draws the sun, the rays and the moon, so a second press turns it around from wherever it is.",
      "The rays go in one after another and come back out the same way.",
      "Pressing already starts it, and sliding off takes it back.",
      "It paints in the text colour, so it sits on any surface.",
    ],
  },
  "refresh-button": {
    export: "RefreshButton",
    usage: "\"use client\";\n\nimport { RefreshButton } from \"@/components/interior/refresh-button\";\n\nexport function Rates({ reload }: { reload: () => Promise<void> }) {\n  return <RefreshButton label=\"Refresh rates\" onRefresh={reload} />;\n}\n",
    props: [
      { name: "onRefresh", type: "() => Promise<unknown> | void", note: "The work. The arrow turns until the promise settles, and stops for a failure too." },
      { name: "label", type: "string", note: "The accessible name.", default: "\"Refresh\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The arrow never stops halfway. When the data is in, it finishes the turn and lands upright.",
      "Pressing winds it back a little, and letting go lets it run.",
      "A second press while it is working does nothing.",
      "With reduced motion the arrow dims instead of turning.",
    ],
  },
  "back-to-top": {
    export: "BackToTop",
    usage: "\"use client\";\n\nimport { BackToTop } from \"@/components/interior/back-to-top\";\n\nexport function Article() {\n  return <BackToTop className=\"fixed bottom-6 right-6\" />;\n}\n",
    props: [
      { name: "target", type: "RefObject<HTMLElement | null>", note: "The element that scrolls. Leave it out for the page." },
      { name: "after", type: "number", note: "How far down before it shows, in pixels.", default: "160" },
      { name: "label", type: "string", note: "The accessible name on the way up.", default: "\"Back to top\"" },
      { name: "returnLabel", type: "string", note: "The accessible name on the way back.", default: "\"Back to where you were\"" },
      { name: "className", type: "string", note: "Appended to the root. Place it here.", default: "\"\"" },
    ],
    notes: [
      "It remembers where you were. After the trip up the arrow turns over, and one more press takes you back.",
      "Start scrolling on your own and it forgets the place, because you have moved on.",
      "Touch the page or the wheel during the trip and it stops at once.",
      "With reduced motion it jumps.",
    ],
  },
  "compare-slider": {
    export: "CompareSlider",
    usage: "\"use client\";\n\nimport { CompareSlider } from \"@/components/interior/compare-slider\";\n\nexport function Edit() {\n  return (\n    <CompareSlider\n      beforeLabel=\"Original\"\n      afterLabel=\"Edited\"\n      before={<img src=\"/original.jpg\" alt=\"\" className=\"block w-full\" />}\n      after={<img src=\"/edited.jpg\" alt=\"The harbour at dusk\" className=\"block w-full\" />}\n    />\n  );\n}\n",
    props: [
      { name: "before", type: "ReactNode", note: "What shows on the left. Give it the same size as after." },
      { name: "after", type: "ReactNode", note: "What shows on the right. It sets the size." },
      { name: "beforeLabel", type: "string", note: "A small label on the left. It fades when the line reaches it." },
      { name: "afterLabel", type: "string", note: "A small label on the right." },
      { name: "value", type: "number", note: "Where the line is, from 0 to 100. Leave it out to let it keep its own." },
      { name: "defaultValue", type: "number", note: "The first position when uncontrolled.", default: "50" },
      { name: "onValueChange", type: "(value: number) => void", note: "Called as the line moves." },
      { name: "label", type: "string", note: "The accessible name.", default: "\"Compare\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The line is a string held where your finger is. The ends follow late, so it bends when you pull and straightens softly when you stop.",
      "The picture is cut along the bent line, not along a straight one behind it.",
      "The grip slides up and down with your finger, so it is always where you are holding.",
      "Press anywhere to bring the line there. Arrow keys move it by five, Shift by twenty, and Escape during a drag puts it back.",
    ],
  },
  "spoiler": {
    export: "Spoiler",
    usage: "\"use client\";\n\nimport { Spoiler } from \"@/components/interior/spoiler\";\n\nexport function Score() {\n  return (\n    <p>\n      The final ended <Spoiler>3 to 2, in extra time</Spoiler>\n    </p>\n  );\n}\n",
    props: [
      { name: "children", type: "ReactNode", note: "What is covered." },
      { name: "open", type: "boolean", note: "The state. Leave it out to let it keep its own." },
      { name: "defaultOpen", type: "boolean", note: "The first state when uncontrolled.", default: "false" },
      { name: "onOpenChange", type: "(open: boolean) => void", note: "Called with the next state." },
      { name: "label", type: "string", note: "What a screen reader hears while it is covered.", default: "\"Hidden, press to show\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "It opens from the point you touched and closes back to the point you touch next.",
      "Holding it shows a small peek. Slide off and it stays covered.",
      "The covered text keeps its place, so the line around it never moves.",
      "A screen reader does not read the covered text until it is opened.",
    ],
  },
  bell: {
    export: "Bell",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { Bell } from \"@/components/interior/bell\";\n\nexport function Inbox() {\n  const [unread, setUnread] = useState(2);\n  return <Bell count={unread} onClick={() => setUnread(0)} />;\n}\n",
    props: [
      { name: "count", type: "number", note: "How many are new. The bell rings when it goes up and hushes when it goes down." },
      { name: "max", type: "number", note: "Above this the badge shows a plus.", default: "9" },
      { name: "label", type: "string", note: "The accessible name. The count is added to it.", default: "\"Notifications\"" },
      { name: "onClick", type: "(event) => void", note: "Any other button prop works too." },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The clapper hangs loose and follows the bell a moment late, which is what makes it read as a bell and not as a shaking icon.",
      "If another one lands while it is still swinging, the push is added to the swing instead of starting it over.",
      "The badge cuts its own gap out of the bell, so it sits cleanly on any background.",
      "It rings once per arrival. Nothing loops while you are trying to read.",
    ],
  },
  checkbox: {
    export: "Checkbox",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { Checkbox } from \"@/components/interior/checkbox\";\n\nexport function Terms() {\n  const [agreed, setAgreed] = useState(false);\n  return (\n    <Checkbox checked={agreed} onCheckedChange={setAgreed}>\n      I have read the terms\n    </Checkbox>\n  );\n}\n",
    props: [
      { name: "checked", type: "boolean | \"mixed\"", note: "The state. Leave it out to let the checkbox keep its own." },
      { name: "defaultChecked", type: "boolean", note: "The first state when uncontrolled.", default: "false" },
      { name: "onCheckedChange", type: "(checked: boolean) => void", note: "Called with the next state. Mixed always becomes true." },
      { name: "delay", type: "number", note: "Milliseconds to wait before drawing, for a list ticked all at once.", default: "0" },
      { name: "disabled", type: "boolean", note: "Blocks input and dims the row.", default: "false" },
      { name: "label", type: "string", note: "The accessible name when there are no children." },
      { name: "name, value", type: "string", note: "Passed to the real input, so it submits with a form." },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The box and the tick read one value, so they can never drift apart, and a second press turns the whole thing around from where it is.",
      "Pressing already starts the change: the box sinks and the edge begins to close. Sliding off before letting go takes it back.",
      "Unticking is the same stroke played backwards, not a fade.",
      "Mixed bends the tick into a dash instead of swapping one icon for another.",
      "Underneath is a real checkbox input: Space, forms, labels and screen readers work without extra code.",
    ],
  },
  "radio-group": {
    export: "RadioGroup",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { RadioGroup } from \"@/components/interior/radio-group\";\n\nconst SPEEDS = [\n  { value: \"standard\", label: \"Standard\", note: \"3 to 5 days\", end: \"Free\" },\n  { value: \"express\", label: \"Express\", note: \"Tomorrow\", end: \"$9\" },\n];\n\nexport function Delivery() {\n  const [speed, setSpeed] = useState(\"standard\");\n  return <RadioGroup label=\"Delivery\" options={SPEEDS} value={speed} onValueChange={setSpeed} />;\n}\n",
    props: [
      { name: "options", type: "RadioOption[]", note: "Each one has a value and a label, and may have a note, an end slot and disabled." },
      { name: "label", type: "string", note: "The accessible name of the group." },
      { name: "value", type: "string", note: "The picked value. Leave it out to let the group keep its own." },
      { name: "defaultValue", type: "string", note: "The first pick when uncontrolled.", default: "\"\"" },
      { name: "onValueChange", type: "(value: string) => void", note: "Called when the pick changes." },
      { name: "name", type: "string", note: "The form field name. Made up when left out." },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The empty surface shrinks until it is the dot. There is no second element popping in.",
      "The old pick opens where it is while the new one closes where it is. Nothing travels between rows.",
      "Pressing already starts the change, and sliding off takes it back.",
      "Underneath are real radio inputs, so arrow keys, forms and screen readers work without extra code.",
    ],
  },
  "star-rating": {
    export: "StarRating",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { StarRating } from \"@/components/interior/star-rating\";\n\nexport function Review() {\n  const [stars, setStars] = useState(0);\n  return <StarRating label=\"Your rating\" value={stars} onValueChange={setStars} />;\n}\n",
    props: [
      { name: "value", type: "number", note: "The rating. Leave it out to let the stars keep their own." },
      { name: "defaultValue", type: "number", note: "The first rating when uncontrolled.", default: "0" },
      { name: "onValueChange", type: "(value: number) => void", note: "Called on a click or a key, never on hover." },
      { name: "max", type: "number", note: "How many stars.", default: "5" },
      { name: "half", type: "boolean", note: "The left half of a star counts as a half.", default: "true" },
      { name: "size", type: "number", note: "Star size in pixels.", default: "28" },
      { name: "gap", type: "number", note: "Space between stars in pixels.", default: "6" },
      { name: "readOnly", type: "boolean", note: "Shows a rating without taking input.", default: "false" },
      { name: "label", type: "string", note: "The accessible name.", default: "\"Rating\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "One value fills the whole row, so the colour runs from star to star instead of five stars switching on.",
      "The star you press sinks, and the stars before it feel less of it the farther they are.",
      "Hover only previews. Leaving puts your rating back.",
      "Arrows move by half a star, and the number keys jump straight to a rating.",
    ],
  },
  "range-slider": {
    export: "RangeSlider",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { RangeSlider } from \"@/components/interior/range-slider\";\n\nexport function Price() {\n  const [range, setRange] = useState<readonly [number, number]>([90, 210]);\n  return (\n    <RangeSlider\n      label=\"Price per night\"\n      min={40}\n      max={300}\n      step={5}\n      format={(value) => `$${value}`}\n      value={range}\n      onValueChange={setRange}\n    />\n  );\n}\n",
    props: [
      { name: "label", type: "string", note: "The visible and accessible name." },
      { name: "value", type: "readonly [number, number]", note: "The two ends. Leave it out to let the slider keep its own." },
      { name: "defaultValue", type: "readonly [number, number]", note: "The first range when uncontrolled.", default: "[min, max]" },
      { name: "onValueChange", type: "(value: RangeValue) => void", note: "Called on every step." },
      { name: "min", type: "number", note: "The lowest value.", default: "0" },
      { name: "max", type: "number", note: "The highest value.", default: "100" },
      { name: "step", type: "number", note: "The distance between values.", default: "1" },
      { name: "gap", type: "number", note: "The smallest distance the two ends keep.", default: "0" },
      { name: "format", type: "(value: number) => string", note: "Turns a value into text.", default: "String" },
      { name: "disabled", type: "boolean", note: "Blocks input and dims the slider.", default: "false" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "Push one end into the other and it moves along, squeezed a little by the contact.",
      "Each end has its own lane, so equal values sit side by side and one never hides the other.",
      "Grab an end anywhere and it does not jump to the pointer.",
      "Escape during a drag puts both ends back. Shift with an arrow moves ten steps.",
    ],
  },
  "wheel-picker": {
    export: "WheelPicker",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { WheelPicker } from \"@/components/interior/wheel-picker\";\n\nconst HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));\n\nexport function Alarm() {\n  const [hour, setHour] = useState(\"7\");\n  return <WheelPicker label=\"Hour\" loop options={HOURS} value={hour} onValueChange={setHour} />;\n}\n",
    props: [
      { name: "options", type: "string[]", note: "The values on the wheel, in order." },
      { name: "label", type: "string", note: "The accessible name." },
      { name: "value", type: "string", note: "The value in the middle. Leave it out to let the wheel keep its own." },
      { name: "defaultValue", type: "string", note: "The first value when uncontrolled." },
      { name: "onValueChange", type: "(value: string) => void", note: "Called once the wheel comes to rest on a new value." },
      { name: "loop", type: "boolean", note: "The last value is followed by the first.", default: "false" },
      { name: "haptic", type: "boolean", note: "A short tick on phones that support it.", default: "true" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "Where the wheel will stop is decided when you let go, so it slows down onto a value instead of stopping and then correcting itself.",
      "Touch a spinning wheel and it stops under your finger.",
      "The rows follow a real cylinder, so they get flatter toward the edges.",
      "Drag it, scroll it, click a row or use the arrow keys.",
    ],
  },
  "spring-switch": {
    export: "SpringSwitch",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { SpringSwitch } from \"@/components/interior/spring-switch\";\n\nexport function DeployPreviews() {\n  const [on, setOn] = useState(true);\n  return <SpringSwitch label=\"Deploy previews\" checked={on} onCheckedChange={setOn} />;\n}\n",
    props: [
      { name: "checked", type: "boolean", note: "Whether the switch is on. Controlled." },
      { name: "onCheckedChange", type: "(checked: boolean) => void", note: "Called with the next state on a click, a key press, or a drag that ends on the other side." },
      { name: "disabled", type: "boolean", note: "Blocks input and dims the switch.", default: "false" },
      { name: "label", type: "string", note: "The accessible name." },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The thumb can be dragged. On release it goes to the nearer side, unless it was flicked, in which case the direction of the flick wins.",
      "The spring that settles the thumb starts with the velocity the finger left it with, so a throw keeps moving and a careful drag eases in.",
      "Past either end the thumb rubber-bands and stretches slightly instead of stopping dead.",
      "The fill follows the thumb's position, so a half-dragged switch looks half on.",
      "A drag that ends where it started does not also fire the click, and the left and right arrow keys set the state directly.",
    ],
  },
  "reaction-bar": {
    export: "ReactionBar",
    usage: "import { ReactionBar, type Reaction } from \"@/components/interior/reaction-bar\";\n\nconst reactions: Reaction[] = [\n  { id: \"love\", emoji: \"❤️\", label: \"Love\", count: 48, tone: \"pink\" },\n  { id: \"fire\", emoji: \"🔥\", label: \"Fire\", count: 47, tone: \"orange\" },\n  { id: \"clap\", emoji: \"👏\", label: \"Applause\", count: 31, tone: \"amber\" },\n];\n\nexport function ReleaseReactions({ onReact }: { onReact: (id: string | null) => void }) {\n  return <ReactionBar reactions={reactions} onValueChange={onReact} />;\n}\n",
    props: [
      { name: "reactions", type: "Reaction[]", note: "id, emoji, label, count, and an optional tone for the selected state." },
      { name: "value", type: "string | null", note: "The selected reaction. Controlled." },
      { name: "defaultValue", type: "string | null", note: "The initial selection when uncontrolled.", default: "null" },
      { name: "onValueChange", type: "(id: string | null) => void", note: "Called with the new selection, or null when it is cleared." },
      { name: "sort", type: "boolean", note: "Keeps the row ordered by count.", default: "true" },
      { name: "label", type: "string", note: "Names the group.", default: "\"Reactions\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "Your reaction is added to the count you were given, so the server total stays the source of truth and the bar never double counts.",
      "When a vote changes the order the chips travel to their new places; ties keep their original order so nothing swaps for no reason.",
      "The count rolls up when you add and down when you take back, and the emoji lands with a small overshoot.",
      "A selected chip takes a pale tint of its own tone; the rest stay neutral keys.",
      "Each chip is a toggle button with its label and count as the accessible name.",
    ],
  },
  "number-stepper": {
    export: "NumberStepper",
    usage: "\"use client\";\n\nimport { useState } from \"react\";\nimport { NumberStepper } from \"@/components/interior/number-stepper\";\n\nexport function Seats() {\n  const [seats, setSeats] = useState(4);\n  return <NumberStepper label=\"Seats\" value={seats} onValueChange={setSeats} min={1} max={12} />;\n}\n",
    props: [
      { name: "value", type: "number", note: "The current value. Controlled." },
      { name: "onValueChange", type: "(value: number) => void", note: "Called with each new value." },
      { name: "min", type: "number", note: "Lower limit." },
      { name: "max", type: "number", note: "Upper limit." },
      { name: "step", type: "number", note: "Amount added or removed per step.", default: "1" },
      { name: "disabled", type: "boolean", note: "Blocks input and dims the control.", default: "false" },
      { name: "label", type: "string", note: "The accessible name." },
      { name: "format", type: "(value: number) => string", note: "Formats the displayed value.", default: "toLocaleString(\"en-US\")" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "Holding a key steps once, waits, then repeats and speeds up; letting go, leaving the key, losing the pointer, or the window losing focus all stop it.",
      "At a limit the value is knocked sideways and springs back, and turns amber for a moment, so the wall is felt rather than silently ignored.",
      "The number rolls up for an increase and down for a decrease, and the field reserves the width of its widest value so nothing shifts.",
      "The value is one spinbutton for the keyboard: arrows step, Home and End go to the limits. The two keys are for the pointer and stay out of the tab order.",
      "Every timer is cleared on unmount.",
    ],
  },
  "heat-cells": {
    export: "HeatCells",
    usage: "import { HeatCells } from \"@/components/interior/heat-cells\";\n\nexport function Activity({ days }: { days: { label: string; value: number }[] }) {\n  return <HeatCells data={days} label=\"Commits, last 17 weeks\" unit=\"commits\" tone=\"green\" />;\n}\n",
    props: [
      { name: "data", type: "{ label: string; value: number }[]", note: "One cell per day, oldest first. Seven cells make a column." },
      { name: "levels", type: "number", note: "How many steps of the tone are used.", default: "4" },
      { name: "label", type: "string", note: "Names the grid and labels the total." },
      { name: "unit", type: "string", note: "Printed after the figure." },
      { name: "tone", type: "\"green\" | \"blue\" | \"violet\" | \"orange\" | \"pink\"", note: "The colour of the cells.", default: "\"green\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "Levels are steps of one tone measured against the busiest day, and a day with nothing stays neutral, so the scale never invents activity.",
      "The readout above the grid is the legend: the total at rest, the day under the pointer otherwise.",
      "The weeks fill from left to right when the grid comes into view, and the total counts up with them.",
      "Point at a day and the cells around it come forward while the rest step back. It follows the pointer between cells, so it glides instead of jumping.",
      "The grid takes focus as one stop and the arrow keys walk it a day or a week at a time; each cell announces its date and count.",
      "A scale from less to more sits under the grid so the colours can be read without hovering.",
    ],
  },
  "status-tag": {
    export: "StatusTag",
    usage: "import { StatusTag, type TagState } from \"@/components/interior/status-tag\";\n\ntype Step = \"queued\" | \"building\" | \"live\" | \"failed\";\n\nconst states: Record<Step, TagState> = {\n  queued: { label: \"Queued\", tone: \"neutral\", kind: \"idle\" },\n  building: { label: \"Building\", tone: \"blue\", kind: \"busy\" },\n  live: { label: \"Live\", tone: \"green\", kind: \"done\" },\n  failed: { label: \"Failed\", tone: \"red\", kind: \"failed\" },\n};\n\nexport function DeployStatus({ step }: { step: Step }) {\n  return <StatusTag state={step} states={states} />;\n}\n",
    props: [
      { name: "state", type: "keyof states", note: "Which state is showing." },
      { name: "states", type: "Record<string, TagState>", note: "Every state the tag can be in: its label, tone, and kind (idle, busy, done or failed)." },
      { name: "announceAfter", type: "number", note: "Quiet period before the new label is announced.", default: "400" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "The tag reserves the width of its longest label up front, so Queued becoming Building never moves what sits next to it.",
      "The label swaps in place with a short blur and the tint moves from one tone to the next; the tag itself never remounts.",
      "The mark in front changes with the kind: a turning arc while busy, a check that draws itself when done, a cross when failed. There is no pulsing dot.",
      "A fast run of states is announced once it settles rather than read out step by step.",
      "With reduced motion the label cross-fades, the marks appear drawn, and the arc does not turn.",
    ],
  },
  "shortcut-keys": {
    export: "ShortcutKeys",
    usage: "import { ShortcutKeys } from \"@/components/interior/shortcut-keys\";\n\nexport function SaveHint({ onSave }: { onSave: () => void }) {\n  return <ShortcutKeys keys={[\"meta\", \"s\"]} label=\"Save draft\" doneLabel=\"Saved\" onTrigger={onSave} />;\n}\n",
    props: [
      { name: "keys", type: "string[]", note: "The keys of the chord, as KeyboardEvent.key names: meta, control, shift, alt, enter, or a letter." },
      { name: "onTrigger", type: "() => void", note: "Called once each time the whole chord is down." },
      { name: "hold", type: "number", note: "Milliseconds the matched state stays lit.", default: "900" },
      { name: "preventDefault", type: "boolean", note: "Stops the browser's own handling of the chord.", default: "true" },
      { name: "disabled", type: "boolean", note: "Stops listening.", default: "false" },
      { name: "label", type: "string", note: "What the shortcut does." },
      { name: "doneLabel", type: "string", note: "Swapped in for the label while the chord is matched.", default: "\"Done\"" },
      { name: "className", type: "string", note: "Appended to the root.", default: "\"\"" },
    ],
    notes: [
      "Each keycap goes down when its key is physically held and comes back when it is released, so the hint doubles as proof the key was heard.",
      "When the whole chord is down the caps turn blue and the label changes tense in place; the width is reserved for both labels so nothing moves.",
      "The chord fires once per press. Holding the keys does not repeat it; one of them has to come up first.",
      "macOS does not send keyup for other keys while Command is held, so releasing Command releases everything. Losing window focus does the same.",
      "The caps are one kbd element with the chord spelled out for assistive tech, and the result is announced from a polite live region.",
    ],
  },
  "long-press": {
    export: "LongPressButton",
    usage: `import { LongPressButton, useLongPress } from "@/components/interior/long-press";

export function ArchiveRow({ onArchive }: { onArchive: () => void }) {
  return <LongPressButton onLongPress={onArchive}>Hold to archive</LongPressButton>;
}

export function Tile({ onOpen }: { onOpen: () => void }) {
  const { bind, step, steps, holding } = useLongPress({
    onLongPress: onOpen,
    duration: 700,
  });

  return (
    <div {...bind} tabIndex={0} role="button" data-holding={holding}>
      Press and hold
      <span>{step} / {steps}</span>
    </div>
  );
}`,
    props: [
      {
        name: "onLongPress",
        type: "() => void",
        note: "Fires once, when the press survives the full duration",
      },
      {
        name: "duration",
        type: "number",
        default: "550",
        note: "Milliseconds the press has to survive",
      },
      {
        name: "steps",
        type: "number",
        default: "12",
        note: "Cells drawn, and the render budget for the whole gesture",
      },
      {
        name: "moveTolerance",
        type: "number",
        default: "8",
        note: "Pixels of drift allowed before it is treated as a scroll (hook only)",
      },
      {
        name: "haptic",
        type: "boolean",
        default: "true",
        note: "Buzz on commit where the platform supports it (hook only)",
      },
      {
        name: "onCancel",
        type: "() => void",
        note: "Fires when a press is abandoned, never after it commits (hook only)",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        note: "Refuses to start",
      },
      { name: "className", type: "string", note: "Applied to the button" },
    ],
    notes: [
      "Drifting more than eight pixels cancels the press. On a phone this is the difference between holding a row and scrolling past it, and it is the reason most long-press implementations feel broken on touch.",
      "The click that follows a completed press is swallowed. Otherwise the element runs its normal tap action immediately after the hold already ran.",
      "Progress is reported in discrete steps, not as a float, so a 550ms press costs twelve renders instead of thirty-three.",
      "Losing the window, hiding the tab, a pointercancel from the browser taking over the gesture, or Escape all end the press. A hold that survives you switching apps is not a hold.",
      "Space and Enter hold too, so the gesture is reachable without a pointer, and the duration is announced through a described-by hint.",
      "The native touch callout and context menu are suppressed on the target, because on touch platforms they are the default answer to a long press.",
    ],
  },
  "task-steps": {
    export: "TaskSteps",
    usage: `"use client";

import { useState } from "react";
import { TaskSteps } from "@/components/interior/task-steps";

const STEPS = [
  { id: "queue", label: "Queued" },
  { id: "build", label: "Building" },
  { id: "test", label: "Running checks" },
  { id: "deploy", label: "Deploying" },
];

export function DeployCard({ runId }: { runId: string }) {
  const [current, setCurrent] = useState(0);
  const [failed, setFailed] = useState(false);

  useDeployEvents(runId, {
    onStage: (index) => setCurrent(index),
    onError: () => setFailed(true),
  });

  return (
    <div className="rounded-[14px] border border-neutral-200 bg-white p-4 dark:border-white/[0.16] dark:bg-[#1C1C1C]">
      <h3 className="mb-3 text-[13px] font-medium">Deploy {runId}</h3>
      <TaskSteps steps={STEPS} current={current} failed={failed} label="Deploy progress" />
    </div>
  );
}`,
    props: [
      {
        name: "steps",
        type: "TaskStep[]",
        note: "The plan, in order. Each step is { id, label, meta? }; meta is a right-aligned mono aside — a duration, a count — revealed when its step completes.",
      },
      {
        name: "current",
        type: "number",
        note: "Index of the step running now. Everything before it is done; at steps.length the run is complete.",
      },
      {
        name: "failed",
        type: "boolean",
        default: "false",
        note: "The run stopped at `current`. The active row becomes the failure, and nothing after it pretends to have run.",
      },
      {
        name: "label",
        type: "string",
        default: '"Task progress"',
        note: "Accessible name for the list.",
      },
      {
        name: "className",
        type: "string",
        default: '""',
        note: "Appended last to the root, so width and spacing are the caller's.",
      },
    ],
    notes: [
      "The whole plan is mounted from the first paint with pending steps dimmed, so the run moves through existing rows — a step completing changes colours and marks, never geometry, and the panel never grows a pixel.",
      "The active label shimmers at one constant speed — the spinner's licence extended to type: an honest signal of an unknown wait, not decoration. Under reduced motion it is simply the medium-weight label.",
      "A completed step's check lands on an underdamped pop in a cell that was reserved all along, and its duration fades in beside it; a failure lands the same way in the flag colour, and nothing after it pretends to have run.",
      "State is two values — current and failed — so the component can be driven by anything that counts: a websocket, polling, or server-sent events, with no internal timer to fight.",
      "Screen readers get one settled sentence per stage — 'Building, step 2 of 4' — after a half-second hold, so a run that hops through three stages in a second is one announcement, not three.",
      "aria-current='step' rides the active row, and the finish is announced once — complete or failed — from its own polite region.",
    ],
  },
  "poll-results": {
    export: "PollResults",
    usage: `"use client";

import { useState } from "react";
import { PollResults, type PollOption } from "@/components/interior/poll-results";

export function FloorPoll({ initial }: { initial: PollOption[] }) {
  const [options, setOptions] = useState(initial);

  return (
    <PollResults
      label="Floor for the front room?"
      options={options}
      onVote={async (id) => {
        setOptions((prev) =>
          prev.map((o) => (o.id === id ? { ...o, votes: o.votes + 1 } : o)),
        );
        await fetch("/api/polls/floor", {
          method: "POST",
          body: JSON.stringify({ choice: id }),
        });
      }}
    />
  );
}`,
    props: [
      {
        name: "options",
        type: "PollOption[]",
        note: "The choices, each { id, label, votes }. Votes are the truth the reveal draws; update them optimistically in onVote.",
      },
      {
        name: "label",
        type: "string",
        note: "The question. Required — a poll with no name is unreadable, to everyone.",
      },
      {
        name: "value",
        type: "string | null",
        note: "Controlled choice. null means not voted; anything else reveals the results.",
      },
      {
        name: "defaultValue",
        type: "string | null",
        default: "null",
        note: "Uncontrolled starting choice, for a poll the person already answered.",
      },
      {
        name: "onVote",
        type: "(id: string) => void",
        note: "Fires once, on the first choice. Later clicks are refused — one person, one vote.",
      },
      {
        name: "className",
        type: "string",
        default: '""',
        note: "Appended last to the root, so width and spacing are the caller's.",
      },
    ],
    notes: [
      "The reveal is a race run on physics: every bar leaves the line at the same instant on the same spring, so a longer share is simply a longer road — the biggest number arrives last and the winner is announced by its own landing, not by a stage-managed delay.",
      "Each percentage is its bar's own motion value written straight to the DOM, so the numbers count up in lockstep with the fills while React renders once per vote, not once per frame.",
      "Your answer runs in the accent and the rest of the field runs in ink — the one bar that is a response to you is the one drawn in the colour reserved for that.",
      "The fill is a clipPath sweep over a fully-rounded bar, so the corners never stretch, and the winner's check pops only after the winning bar has landed.",
      "The material tells the story: before the vote every option is a pressable key — cap material, top light, bottom lip, a pixel of travel under the finger — and the vote turns the key into the slot it was hiding, a recessed well the result sweeps inside. Depth is the state change; colour only signs it.",
      "Nothing moves but the fills: the percent column and the tally line reserve their space before the first vote exists, and a revealed row refuses further clicks with aria-disabled instead of leaving the accessibility tree.",
      "Screen readers get the outcome once, as a sentence — who leads, with what share, out of how many votes — after the race has settled; under prefers-reduced-motion the bars are simply at their numbers.",
    ],
  },
  pagination: {
    export: "Pagination",
    usage: `"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/components/interior/pagination";

export function ResultsPager({ total, perPage }: { total: number; perPage: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const page = Math.max(1, Number(params.get("page") ?? 1));

  return (
    <Pagination
      count={Math.ceil(total / perPage)}
      page={page}
      label="Search results"
      onPageChange={(next) => {
        const query = new URLSearchParams(params);
        query.set("page", String(next));
        router.push(\`?\${query.toString()}\`, { scroll: false });
      }}
    />
  );
}`,
    props: [
      {
        name: "count",
        type: "number",
        note: "Total number of pages. The slot geometry is derived from its digit count, so the row is sized for its widest page from the first paint.",
      },
      {
        name: "page",
        type: "number",
        note: "Controlled current page. Supplying it makes the parent the source of truth.",
      },
      {
        name: "defaultPage",
        type: "number",
        default: "1",
        note: "Uncontrolled starting page, clamped into range.",
      },
      {
        name: "siblings",
        type: "number",
        default: "1",
        note: "Pages shown on each side of the current page once the window is sliding.",
      },
      {
        name: "boundaries",
        type: "number",
        default: "1",
        note: "Pages pinned at each end of the row no matter where the window is.",
      },
      {
        name: "onPageChange",
        type: "(page: number) => void",
        note: "Fires with the next page on every move, controlled or not.",
      },
      {
        name: "label",
        type: "string",
        default: '"Pagination"',
        note: "Accessible name for the nav landmark.",
      },
      {
        name: "className",
        type: "string",
        default: '""',
        note: "Appended last to the nav element, so a caller's spacing wins.",
      },
    ],
    notes: [
      "The slot count is identical at every page — the near-start, middle and near-end windows all resolve to the same number of cells, so moving from page 4 to page 5 can never change the row's width or shift the arrows under the cursor.",
      "The active marker is one always-mounted thumb translated between slots, the dropdown's answer rather than a shared-layout animation: it cannot fly in from a stale position, and slots need no measurement because their width is arithmetic.",
      "When the window slides, only the cells whose number changed remount, and the new number rolls in from the direction the window travelled; unchanged cells do not flicker.",
      "The arrows at their limits stay in the accessibility tree with aria-disabled and refuse the click in the handler, keeping our colours instead of the UA's disabled grey.",
      "Page changes are announced once through a status region after the page has held for half a second, so paging through quickly is one sentence, not a stutter of interruptions.",
      "Under prefers-reduced-motion the thumb and the numbers arrive instantly; nothing is hidden, only the travel is dropped.",
    ],
  },
  "tree-view": {
    export: "TreeView",
    usage: `"use client";

import { useState } from "react";
import { TreeView, type TreeNode } from "@/components/interior/tree-view";

const FILES: TreeNode[] = [
  {
    id: "src",
    label: "src",
    children: [
      { id: "index", label: "index.ts", meta: "2 kB" },
      { id: "config", label: "config.ts", meta: "1 kB" },
    ],
  },
  { id: "readme", label: "README.md", meta: "4 kB" },
];

export function FilePicker({ onOpen }: { onOpen: (id: string) => void }) {
  const [selected, setSelected] = useState<string | null>("readme");

  return (
    <TreeView
      nodes={FILES}
      label="Repository files"
      defaultExpanded={["src"]}
      selected={selected}
      onSelectedChange={(id) => {
        setSelected(id);
        onOpen(id);
      }}
      className="max-w-[280px]"
    />
  );
}`,
    props: [
      {
        name: "nodes",
        type: "TreeNode[]",
        note: "The tree, root list first. Each node is { id, label, meta?, children? }; id must be stable because it keys expansion, selection and the roving focus.",
      },
      {
        name: "label",
        type: "string",
        note: "Accessible name for the tree.",
      },
      {
        name: "expanded",
        type: "string[]",
        note: "Controlled set of open branch ids.",
      },
      {
        name: "defaultExpanded",
        type: "string[]",
        default: "[]",
        note: "Uncontrolled starting open set.",
      },
      {
        name: "onExpandedChange",
        type: "(expanded: string[]) => void",
        note: "Fires with the next open set on every toggle.",
      },
      {
        name: "selected",
        type: "string | null",
        note: "Controlled selected id.",
      },
      {
        name: "defaultSelected",
        type: "string | null",
        default: "null",
        note: "Uncontrolled starting selection.",
      },
      {
        name: "onSelectedChange",
        type: "(selected: string) => void",
        note: "Fires when a row is chosen by click, Enter or Space.",
      },
      {
        name: "className",
        type: "string",
        default: '""',
        note: "Appended last to the card, so a caller's width and surface win.",
      },
    ],
    notes: [
      "The keyboard model is the full APG tree pattern, not a subset: arrows walk and fold, Home and End jump, Enter and Space choose, and typing a letter moves to the next visible name that starts with it.",
      "One tab stop for the whole tree. If the focused row is folded away by an ancestor, the stop falls back to the selection or the first row without stealing the browser's focus from wherever it actually is.",
      "A closed branch is not rendered and hidden — it is not rendered at all, so assistive technology is never handed rows the eye cannot reach.",
      "Disclosure runs height and opacity on separate clocks with opacity finishing first, so rows are fully formed before the reflow that reveals them has finished.",
      "aria-level, aria-setsize and aria-posinset are written from the data on every row, so a screen reader hears 'level 2, item 3 of 5' rather than a flat list.",
      "Every row reserves the caret's slot whether or not it has one, so labels in one list share one left edge instead of ragging on folder boundaries.",
      "Under prefers-reduced-motion branches open and close in place; the information arrives, the travel is skipped.",
    ],
  },
};

export const meta: Record<string, ComponentMeta> = {
  ...generated,
  ...handAuthored,
};
