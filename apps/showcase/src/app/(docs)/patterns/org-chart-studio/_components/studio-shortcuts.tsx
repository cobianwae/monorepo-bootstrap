import { Kbd } from '@ds/ui';
import { SectionHeading } from '../../../../../components/section-heading';

const SHORTCUTS: Array<{ combos: string[][]; action: string }> = [
  { combos: [['Tab']], action: 'Focus order: toolbar → search → canvas → cards and handles → controls → panel → accessible tree' },
  { combos: [['←'], ['↑'], ['↓'], ['→']], action: 'Pan the canvas by 40px (when the viewport has focus)' },
  { combos: [['+'], ['−'], ['0'], ['F']], action: 'Zoom in, zoom out, reset to 100%, fit view' },
  { combos: [['Enter']], action: 'Select the focused card' },
  { combos: [['Shift', 'Enter']], action: 'Open the detail panel for the focused card' },
  { combos: [['F2'], ['Ctrl', 'Enter']], action: 'Rename the focused card inline (Enter saves, Esc cancels)' },
  { combos: [['Space']], action: 'Expand or collapse the focused card' },
  { combos: [['Delete']], action: 'Delete the focused card after confirmation (the root is protected)' },
  { combos: [['Ctrl', 'Z'], ['Ctrl', 'Y']], action: 'Undo or redo (up to 50 steps; toolbar and live region stay in sync)' },
];

const A11Y_NOTES: Array<{ title: string; detail: string }> = [
  {
    title: 'Screen reader',
    detail:
      'The primary path is the built-in accessible tree (role="tree"). A "Skip canvas to accessible tree" link comes before the canvas.',
  },
  {
    title: 'Live regions',
    detail:
      'Search result count, edit status and zoom level are announced politely. Only delete errors and invalid data use assertive.',
  },
  {
    title: 'Focus',
    detail: 'Focus uses a primary ring with a 2px offset, visible in both light and dark mode.',
  },
  {
    title: 'Motion and touch',
    detail:
      'Reduced motion removes animation and disables pinch. Handles, expanders and controls have hit areas of at least 44px. Accent strips and badges always come with text, never colour alone.',
  },
];

export function StudioShortcuts() {
  return (
    <section id="keyboard-a11y" aria-labelledby="org-studio-shortcuts" className="space-y-4 scroll-mt-20">
      <SectionHeading
        id="org-studio-shortcuts"
        title="Keyboard & screen readers"
        description="Focus a card in the canvas, then use these keys."
      />
      <div className="grid gap-6 lg:grid-cols-5">
        <dl className="self-start rounded-xl border border-border bg-card px-4 lg:col-span-2">
          {SHORTCUTS.map((row) => (
            <div
              key={row.action}
              className="flex items-center justify-between gap-4 border-b border-border py-3 last:border-b-0"
            >
              <dt className="text-sm">{row.action}</dt>
              <dd className="flex flex-wrap items-center justify-end gap-1">
                {row.combos.map((combo, comboIndex) => (
                  <span key={combo.join('+')} className="flex items-center gap-1">
                    {comboIndex > 0 ? (
                      <span aria-hidden="true" className="text-muted-foreground">
                        /
                      </span>
                    ) : null}
                    {combo.map((key, keyIndex) => (
                      <span key={key} className="flex items-center gap-1">
                        {keyIndex > 0 ? (
                          <span aria-hidden="true" className="text-muted-foreground">
                            +
                          </span>
                        ) : null}
                        <Kbd>{key}</Kbd>
                      </span>
                    ))}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
        <dl className="lg:col-span-3">
          {A11Y_NOTES.map((note) => (
            <div
              key={note.title}
              className="grid gap-1 border-b border-border py-3 first:pt-0 last:border-b-0 sm:grid-cols-[9rem_1fr] sm:gap-4"
            >
              <dt className="text-sm font-medium">{note.title}</dt>
              <dd className="text-sm text-muted-foreground">{note.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
