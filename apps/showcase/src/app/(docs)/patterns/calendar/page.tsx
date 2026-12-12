'use client';

import * as React from 'react';
import { CalendarDays, RotateCcw } from 'lucide-react';
import {
  Button,
  CodeBlock,
  EventCalendar,
  Kbd,
  PageHeader,
  SegmentedControl,
  SegmentedControlItem,
  type CalendarEvent,
  type CalendarSlot,
  type CalendarView,
  type EventDropInfo,
} from '@ds/ui';
import { format } from 'date-fns';
import { enUS } from 'date-fns/locale';
import { SectionHeading } from '../../../../components/section-heading';

const DEMO_DATE = new Date(2026, 10, 21);

/** Nilai tetap demo; prop ini didokumentasikan di Drop it in, bukan panel kontrol. */
const DEMO_WORKING_HOURS = { start: '08:00', end: '18:00' } as const;
const DEMO_SLOT_INTERVAL = 30;

const DEMO_EVENTS: CalendarEvent[] = [
  {
    id: 'conf',
    title: 'Design Conference',
    start: new Date(2026, 10, 19, 9),
    end: new Date(2026, 10, 21, 17),
    category: 'primary',
    location: 'Jakarta Convention Center',
  },
  {
    id: 'keynote',
    title: 'Keynote',
    start: new Date(2026, 10, 21, 9),
    end: new Date(2026, 10, 21, 10),
    category: 'success',
    location: 'Hall A',
  },
  {
    id: 'workshop',
    title: 'OKLCH Workshop',
    start: new Date(2026, 10, 21, 10),
    end: new Date(2026, 10, 21, 11),
    category: 'info',
  },
  {
    id: 'ops-sync',
    title: 'Ops Sync',
    start: new Date(2026, 10, 21, 10, 30),
    end: new Date(2026, 10, 21, 11, 30),
    category: 'warning',
    location: 'Room 2',
  },
  {
    id: 'panel',
    title: 'Panel Talk',
    start: new Date(2026, 10, 21, 13),
    end: new Date(2026, 10, 21, 14),
    category: 'warning',
    location: 'Hall B',
  },
  {
    id: 'meetup',
    title: 'Community Meetup',
    start: new Date(2026, 10, 24, 16),
    end: new Date(2026, 10, 24, 17),
    category: 'destructive',
    location: 'Rooftop Lounge',
  },
  {
    id: 'off',
    title: 'Company Offsite',
    start: new Date(2026, 10, 20),
    end: new Date(2026, 10, 20, 17),
    allDay: true,
    category: 'primary',
  },
  {
    id: 'retreat',
    title: 'Team Retreat',
    start: new Date(2026, 10, 22, 0, 0),
    end: new Date(2026, 10, 23, 0, 0),
    category: 'info',
    location: 'Bogor',
  },
];

const RECIPE = `const [view, setView] = useState<CalendarView>('month');
const [date, setDate] = useState(new Date(2026, 10, 21));
const [events, setEvents] = useState(DEMO_EVENTS);

<EventCalendar
  events={events}
  view={view}
  onViewChange={setView}
  currentDate={date}
  onDateChange={setDate}
  locale={enUS}
  weekStartsOn={1}
  workingHours={{ start: '08:00', end: '18:00' }}
  slotIntervalMinutes={30}
  editable
  onSelectSlot={(slot) => openDraft(slot)}
  onSelectEvent={(event) => openDetail(event)}
  onEventDrop={({ id, start, end }) =>
    setEvents((all) => all.map((e) => (e.id === id ? { ...e, start, end } : e)))
  }
  onAction={(action, event) => handleAction(action, event)}
/>`;

