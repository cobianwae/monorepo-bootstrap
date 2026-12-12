'use client';

import { Input, Label, SegmentedControl, SegmentedControlItem } from '@ds/ui';
import type { StudioInvalidKind } from './studio-demo-data';

export type StudioDemoKind = 'populated' | 'large' | 'loading' | 'empty' | 'invalid' | 'external';

const DEMO_KINDS: Array<{ id: StudioDemoKind; label: string; hint: string }> = [
  { id: 'populated', label: 'Populated', hint: 'Canvas with controls and minimap' },
  { id: 'large', label: '40 people', hint: '40 people across 4 levels and 4 departments' },
  { id: 'loading', label: 'Loading', hint: 'Skeleton cards with a screen-reader message (aria-busy)' },
  { id: 'empty', label: 'Empty', hint: 'Status message with a "Create root" action' },
  { id: 'invalid', label: 'Invalid', hint: 'Alert with the cause, the first bad id and a copy button' },
  { id: 'external', label: 'External error', hint: 'Alert above the last good diagram' },
];

const INVALID_KINDS: Array<{ id: StudioInvalidKind; label: string }> = [
  { id: 'duplicate', label: 'Duplicate ID' },
  { id: 'missing-parent', label: 'Missing parent' },
  { id: 'cycle', label: 'Cycle' },
];

interface DemoControlProps<T extends string> {
  label: string;
  value: T;
  options: readonly { id: T; label: string }[];
  onValueChange: (value: T) => void;
}

/** Label + segmented single-select; selalu ada satu nilai terpilih. */
function DemoControl<T extends string>({ label, value, options, onValueChange }: DemoControlProps<T>) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <div className="max-w-full overflow-x-auto">
        <SegmentedControl
          type="single"
          value={value}
          onValueChange={(next) => {
            if (next) onValueChange(next as T);
          }}
          aria-label={label}
        >
          {options.map((option) => (
            <SegmentedControlItem key={option.id} value={option.id}>
              {option.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
    </div>
  );
}

interface StudioDemoPanelProps {
  kind: StudioDemoKind;
  onKindChange: (kind: StudioDemoKind) => void;
  invalidKind: StudioInvalidKind;
  onInvalidKindChange: (kind: StudioInvalidKind) => void;
  query: string;
  onQueryChange: (value: string) => void;
  searchDisabled?: boolean;
}

export function StudioDemoPanel({
  kind,
  onKindChange,
  invalidKind,
  onInvalidKindChange,
  query,
  onQueryChange,
  searchDisabled,
}: StudioDemoPanelProps) {
  const hint = DEMO_KINDS.find((option) => option.id === kind)?.hint;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <DemoControl label="State" value={kind} options={DEMO_KINDS} onValueChange={onKindChange} />
        {kind === 'invalid' ? (
          <DemoControl
            label="Invalid data"
            value={invalidKind}
            options={INVALID_KINDS}
            onValueChange={onInvalidKindChange}
          />
        ) : null}
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Label htmlFor="org-studio-search" className="text-sm font-medium text-muted-foreground">
            Search
          </Label>
          <Input
            id="org-studio-search"
            type="search"
            value={query}
            placeholder="Name, title or department, e.g. engineer"
            disabled={searchDisabled}
            onChange={(event) => onQueryChange(event.target.value)}
            className="w-64 max-w-full"
          />
        </div>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {hint}
      </p>
    </div>
  );
}
