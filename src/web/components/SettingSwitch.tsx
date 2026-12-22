import { Label, Switch } from "@heroui/react";

/** A small on/off view setting, in the secondary colour. */
export function SettingSwitch(props: {
  label: string;
  hint?: string;
  isSelected: boolean;
  onChange: (selected: boolean) => void;
  /** Fills the width, with the label and the switch at either end. */
  wide?: boolean;
}) {
  const { label, hint, isSelected, onChange, wide = false } = props;
  return (
    <div title={hint} className={wide ? "w-full" : undefined}>
      <Switch size="sm" isSelected={isSelected} onChange={onChange} className={`tone-secondary ${wide ? "w-full" : ""}`}>
        <Switch.Content className={`gap-2 ${wide ? "w-full justify-between" : ""}`}>
          <Label className="text-xs font-normal text-muted">{label}</Label>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch.Content>
      </Switch>
    </div>
  );
}
