"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/interior/segmented-control";
import { CodeSurface } from "./code-surface";
import { CopySource } from "./copy-source";

export type Client = { id: string; name: string; where: string; code: string; html: string; note: string };

export function Connect({ clients }: { clients: Client[] }) {
  const [picked, setPicked] = useState(clients[0]?.id ?? "");
  const current = clients.find((client) => client.id === picked) ?? clients[0];
  if (!current) return null;

  return (
    <div className="mt-4">
      <div className="no-bar -mx-[3px] overflow-x-auto">
        <SegmentedControl label="Your tool" options={clients.map(({ id, name }) => ({ value: id, label: name }))} value={current.id} onValueChange={setPicked} />
      </div>
      <div className="docs-card mt-3 overflow-hidden rounded-[20px]">
        <div className="flex h-11 items-center justify-between pl-4 pr-2">
          <span className="truncate font-mono text-[12px] text-ink-2">{current.where}</span>
          <CopySource key={current.id} code={current.code} />
        </div>
        <CodeSurface html={current.html} lines={current.code.split("\n").length} />
      </div>
      <Stack clients={clients} current={current.id} className="mt-3">
        {(client) => <p className="text-[13.5px] leading-relaxed text-ink-2">{client.note}</p>}
      </Stack>
    </div>
  );
}

function Stack({ clients, current, className, children }: { clients: Client[]; current: string; className: string; children: (client: Client) => React.ReactNode }) {
  return (
    <div className={`grid ${className}`}>
      {clients.map((client) => (
        <div key={client.id} aria-hidden={client.id !== current || undefined} className={`col-start-1 row-start-1 min-w-0 ${client.id === current ? "" : "invisible"}`}>
          {children(client)}
        </div>
      ))}
    </div>
  );
}