const VIEW_SPECIMENS = [
  {
    prop: 'view="month"',
    name: 'Month',
    caption: 'Multi-day events run as one bar per day.',
    visual: (
      <span className="flex w-full flex-col gap-1.5">
        <span className="h-2.5 w-3/4 rounded-sm bg-highlight/70" />
        <span className="ml-4 h-2.5 w-1/2 rounded-sm bg-highlight/40" />
        <span className="h-2.5 w-2/3 rounded-sm bg-highlight/25" />
      </span>
    ),
  },
  {
    prop: 'view="week"',
    name: 'Week',
    caption: 'Overlapping events split into columns.',
    visual: (
      <span className="flex w-full gap-1.5">
        <span className="h-12 flex-1 rounded-sm bg-highlight/70" />
        <span className="mt-3 h-12 flex-1 rounded-sm bg-highlight/40" />
        <span className="mt-1 h-12 flex-1 rounded-sm bg-highlight/25" />
      </span>
    ),
  },
  {
    prop: 'view="day"',
    name: 'Day',
    caption: 'The working day, hour by hour.',
    visual: (
      <span className="flex w-full flex-col gap-1">
        <span className="h-2 w-full rounded-sm bg-muted" />
        <span className="h-2 w-full rounded-sm bg-highlight/60" />
        <span className="h-2 w-full rounded-sm bg-highlight/60" />
        <span className="h-2 w-full rounded-sm bg-muted" />
      </span>
    ),
  },
  {
    prop: 'view="agenda"',
    name: 'Agenda',
    caption: 'Everything in order, as a list.',
    visual: (
      <span className="flex w-full flex-col gap-2">
        {['w-3/4', 'w-1/2', 'w-2/3'].map((width) => (
          <span key={width} className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-highlight" />
            <span className={`h-2 rounded-sm bg-muted-foreground/30 ${width}`} />
          </span>
        ))}
      </span>
    ),
  },
];

const BREAK_CASES = [
  {
    input: 'Loading',
    action: 'Switch State to Loading.',
    outcome: 'A per-view skeleton replaces the grid and navigation pauses.',
  },
  {
    input: 'Load error',
    action: 'Switch State to Error.',
    outcome: 'An alert appears with a Retry button. Retry restores the demo.',
  },
  {
    input: 'Dec 2026',
    action: 'Open Agenda and move one month forward.',
    outcome: 'Nothing is scheduled, so the calendar shows its empty status.',
  },
];

const SHORTCUTS = [
  { label: 'Select a time slot (Week and Day)', keys: ['Enter'] },
  { label: 'Open an event', keys: ['Enter'] },
  { label: 'Close event detail', keys: ['Esc'] },
];

const ARIA_NOTES = [
  { term: 'role="grid"', meaning: 'The calendar grid uses grid and gridcell roles; each day cell is named by its date.' },
  { term: 'Event buttons', meaning: 'Events are buttons named with title, time, and category — never colour alone.' },
  { term: 'aria-live', meaning: 'The period heading announces month and view changes politely.' },
  { term: 'aria-busy', meaning: 'Set on the grid while the loading skeleton is shown.' },
  { term: 'Reduced motion', meaning: 'Transitions honour prefers-reduced-motion.' },
];

const CONTRACT = [
  { term: 'events', meaning: 'CalendarEvent[] supplied by the scenario. The component never fetches on its own.' },
  { term: 'currentDate / view', meaning: 'Controlled period and view; onDateChange and onViewChange report toolbar navigation.' },
  { term: 'onSelectSlot / onSelectEvent', meaning: 'Slot and event selection, with the exact interval or event.' },
  { term: 'editable / onEventDrop / onAction', meaning: 'Drag-and-drop and Edit/Delete in event detail. Off means read-only; detail still opens.' },
  { term: 'loading / error / onRetry', meaning: 'Per-view skeleton and an alert with retry, owned by the consumer.' },
  {
    term: 'workingHours / slotIntervalMinutes / locale / weekStartsOn',
    meaning: 'Schedule shape: this demo fixes 08:00–18:00, 30 minutes, English, weeks starting Monday.',
  },
];

type Mode = 'editable' | 'readonly';
type DemoState = 'ready' | 'loading' | 'error';

const MODE_OPTIONS = [
  { value: 'editable', label: 'Editable' },
  { value: 'readonly', label: 'Read only' },
] as const;

const STATE_OPTIONS = [
  { value: 'ready', label: 'Ready' },
  { value: 'loading', label: 'Loading' },
  { value: 'error', label: 'Error' },
] as const;

interface DemoControlProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onValueChange: (value: T) => void;
}

