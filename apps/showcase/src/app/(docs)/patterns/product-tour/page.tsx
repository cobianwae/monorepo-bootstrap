'use client';

import * as React from 'react';
import {
  Button,
  CodeBlock,
  Input,
  Kbd,
  PageHeader,
  Progress,
  SegmentedControl,
  SegmentedControlItem,
  Tour,
  type TourStep,
  type TourStepStatus,
} from '@ds/ui';
import { Compass, MousePointerClick, RotateCcw, Search } from 'lucide-react';
import { SectionHeading } from '../../../../components/section-heading';

const RESEP = `const [open, setOpen] = useState(false);
<Tour steps={STEPS} open={open}
  onFinish={(s) => {
    localStorage.setItem('tour-done',
      JSON.stringify(s));
    setOpen(false);
  }}
  onSkip={(s, at) => {
    localStorage.setItem('tour-skip',
      JSON.stringify({ at, s }));
    setOpen(false);
  }} />`;

type DemoVariant = 'full' | 'missing-third' | 'all-missing' | 'empty' | 'loading';

const VARIANT_OPTIONS = [
  { value: 'full', label: 'Full tour' },
  { value: 'missing-third', label: 'Step 3 missing' },
  { value: 'all-missing', label: 'All missing' },
  { value: 'empty', label: 'Empty' },
  { value: 'loading', label: 'Loading' },
] as const;

/** Lima perhentian tur: target mock dashboard → judul langkah. */
const STEP_GUIDE = [
  { id: 'buat', title: 'Create a project', content: 'Start with the Create Project button in this example action bar.' },
  { id: 'cari', title: 'Find tasks', content: 'Filter the example task list without opening another page.' },
  { id: 'filter', title: 'Filter by status', content: 'Narrow the example cards to active items.' },
  { id: 'metrik', title: 'Review metrics', content: 'Check the example summary numbers before continuing.' },
  { id: 'tabel', title: 'Manage the table', content: 'Work with the example rows. This is the final tour step.' },
] as const;

const BREAK_CASES = [
  {
    input: 'Step 3 missing',
    action: 'Switch Demo state to Step 3 missing, start the tour, and keep going.',
    outcome: 'Step 3 is skipped and announced; the tour continues to step 5.',
  },
  {
    input: 'Esc',
    action: 'Start again, move past step 1, then press Esc.',
    outcome: 'The Skip tour? confirmation appears. Confirming returns focus to Start tour.',
  },
  {
    input: 'Empty',
    action: 'Switch Demo state to Empty.',
    outcome: 'Start tour disables — a tour with no steps cannot open by accident.',
  },
];

const SHORTCUTS = [
  { label: 'Cycle popover controls', keys: ['Tab'] },
  { label: 'Activate focused button', keys: ['Enter'] },
  { label: 'Skip or close the tour', keys: ['Esc'] },
];

const ARIA_NOTES = [
  { term: 'Progress text', meaning: 'Each step is announced as “Step n of 5” as the spotlight moves.' },
  { term: 'Focus return', meaning: 'Finish or skip returns focus to the Start tour trigger.' },
  { term: 'role="alert"', meaning: 'When every target is missing, the failure is announced as text, not colour alone.' },
  { term: 'prefers-reduced-motion', meaning: 'The spotlight and scrolling become instant.' },
];

const CONTRACT = [
  { term: 'steps / target', meaning: 'Each step points at a ref or a CSS selector. Missing targets are skipped, not fatal.' },
  { term: 'open', meaning: 'Controlled. With steps=[] the tour cannot start.' },
  { term: 'onFinish / onSkip', meaning: 'Per-step status comes back to you — persist it yourself; the component stores nothing.' },
];

const METRICS = [
  { label: 'Active', value: '12' },
  { label: 'Done', value: '48' },
  { label: 'Archived', value: '7' },
];

const TASKS = ['Task A — active', 'Task B — done', 'Task C — active'];

interface DemoControlProps {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onValueChange: (value: string) => void;
}

/** Label + segmented single-select; selalu ada satu nilai terpilih. */
function DemoControl({ label, value, options, onValueChange }: DemoControlProps) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <SegmentedControl
        type="single"
        value={value}
        onValueChange={(next) => {
          if (next) onValueChange(next);
        }}
        aria-label={label}
        className="max-w-full overflow-x-auto"
      >
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

