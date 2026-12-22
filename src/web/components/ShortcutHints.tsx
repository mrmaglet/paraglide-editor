import { Fragment } from "react";
import { Kbd } from "@heroui/react";

/** Keyboard shortcuts in the footer: each key right next to what it does. */
export function ShortcutHints(props: { hints: [keys: string, label: string][] }) {
  return (
    <span className="flex items-center gap-1 whitespace-nowrap">
      {props.hints.map(([keys, label]) => (
        <Fragment key={keys}>
          <Kbd>
            <Kbd.Content>{keys}</Kbd.Content>
          </Kbd>
          <span className="mr-1.5 last:mr-0">{label}</span>
        </Fragment>
      ))}
    </span>
  );
}
