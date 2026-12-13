import { CodeBlock, Kbd } from '@ds/ui';
import { SectionHeading } from '../../../../../components/section-heading';

const STEPS: Array<{ prefix?: string; strong?: string; rest?: string; text?: string }> = [
  { text: 'Start from the Start node already on the canvas.' },
  { text: 'Add a node from the palette on the canvas (drag a node type or click [+] on an item).' },
  { text: 'Connect a source handle to a target handle to build the flow.' },
  { prefix: 'Enable ', strong: 'snap to grid', rest: ' from the canvas toolbar for tidy placement.' },
  { prefix: 'Open the ', strong: 'minimap', rest: ' to navigate a large canvas, then drag the viewport.' },
  { text: 'Select a node to rename it through the Inspector (right sheet on desktop, bottom sheet on small screens).' },
];

const SHORTCUTS: Array<{ label: string; keys: string[] }> = [
  { label: 'Move focus between nodes', keys: ['Tab', 'Shift+Tab'] },
  { label: 'Select the focused node', keys: ['Enter', 'Space'] },
  { label: 'Delete the focused node', keys: ['Delete', 'Backspace'] },
  { label: 'Start a connection from a source handle', keys: ['Enter'] },
  { label: 'Finish the connection on a target handle', keys: ['Enter'] },
  { label: 'Cancel a connection', keys: ['Esc'] },
  { label: 'Undo', keys: ['Ctrl/Cmd', 'Z'] },
  { label: 'Redo', keys: ['Shift+Ctrl/Cmd', 'Z'] },
  { label: 'Close the inspector', keys: ['Esc'] },
];

const ARIA_NOTES: Array<{ term: string; meaning: string }> = [
  {
    term: 'Node',
    meaning: 'Exposed as a button with aria-selected and the label "Node <name>"; Enter or Space selects it.',
  },
  {
    term: 'Handles',
    meaning: 'Each handle has a 48×48 px hit area. Enter on a source handle starts a connection; Enter on a target handle finishes it.',
  },
  {
    term: 'Live regions',
    meaning: 'Palette results, the selection count in the demo footer, and undo/redo announcements are announced politely.',
  },
  {
    term: 'Inspector',
    meaning: 'A sheet: Escape closes it and focus returns to the canvas; an empty title reports its error inline.',
  },
  {
    term: 'Canvas',
    meaning: 'role="application" with an accessible name; zoom, fit view, and lock are labelled buttons.',
  },
];

const CONTRACT: Array<{ term: string; meaning: string }> = [
  {
    term: 'nodes / edges + onNodesChange, onEdgesChange, onConnect',
    meaning: 'Controlled. Your page holds the graph and applies the xyflow changes; the component never mutates or persists data on its own.',
  },
  {
    term: 'onSelectionChange / onDelete',
    meaning: 'Selection drives your inspector. Delete removes the selected nodes together with their edges in one step.',
  },
  {
    term: 'paletteItems / onAddFromPalette',
    meaning: 'Optional palette: drag an item, or press its [+] button, to add a node at the viewport center.',
  },
  {
    term: 'isValidConnection',
    meaning: 'Reject invalid links yourself, for example a self-loop. This demo shows the rejection as a toast.',
  },
  {
    term: 'loading / error / onRetry',
    meaning: 'State matrix: a skeleton with an aria-busy message, an alert with retry, and an empty state with its own action.',
  },
  {
    term: 'minimap / snapToGrid / gridSize',
    meaning: 'Initial canvas preferences. The component toolbar is the only toggle — there is no page-level switch for minimap or snap.',
  },
  {
    term: 'ariaLabel',
    meaning: 'Accessible name of the canvas application region.',
  },
];

const FLOW_RECIPE = `'use client';

const [nodes, setNodes] = React.useState(INITIAL_NODES);
const [edges, setEdges] = React.useState(INITIAL_EDGES);

// Helpers below keep the page in charge: apply xyflow changes, drop removed
// edges, and turn a palette item into a node.
<FlowEditor
  nodes={nodes}
  edges={edges}
  onNodesChange={(changes) => setNodes((prev) => applyChanges(prev, changes.toArray()))}
  onEdgesChange={(changes) => setEdges((prev) => dropRemoved(prev, changes.toArray()))}
  onConnect={(connection) => {
    if (connection.source === connection.target) return; // reject self-loops
    setEdges((prev) => [...prev, { ...connection, id: crypto.randomUUID() }]);
  }}
  onSelectionChange={(selection) => setSelected(selection.nodes[0] ?? null)}
  onDelete={(selection) => removeSelection(selection)}
  paletteItems={PALETTE}
  onAddFromPalette={(item, position) => setNodes((prev) => [...prev, toNode(item, position)])}
  loading={loading}
  error={error}
  onRetry={load}
  ariaLabel="Flow editor"
/>`;

export function FlowDocs() {
  return (
    <>
      <section id="try-it" aria-labelledby="flow-try-it" className="space-y-4 scroll-mt-20">
        <SectionHeading id="flow-try-it" title="Try it" />
        <ol className="max-w-prose list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
          {STEPS.map((step) => (
            <li key={step.text ?? step.strong}>
              {step.prefix}
              {step.strong ? (
                <strong className="font-medium text-foreground">{step.strong}</strong>
              ) : null}
              {step.rest ?? step.text}
            </li>
          ))}
        </ol>
      </section>

      <section id="accessibility" aria-labelledby="flow-accessibility" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="flow-accessibility"
          title="Keyboard & screen readers"
          description="Focus a node on the canvas, then use these keys."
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

      <section id="implementation" aria-labelledby="flow-implementation" className="space-y-4 scroll-mt-20">
        <SectionHeading id="flow-implementation" title="Drop it in" />
        <div className="grid gap-6 lg:grid-cols-5">
          <dl className="space-y-4 lg:col-span-2">
            {CONTRACT.map((item) => (
              <div key={item.term} className="space-y-1 border-l-2 border-highlight pl-4">
                <dt className="font-mono text-sm font-medium">{item.term}</dt>
                <dd className="text-sm text-muted-foreground">{item.meaning}</dd>
              </div>
            ))}
          </dl>
          <CodeBlock
            filename="flow-page.tsx"
            language="tsx"
            code={FLOW_RECIPE}
            className="min-w-0 self-start lg:col-span-3"
          />
        </div>
      </section>
    </>
  );
}