export default function ProductTourPatternPage() {
  const mulaiRef = React.useRef<HTMLButtonElement>(null);

  const [open, setOpen] = React.useState(false);
  const [variant, setVariant] = React.useState<DemoVariant>('full');
  const [loadingDemo, setLoadingDemo] = React.useState(false);
  const [indeks, setIndeks] = React.useState(0);
  const [status, setStatus] = React.useState<TourStepStatus[]>([]);
  const [hasil, setHasil] = React.useState<string | null>(null);

  const hilangTiga = variant === 'missing-third';
  const semuaHilang = variant === 'all-missing';
  const kosong = variant === 'empty';

  const steps: TourStep[] = React.useMemo(() => {
    if (kosong) return [];
    return STEP_GUIDE.map((s) => ({
      id: s.id,
      title: s.title,
      content: s.content,
      target: semuaHilang ? `#tak-ada-${s.id}` : `[data-tour-target="${s.id}"]`,
    }));
  }, [kosong, semuaHilang]);

  const mulaiTur = React.useCallback(() => {
    if (steps.length === 0) return;
    if (variant === 'loading') {
      setLoadingDemo(true);
      window.setTimeout(() => {
        setLoadingDemo(false);
        setHasil(null);
        setStatus([]);
        setOpen(true);
      }, 400);
      return;
    }
    setHasil(null);
    setStatus([]);
    setOpen(true);
    requestAnimationFrame(() => mulaiRef.current?.focus({ preventScroll: true }));
  }, [steps.length, variant]);

  const pilihVariant = (next: DemoVariant) => {
    setVariant(next);
    setOpen(false);
    setLoadingDemo(false);
    setIndeks(0);
    setHasil(null);
    setStatus([]);
  };

  const resetDemo = React.useCallback(() => {
    setVariant('full');
    setOpen(false);
    setLoadingDemo(false);
    setIndeks(0);
    setHasil(null);
    setStatus([]);
  }, []);

  return (
    <div className="space-y-10 animate-in fade-in-50 duration-200">
      <PageHeader
        eyebrow="UX Recipe Scenario"
        eyebrowIcon={Compass}
        title="Product Tour"
        description="Start a guided tour of the example dashboard. Move through each spotlight with Next or Back, or close it from the popover."
      />

      <section aria-label="Interactive demo" className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <DemoControl
            label="Demo state"
            value={variant}
            options={VARIANT_OPTIONS}
            onValueChange={(next) => pilihVariant(next as DemoVariant)}
          />
        </div>

        <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-base font-semibold text-foreground">Example dashboard</p>
                <p className="text-sm text-muted-foreground">
                  A small workspace the tour walks through, step by step.
                </p>
              </div>
              <Button
                ref={mulaiRef}
                type="button"
                onClick={mulaiTur}
                disabled={kosong || loadingDemo}
                aria-busy={loadingDemo}
                data-testid="tour-start"
              >
                <MousePointerClick className="h-4 w-4" />
                {loadingDemo ? 'Loading…' : 'Start tour'}
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="sm" data-tour-target="buat">
                Create Project
              </Button>
              <div className="relative" data-tour-target="cari">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  readOnly
                  placeholder="Find tasks..."
                  aria-label="Find tasks"
                  className="h-9 w-48 pl-9"
                />
              </div>
              {!hilangTiga && (
                <Button type="button" size="sm" variant="outline" data-tour-target="filter">
                  Filter by status
                </Button>
              )}
            </div>

            {!semuaHilang ? (
              <>
                <div data-tour-target="metrik" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {METRICS.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-lg border border-border bg-background px-3 py-4 text-center"
                    >
                      <p className="text-xs text-muted-foreground">{m.label}</p>
                      <p className="text-lg font-semibold text-foreground">{m.value}</p>
                    </div>
                  ))}
                </div>
                <div data-tour-target="tabel" className="rounded-lg border border-border bg-background">
                  {TASKS.map((r) => (
                    <div key={r} className="border-b border-border px-3 py-2 text-sm last:border-0">
                      {r}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-4 text-sm">
                All example targets are hidden for the error variant.
              </p>
            )}
          </div>

          <div data-testid="tour-popover">
            <Tour
              steps={steps}
              open={open}
              onStepChange={(i) => setIndeks(i)}
              onFinish={(s) => {
                setStatus(s);
                setHasil('Tour finished — per-step status saved via onFinish.');
                setOpen(false);
                requestAnimationFrame(() => mulaiRef.current?.focus({ preventScroll: true }));
              }}
              onSkip={(s, at) => {
                setStatus(s);
                setHasil(`Tour skipped at step ${at + 1} — per-step status saved via onSkip.`);
                setOpen(false);
                requestAnimationFrame(() => mulaiRef.current?.focus({ preventScroll: true }));
              }}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="space-y-1" data-testid="tour-progress">
            <p className="text-xs tabular-nums text-muted-foreground">
              {steps.length === 0
                ? 'Step 0 of 0'
                : `Step ${Math.min(indeks + 1, steps.length)} of ${steps.length}`}
            </p>
            <Progress
              value={steps.length === 0 ? 0 : (Math.min(indeks + 1, steps.length) / steps.length) * 100}
              className="h-1.5"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            {loadingDemo ? (
              <p role="status" className="text-sm text-muted-foreground">
                Loading steps…
              </p>
            ) : hasil ? (
              <p role="status" data-testid="tour-confirm" className="text-sm text-muted-foreground">
                {hasil}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                No tour results yet — run the tour to see per-step status.
              </p>
            )}
            <Button variant="ghost" size="sm" onClick={resetDemo} className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset demo
            </Button>
          </div>

          {status.length > 0 && (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {status.map((s) => (
                <li key={s.id} className="font-mono">
                  {s.id} #{s.index + 1} — {s.result}
                </li>
              ))}
            </ul>
          )}
          {(status.some((s) => s.result === 'skipped-missing') || (hilangTiga && hasil)) && (
            <p className="rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
              Step 3 skipped: target not found — text, not color alone.
            </p>
          )}
          {semuaHilang && (
            <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 px-3 py-2 text-sm">
              All targets missing — 5 of 5 targets not found.
            </div>
          )}
        </div>
      </section>

      <section id="stops" aria-labelledby="stops-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="stops-heading"
          title="Five stops, in order"
          description="Each stop spotlights one part of the dashboard above. Nothing is marked until the tour runs."
        />
        <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border grid-cols-2 lg:grid-cols-5">
          {STEP_GUIDE.map((step, i) => (
            <li key={step.id} className="flex flex-col bg-card">
              <div className="border-b border-dashed border-border px-4 py-3">
                <code className="font-mono text-sm">Step {i + 1}</code>
              </div>
              <div className="flex flex-1 flex-col gap-1 p-4">
                <p className="font-display text-base font-bold">{step.title}</p>
                <p className="text-sm text-muted-foreground">{step.content}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="edge-cases" aria-labelledby="edge-cases-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading id="edge-cases-heading" title="Try to break it" />
        <ul className="grid gap-6 md:grid-cols-3">
          {BREAK_CASES.map((item) => (
            <li key={item.input} className="space-y-2 border-t-2 border-highlight pt-4">
              <p className="font-mono text-2xl font-bold">{item.input}</p>
              <p className="text-sm">{item.action}</p>
              <p className="text-sm text-muted-foreground">{item.outcome}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="accessibility" aria-labelledby="accessibility-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="accessibility-heading"
          title="Keyboard & screen readers"
          description="Focus order: trigger → popover → dialog → trigger. Close an open tour from its popover or with Esc; there is no separate close control on this page."
        />
        <div className="grid gap-6 lg:grid-cols-5">
          <dl className="self-start rounded-xl border border-border bg-card px-4 lg:col-span-2">
            {SHORTCUTS.map((shortcut) => (
              <div key={shortcut.label} className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0">
                <dt className="text-sm">{shortcut.label}</dt>
                <dd className="flex items-center gap-1">
                  {shortcut.keys.map((key) => (
                    <Kbd key={key}>{key}</Kbd>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <dl className="lg:col-span-3">
            {ARIA_NOTES.map((note) => (
              <div key={note.term} className="grid gap-1 border-b border-border py-3 first:pt-0 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="font-mono text-sm font-medium">{note.term}</dt>
                <dd className="text-sm text-muted-foreground">{note.meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="implementation" aria-labelledby="implementation-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading id="implementation-heading" title="Drop it in" />
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <dl className="space-y-4">
              {CONTRACT.map((item) => (
                <div key={item.term} className="space-y-1 border-l-2 border-highlight pl-4">
                  <dt className="font-mono text-sm font-medium">{item.term}</dt>
                  <dd className="text-sm text-muted-foreground">{item.meaning}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">
              Built on driver.js with five steps. The component stores nothing; persistence is yours.
            </p>
          </div>
          <CodeBlock filename="ProductTourDemo.tsx" language="tsx" code={RESEP} className="min-w-0 self-start lg:col-span-3" />
        </div>
      </section>
    </div>
  );
}
