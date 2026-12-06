import { highlight, type Lang } from "@/lib/highlight";
import { CopySource } from "./copy-source";
import { CodeSurface } from "./code-surface";

export async function CodeBlock({
  code,
  lang = "tsx",
  filename,
}: {
  code: string;
  lang?: Lang;
  filename?: string;
}) {
  const trimmed = code.trimEnd();
  const html = await highlight(trimmed, lang);
  const lines = trimmed.split("\n").length;

  return (
    <div className="mat-panel overflow-hidden rounded-[20px]">
      <div className="flex h-11 items-center justify-between border-b border-hairline pl-4 pr-2">
        <span className="truncate font-mono text-[12px] text-ink-2">{filename ?? lang}</span>
        <CopySource code={trimmed} />
      </div>

      <CodeSurface html={html} lines={lines} />
    </div>
  );
}