/** Label + segmented single-select; selalu ada satu nilai terpilih. */
function DemoControl<T extends string>({ label, value, options, onValueChange }: DemoControlProps<T>) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <SegmentedControl
        type="single"
        value={value}
        onValueChange={(next) => {
          if (next) onValueChange(next as T);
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

export default function CalendarPage() {
  const [view, setView] = React.useState<CalendarView>('month');
  const [date, setDate] = React.useState<Date>(DEMO_DATE);
  const [events, setEvents] = React.useState<CalendarEvent[]>(DEMO_EVENTS);
  const [mode, setMode] = React.useState<Mode>('editable');
  const [demoState, setDemoState] = React.useState<DemoState>('ready');
  const [status, setStatus] = React.useState<string | null>(null);

  const handleSelectSlot = (slot: CalendarSlot) => {
    setStatus(`Selected slot ${format(slot.start, 'EEE d MMM HH:mm')}–${format(slot.end, 'HH:mm')}`);
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setStatus(`Selected ${event.title}`);
  };

  const handleRetry = () => {
    setDemoState('ready');
    setEvents(DEMO_EVENTS);
  };

  const handleEventDrop = ({ id, start, end }: EventDropInfo) => {
    const dropped = events.find((event) => event.id === id);
    setEvents((previous) => previous.map((event) => (event.id === id ? { ...event, start, end } : event)));
    setStatus(
      `Moved ${dropped?.title ?? id} to ${format(start, 'EEE d MMM HH:mm')}–${format(end, 'HH:mm')}`,
    );
  };

  const handleAction = (action: 'edit' | 'delete', event: CalendarEvent) => {
    if (action === 'delete') {
      setEvents((previous) => previous.filter((item) => item.id !== event.id));
      setStatus(`Deleted ${event.title}`);
    } else {
      setStatus(`Edit requested for ${event.title}`);
    }
  };

  const resetDemo = () => {
    setView('month');
    setDate(DEMO_DATE);
    setEvents(DEMO_EVENTS);
    setMode('editable');
    setDemoState('ready');
    setStatus(null);
  };

  return (
    <div className="animate-in fade-in-50 space-y-10 duration-200">
      <PageHeader
        eyebrow="UX Recipe Scenario"
        eyebrowIcon={CalendarDays}
        title="Calendar & Event Scheduling"
        description="See a schedule in month, week, day, or agenda view. Open an event for detail, and drag it to a new time when editing is on."
      />

      <section aria-label="Interactive demo" className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <DemoControl label="Mode" value={mode} options={MODE_OPTIONS} onValueChange={setMode} />
          <DemoControl label="State" value={demoState} options={STATE_OPTIONS} onValueChange={setDemoState} />
        </div>

        <div className="w-full min-w-0 overflow-x-auto">
          <EventCalendar
            events={events}
            view={view}
            onViewChange={setView}
            currentDate={date}
            onDateChange={setDate}
            locale={enUS}
            weekStartsOn={1}
            workingHours={DEMO_WORKING_HOURS}
            slotIntervalMinutes={DEMO_SLOT_INTERVAL}
            loading={demoState === 'loading'}
            error={demoState === 'error' ? 'Failed to load events. Check your connection, then try again.' : null}
            onRetry={handleRetry}
            onSelectSlot={handleSelectSlot}
            onSelectEvent={handleSelectEvent}
            editable={mode === 'editable'}
            onEventDrop={handleEventDrop}
            onAction={handleAction}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm text-muted-foreground">
            {status ?? 'No selection yet — select a slot or an event in the calendar.'}
          </p>
          <Button variant="ghost" size="sm" onClick={resetDemo} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset demo
          </Button>
        </div>
      </section>

      <section id="views" aria-labelledby="views-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="views-heading"
          title="Same events, four jobs"
          description="Switch the view in the calendar toolbar — each view answers a different question."
        />
        <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border grid-cols-2 lg:grid-cols-4">
          {VIEW_SPECIMENS.map((specimen) => (
            <li key={specimen.name} className="flex flex-col bg-card">
              <div className="flex flex-col gap-1 border-b border-dashed border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <code className="font-mono text-sm">{specimen.prop}</code>
                <span className="text-xs text-muted-foreground">{specimen.name}</span>
              </div>
              <div aria-hidden="true" className="flex min-h-24 flex-1 items-center justify-center p-4 sm:min-h-28">
                {specimen.visual}
              </div>
              <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">{specimen.caption}</p>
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
          description="Focus a slot or an event in the calendar, then use these keys."
        />
        <div className="grid gap-6 lg:grid-cols-5">
          <dl className="self-start rounded-xl border border-border bg-card px-4 lg:col-span-2">
            {SHORTCUTS.map((shortcut) => (
              <div
                key={shortcut.label}
                className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0"
              >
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
              <div
                key={note.term}
                className="grid gap-1 border-b border-border py-3 first:pt-0 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-4"
              >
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
            <p className="max-w-prose text-xs text-muted-foreground">
              Event detail opens as a popover on desktop and a sheet on mobile. Closing it returns focus to the
              event that opened it.
            </p>
          </div>
          <CodeBlock
            filename="CalendarDemo.tsx"
            language="tsx"
            code={RECIPE}
            className="min-w-0 self-start lg:col-span-3"
          />
        </div>
      </section>
    </div>
  );
}
