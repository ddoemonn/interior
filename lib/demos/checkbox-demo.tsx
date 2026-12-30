"use client";

import { useState } from "react";
import { Checkbox } from "@/components/interior/checkbox";

const TOPICS = [
  { id: "comments", name: "Comments" },
  { id: "mentions", name: "Mentions" },
  { id: "invites", name: "Invites" },
  { id: "receipts", name: "Receipts" },
] as const;

export function CheckboxDemo() {
  const [picked, setPicked] = useState<readonly string[]>(["comments"]);
  const [sweep, setSweep] = useState(false);
  const all = picked.length === TOPICS.length;

  return (
    <div className="mx-auto w-full max-w-[260px]">
      <Checkbox
        checked={all ? true : picked.length ? "mixed" : false}
        onCheckedChange={(next) => {
          setSweep(true);
          setPicked(next ? TOPICS.map((topic) => topic.id) : []);
        }}
        className="w-full py-[7px] font-medium"
      >
        Email me about
      </Checkbox>
      <ul className="pl-[34px]">
        {TOPICS.map((topic, i) => (
          <li key={topic.id}>
            <Checkbox
              delay={sweep ? i * 35 : 0}
              checked={picked.includes(topic.id)}
              onCheckedChange={(next) => {
                setSweep(false);
                setPicked((prev) => (next ? [...prev, topic.id] : prev.filter((id) => id !== topic.id)));
              }}
              className="w-full py-[7px]"
            >
              {topic.name}
            </Checkbox>
          </li>
        ))}
      </ul>
    </div>
  );
}
