import type { Snippet } from "../../shared/types.ts";
import { m } from "../i18n.ts";
import { CopyButton } from "./CopyButton.tsx";

/** A language's message as it is written in its file, to read and copy: the last part of the language's card. */
export function JsonSnippet(props: { snippet: Snippet }) {
  const { file, line, text } = props.snippet;
  if (text === undefined) {
    return <p className="border-t border-separator px-4 py-2 text-xs text-muted">{m["record.json_absent"]({ file })}</p>;
  }
  return (
    <div className="border-t border-separator text-xs">
      <div className="flex items-center justify-between gap-2 px-4 pt-2">
        <span className="min-w-0 truncate font-mono text-muted" title={file}>
          {file}:{line}
        </span>
        <CopyButton text={text} />
      </div>
      <pre className="px-4 pt-1 pb-3 font-mono leading-relaxed break-words whitespace-pre-wrap">{text}</pre>
    </div>
  );
}
