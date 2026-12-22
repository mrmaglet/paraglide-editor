import { useId } from "react";
import type { Declaration } from "../../shared/types.ts";
import { expressionToText, selectorInfo } from "../../shared/message.ts";
import { m } from "../i18n.ts";
import { useStoredFlag } from "../state.ts";
import { codeSnippet, type VariableInfo } from "../variables.ts";
import { CopyButton } from "./CopyButton.tsx";
import { ChevronDown, Eye } from "./icons.tsx";
import { inputClass } from "./FormatEditor.tsx";

/**
 * The preview's controls: a test value for each of the key's variables, which
 * drives the preview under every language (see PreviewLine, which shares its
 * icon): a stepper for counts (so plural forms can be clicked
 * through), a list for select values, a date picker for dates. Then, folded:
 * how the app calls the message, and derived variables in words. Two sections
 * of a `settings-group`; nothing for a key without variables.
 */
export function VariablesPanel(props: {
  entryKey: string;
  variables: VariableInfo[];
  declarations: Declaration[];
  values: Record<string, unknown>;
  onValue: (name: string, value: unknown) => void;
}) {
  const { entryKey, variables, declarations, values, onValue } = props;
  const derived = declarations.filter((d) => d.type === "local-variable");
  const code = codeSnippet(entryKey, values, variables);
  const [codeOpen, setCodeOpen] = useStoredFlag("code-open", false);
  const headingId = useId();
  const codeId = useId();

  if (variables.length === 0) return null;

  return (
    <>
      <section aria-labelledby={headingId}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={headingId} className="inline-flex items-center gap-1 text-sm font-medium">
            <Eye className="size-3.5 text-muted" />
            {m["preview.label"]()}
          </h2>
          <p className="text-xs text-muted">{m["preview.hint"]()}</p>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          {variables.map((v) => (
            <div key={v.name} className="flex w-48 flex-col gap-1">
              <span className="text-[11px] text-muted">
                <span className="var-token">{`{${v.name}}`}</span> {typeLabel(v)}
              </span>
              <TestValue info={v} value={values[v.name]} onValue={(value) => onValue(v.name, value)} />
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby={`${codeId}-heading`}>
        {/* Copy sits beside the toggle, so the code can be copied without unfolding it. */}
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-medium">
            <button
              type="button"
              aria-expanded={codeOpen}
              aria-controls={codeId}
              onClick={() => setCodeOpen(!codeOpen)}
              className="inline-flex items-center gap-1 rounded pr-1 text-left"
            >
              <ChevronDown className={`size-3.5 text-muted transition-transform ${codeOpen ? "" : "-rotate-90"}`} />
              <span id={`${codeId}-heading`}>{derived.length > 0 ? m["vars.code_and_derived"]() : m["vars.code"]()}</span>
            </button>
          </h2>
          <span className="text-xs">
            <CopyButton text={code} />
          </span>
        </div>
        <div id={codeId} hidden={!codeOpen} className="mt-2 space-y-2 text-xs">
          <code className="block font-mono break-words">{code}</code>
          {derived.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-muted" title={m["vars.derived_hint"]()}>
              <span>{m["vars.derived"]()}</span>
              {derived.map((d) => (
                <span key={d.name} title={`local ${d.name} = ${d.type === "local-variable" ? expressionToText(d.value) : ""}`}>
                  <span className="font-mono text-foreground/80">{d.name}</span> = {derivedText(d, declarations)}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function typeLabel(v: VariableInfo): string {
  switch (v.type.kind) {
    case "number":
      return m["vars.type_number"]();
    case "date":
      return m["vars.type_date"]();
    case "choice":
      return m["vars.type_choice"]({ values: v.type.values.join(", ") });
    default:
      return m["vars.type_text"]();
  }
}

function derivedText(d: Declaration, declarations: Declaration[]): string {
  if (d.type !== "local-variable") return "";
  const info = selectorInfo(d.name, declarations);
  const input = info.input ?? "";
  if (info.kind === "plural") return m["vars.derived_plural"]({ input });
  if (info.kind === "ordinal") return m["vars.derived_ordinal"]({ input });
  if (info.kind === "value" && !d.value.annotation) return m["vars.derived_exact"]({ input });
  return m["vars.derived_other"]({ expression: expressionToText(d.value) });
}

function TestValue(props: { info: VariableInfo; value: unknown; onValue: (value: unknown) => void }) {
  const { info, value, onValue } = props;
  const label = m["vars.test"]({ name: info.name });
  switch (info.type.kind) {
    case "number": {
      const n = typeof value === "number" ? value : Number(value) || 0;
      return (
        <span className="flex h-8 items-center overflow-hidden rounded-field border border-field-border bg-field">
          <button type="button" className="h-full bg-default px-3 hover:bg-default-hover" onClick={() => onValue(n - 1)} aria-label={`${label} −1`}>
            −
          </button>
          <input
            type="number"
            step="any"
            value={String(n)}
            onChange={(e) => onValue(e.target.value === "" ? 0 : Number(e.target.value))}
            aria-label={label}
            className="h-full min-w-0 flex-1 bg-transparent text-center text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button type="button" className="h-full bg-default px-3 hover:bg-default-hover" onClick={() => onValue(n + 1)} aria-label={`${label} +1`}>
            +
          </button>
        </span>
      );
    }
    case "choice": {
      const values = info.type.values;
      const current = String(value ?? "");
      return (
        <span className="flex items-center gap-1">
          <select aria-label={label} value={values.includes(current) ? current : "__other"} onChange={(e) => onValue(e.target.value === "__other" ? "" : e.target.value)} className={inputClass}>
            {values.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
            <option value="__other">…</option>
          </select>
          {!values.includes(current) && <input aria-label={label} value={current} onChange={(e) => onValue(e.target.value)} className={inputClass} />}
        </span>
      );
    }
    case "date": {
      const d = new Date(String(value ?? ""));
      const pad = (x: number) => String(x).padStart(2, "0");
      const local = Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
      return <input type="datetime-local" aria-label={label} value={local} onChange={(e) => e.target.value && onValue(new Date(e.target.value).toISOString())} className={inputClass} />;
    }
    default:
      return <input aria-label={label} value={String(value ?? "")} onChange={(e) => onValue(e.target.value)} className={inputClass} />;
  }
}
