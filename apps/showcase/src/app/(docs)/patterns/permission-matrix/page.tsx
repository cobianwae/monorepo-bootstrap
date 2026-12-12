'use client';

import * as React from 'react';
import {
  Button,
  CodeBlock,
  Input,
  Kbd,
  PageHeader,
  PermissionMatrix,
  SegmentedControl,
  SegmentedControlItem,
} from '@ds/ui';
import type { PermissionRole, PermissionValue } from '@ds/ui';
import { Lock, Plus, RotateCcw, Search, ShieldCheck, X } from 'lucide-react';
import { SectionHeading } from '../../../../components/section-heading';
import {
  DEMO_RESOURCES,
  DEMO_ROLES,
  MODULE_RESOURCES,
  WIDE_ROLES,
  applyDirtyDemo,
  applyDirtyModuleDemo,
  buildCustomRolePermissions,
  buildDemoValue,
  buildModuleValue,
  buildWideModuleValue,
  buildWideValue,
  createCustomRoleId,
  demoLocked,
  moduleDemoLocked,
} from './_lib/demo-data';
import { PERMISSION_MATRIX_RECIPE } from './_lib/recipe';

type Scenario = 'demo' | 'dirty' | 'wide' | 'empty' | 'invalid' | 'loading' | 'error';
type Density = 'default' | 'compact';
type Structure = 'flat' | 'tree';

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: 'demo', label: 'Default' },
  { id: 'dirty', label: 'Unsaved' },
  { id: 'wide', label: '20 roles' },
  { id: 'empty', label: 'Empty' },
  { id: 'invalid', label: 'Invalid' },
  { id: 'loading', label: 'Loading' },
  { id: 'error', label: 'Error' },
];

/** Spesimen header: satu toggle header mengubah banyak sel sekaligus. */
const TOGGLE_SPECIMENS = [
  { action: 'Toggle “Editor” header', name: 'Column', highlight: 'column' },
  { action: 'Toggle “Publish” header', name: 'Row', highlight: 'row' },
  { action: 'Toggle corner “all”', name: 'Entire matrix', highlight: 'all' },
  { action: 'Toggle “Viewer × Delete”', name: 'Locked cell', highlight: 'locked' },
] as const;

type Highlight = (typeof TOGGLE_SPECIMENS)[number]['highlight'];

/** Mini-matriks 3×3 untuk spesimen: kolom/baris/semua tersorot, atau satu sel terkunci. */
function MiniMatrix({ highlight }: { highlight: Highlight }) {
  return (
    <span className="grid grid-cols-3 gap-1.5">
      {Array.from({ length: 9 }, (_, index) => {
        const row = Math.floor(index / 3);
        const col = index % 3;
        const active =
          highlight === 'all' ||
          (highlight === 'column' && col === 1) ||
          (highlight === 'row' && row === 1);
        const locked = highlight === 'locked' && index === 8;
        return (
          <span
            key={index}
            className={`flex h-7 w-7 items-center justify-center rounded-md border ${
              locked
                ? 'border-border bg-muted text-muted-foreground'
                : active
                  ? 'border-highlight bg-highlight/20'
                  : 'border-border bg-card'
            }`}
          >
            {locked ? (
              <Lock aria-hidden="true" className="h-3.5 w-3.5" />
            ) : (
              <span
                className={`h-2 w-2 rounded-full ${active ? 'bg-highlight' : 'bg-muted-foreground/40'}`}
              />
            )}
          </span>
        );
      })}
    </span>
  );
}

const BREAK_CASES = [
  {
    input: '20 roles',
    action: 'Switch Scenario to “20 roles”, then filter by a name like “Support”.',
    outcome: 'Only matching columns render. Edits on hidden roles stay in state and in the unsaved count.',
  },
  {
    input: 'Editor ×2',
    action: 'Open “Add role” and try to create another role named “Editor”.',
    outcome: 'Rejected inline before anything is added. Role names are unique, ignoring case.',
  },
  {
    input: 'Viewer × Delete',
    action: 'Try to toggle the locked cell, in any scenario or density.',
    outcome: 'Nothing changes. The lock reason is announced and the cell stays disabled.',
  },
];

const SHORTCUTS = [
  { label: 'Move between cells', keys: ['←', '→', '↑', '↓'] },
  { label: 'Toggle a cell', keys: ['Space'] },
  { label: 'Toggle row / column / all', keys: ['Enter'] },
  { label: 'Start / end of row', keys: ['Home', 'End'] },
  { label: 'Corner of the grid', keys: ['Ctrl + Home'] },
  { label: 'Collapse / expand a module', keys: ['←', '→'] },
];

const ARIA_NOTES = [
  { term: 'role="treegrid"', meaning: 'With module rows the grid becomes a treegrid: module rows carry aria-expanded, action rows aria-level 2. Flat resources keep role="grid".' },
  { term: 'role="grid"', meaning: 'One named grid; role headers are columnheader and resource headers are rowheader.' },
  { term: 'Mixed (◐)', meaning: 'A header is partly granted. Its checkbox reports the indeterminate state, not just on or off.' },
  { term: 'aria-disabled', meaning: 'Locked cells stay focusable but disabled, with the policy reason available instead of silence.' },
  { term: 'aria-live="polite"', meaning: 'Every toggle, lock rejection, and save result is announced as text, not colour alone.' },
  { term: 'role="status"', meaning: 'The unsaved-changes banner appears as a status region with View changes, Save, and Discard.' },
];

const CONTRACT = [
  { term: 'resources[].parentId', meaning: 'Point an action at its module to get a group row. Values and diffs only ever carry action (leaf) ids — the module id is never a value key.' },
  { term: 'value / onValueChange', meaning: 'Controlled nested map in, next map plus diff out. Merge it back so filtered-out roles keep their edits.' },
  { term: 'initialValue', meaning: 'Baseline for the unsaved banner. Move it only after a successful save.' },
  { term: 'locked', meaning: 'Return a reason string to lock a cell, or null to leave it editable.' },
  { term: 'density', meaning: '“default” for comparison work, “compact” once roles or resources outgrow the first screen.' },
];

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

function isInteractiveScenario(scenario: Scenario): boolean {
  return scenario === 'demo' || scenario === 'dirty' || scenario === 'wide';
}

export default function PermissionMatrixPage() {
  const [scenario, setScenario] = React.useState<Scenario>('demo');
  const [density, setDensity] = React.useState<Density>('default');
  const [structure, setStructure] = React.useState<Structure>('flat');
  const [roles, setRoles] = React.useState<PermissionRole[]>(DEMO_ROLES);
  const [value, setValue] = React.useState<PermissionValue>(buildDemoValue);
  const [saved, setSaved] = React.useState<PermissionValue>(buildDemoValue);
  const [roleQuery, setRoleQuery] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [newRoleName, setNewRoleName] = React.useState('');
  const [cloneFromRole, setCloneFromRole] = React.useState('');
  const [addError, setAddError] = React.useState('');
  const [notice, setNotice] = React.useState('');

  const selectScenario = (next: Scenario, structureOverride?: Structure) => {
    const activeStructure = structureOverride ?? structure;
    const isTree = activeStructure === 'tree';
    const isWide = next === 'wide';
    const nextRoles = isWide ? WIDE_ROLES : DEMO_ROLES;
    const base = isTree
      ? isWide
        ? buildWideModuleValue()
        : buildModuleValue()
      : isWide
        ? buildWideValue()
        : buildDemoValue();
    const start =
      next === 'dirty' ? (isTree ? applyDirtyModuleDemo(base) : applyDirtyDemo(base)) : base;

    setScenario(next);
    setRoles(nextRoles);
    setSaved(base);
    setValue(start);
    setRoleQuery('');
    setIsAddOpen(false);
    setNewRoleName('');
    setCloneFromRole('');
    setAddError('');
    setNotice('');
  };

  const switchStructure = (next: Structure) => {
    setStructure(next);
    selectScenario('demo', next);
  };

  const resetDemo = () => {
    setDensity('default');
    setStructure('flat');
    selectScenario('demo', 'flat');
  };

  const interactive = isInteractiveScenario(scenario);
  const activeResources = structure === 'tree' ? MODULE_RESOURCES : DEMO_RESOURCES;
  const normalizedQuery = roleQuery.trim().toLowerCase();

  const visibleRoles = React.useMemo(() => {
    if (!interactive) return [];
    if (!normalizedQuery) return roles;
    return roles.filter((role) => role.label.toLowerCase().includes(normalizedQuery));
  }, [interactive, normalizedQuery, roles]);

  const matrixRoles = React.useMemo(() => {
    if (scenario === 'empty') return [];
    if (scenario === 'invalid') return [...DEMO_ROLES, DEMO_ROLES[0]];
    return visibleRoles;
  }, [scenario, visibleRoles]);

  const handleMatrixValueChange = (next: PermissionValue) => {
    // Merge updates so roles hidden by the search filter retain their unsaved edits.
    setValue((current) => ({ ...current, ...next }));
  };

  const handleAddRole = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = newRoleName.trim();
    if (!trimmed) {
      setAddError('Enter a role name.');
      return;
    }
    const duplicate = roles.some((role) => role.label.toLowerCase() === trimmed.toLowerCase());
    if (duplicate) {
      setAddError(`Role "${trimmed}" already exists.`);
      return;
    }

    const id = createCustomRoleId(trimmed, roles);
    const clonedPermissions = buildCustomRolePermissions(value, activeResources, cloneFromRole);
    const nextRole: PermissionRole = { id, label: trimmed };

    setRoles((current) => [...current, nextRole]);
    setValue((current) => ({ ...current, [id]: { ...clonedPermissions } }));
    setSaved((current) => ({ ...current, [id]: { ...clonedPermissions } }));
    setNewRoleName('');
    setCloneFromRole('');
    setAddError('');
    setIsAddOpen(false);
    setNotice(`Added role "${trimmed}".`);
  };

  const noSearchMatch = interactive && normalizedQuery.length > 0 && visibleRoles.length === 0;

  return (
    <div className="space-y-10 animate-in fade-in-50 duration-200">
      <PageHeader
        eyebrow="UX Recipe Scenario"
        eyebrowIcon={ShieldCheck}
        title="Permission Matrix"
        description="Manage permissions across roles and resources. Filter roles, add custom roles, review unsaved changes, and inspect locked policies."
      />

      <section aria-label="Interactive demo" className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <DemoControl
            label="Scenario"
            value={scenario}
            options={SCENARIOS.map((item) => ({ value: item.id, label: item.label }))}
            onValueChange={selectScenario}
          />
          <DemoControl
            label="Density"
            value={density}
            options={[
              { value: 'default', label: 'Default' },
              { value: 'compact', label: 'Compact' },
            ]}
            onValueChange={setDensity}
          />
          <DemoControl
            label="Structure"
            value={structure}
            options={[
              { value: 'flat', label: 'Flat' },
              { value: 'tree', label: 'Module tree' },
            ]}
            onValueChange={switchStructure}
          />
          <p className="text-xs text-muted-foreground">
            {structure === 'tree'
              ? '“Viewer × Delete” is locked by policy in every module.'
              : '“Viewer × Delete” is locked by policy.'}
          </p>
        </div>

        {interactive && (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <div className="relative w-full sm:max-w-xs">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    value={roleQuery}
                    onChange={(event) => setRoleQuery(event.target.value)}
                    placeholder="Filter roles..."
                    aria-label="Filter roles"
                    className="pl-9 pr-8"
                  />
                  {roleQuery && (
                    <button
                      type="button"
                      onClick={() => setRoleQuery('')}
                      aria-label="Clear role filter"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <X aria-hidden="true" className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <span className="text-xs tabular-nums text-muted-foreground">
                  Showing {visibleRoles.length} of {roles.length} roles
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={isAddOpen}
                onClick={() => {
                  setIsAddOpen((open) => !open);
                  setAddError('');
                }}
              >
                <Plus aria-hidden="true" className="h-4 w-4" />
                Add role
              </Button>
            </div>

            {isAddOpen && (
              <form
                onSubmit={handleAddRole}
                aria-label="Add custom role"
                className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-4 sm:flex-row sm:items-end"
              >
                <div className="flex-1 space-y-1.5">
                  <label htmlFor="pm-new-role" className="text-xs font-medium text-foreground">
                    Role name
                  </label>
                  <Input
                    id="pm-new-role"
                    value={newRoleName}
                    onChange={(event) => {
                      setNewRoleName(event.target.value);
                      if (addError) setAddError('');
                    }}
                    placeholder="e.g. Support Lead"
                    aria-invalid={addError ? true : undefined}
                  />
                </div>

                <div className="w-full space-y-1.5 sm:w-52">
                  <label htmlFor="pm-clone-role" className="text-xs font-medium text-foreground">
                    Copy permissions from
                  </label>
                  <select
                    id="pm-clone-role"
                    value={cloneFromRole}
                    onChange={(event) => setCloneFromRole(event.target.value)}
                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">None (start empty)</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Button type="submit" size="sm">
                    Create role
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsAddOpen(false);
                      setAddError('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>

                {addError && (
                  <p role="alert" className="w-full text-xs text-destructive sm:basis-full">
                    {addError}
                  </p>
                )}
              </form>
            )}
          </div>
        )}

        {noSearchMatch ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-card px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              No roles match &ldquo;{roleQuery.trim()}&rdquo;
            </p>
            <p className="text-xs text-muted-foreground">
              Your unsaved changes on other roles are preserved.
            </p>
            <Button type="button" variant="outline" size="sm" onClick={() => setRoleQuery('')}>
              Clear filter
            </Button>
          </div>
        ) : (
          <PermissionMatrix
            roles={matrixRoles}
            resources={activeResources}
            value={value}
            initialValue={saved}
            density={density}
            onValueChange={handleMatrixValueChange}
            onSave={() => {
              setSaved(value);
              setNotice('Changes saved for this demo.');
            }}
            onCancel={() => {
              setValue(saved);
              setNotice('Changes discarded.');
            }}
            onLoadExample={() => selectScenario('demo')}
            onEmptyAction={() => selectScenario('demo')}
            loading={scenario === 'loading'}
            error={scenario === 'error' ? 'The data source is unavailable' : null}
            locked={structure === 'tree' ? moduleDemoLocked : demoLocked}
          />
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="min-h-5 text-sm text-muted-foreground" data-testid="pm-notice">
            {notice}
          </p>
          <Button variant="ghost" size="sm" onClick={resetDemo} className="gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset demo
          </Button>
        </div>
      </section>

      <section id="try-it" aria-labelledby="try-it-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="try-it-heading"
          title="One toggle, many cells"
          description="Headers are controls, not labels. Try each one in the matrix above and watch the unsaved count."
        />
        <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border grid-cols-2 lg:grid-cols-4">
          {TOGGLE_SPECIMENS.map((specimen) => (
            <li key={specimen.name} className="flex flex-col bg-card">
              <div className="flex flex-col gap-1 border-b border-dashed border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <code className="font-mono text-sm">{specimen.action}</code>
                <span className="text-xs text-muted-foreground">{specimen.name}</span>
              </div>
              <div aria-hidden="true" className="flex min-h-24 flex-1 items-center justify-center p-4 sm:min-h-28">
                <MiniMatrix highlight={specimen.highlight} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="module-tree" aria-labelledby="module-tree-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="module-tree-heading"
          title="Modules first, actions underneath"
          description="Switch Structure to “Module tree” above: Articles, Users, and Billing become group rows; Read, Create, Update, and Delete sit underneath each one."
        />
        <div className="max-w-prose space-y-3 text-sm text-muted-foreground">
          <p>
            A module row never stores a value. Its cell is a tri-state aggregate of that role&rsquo;s
            actions in the module — all on, some on (◐), or none — and clicking it toggles every
            action at once. Collapsing a module is presentation only: column, row, and “all” toggles
            still reach the hidden actions, and the live region announces how many permissions changed.
          </p>
          <p>
            Locks stay per action: a locked <span className="text-foreground">Viewer × Articles · Delete</span> is
            excluded from the aggregate, so the module can still read as fully granted for everything
            editable. Rules like “Update implies Read” are product policy, not component behaviour —
            enforce them in your <code className="font-mono text-foreground">onValueChange</code> handler
            or by locking, never expect the matrix to infer them.
          </p>
          <p>
            Keep the tree two levels deep. When modules grow into the dozens and cross-module
            comparison stops mattering, switch to a module-first master-detail view instead of
            nesting deeper.
          </p>
        </div>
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
          description="Focus a cell in the matrix, then use these keys."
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
            <p className="text-xs text-muted-foreground">
              S-005.41 covers this workspace access scenario. When roles reach the dozens and no longer need
              side-by-side comparison, switch to a role-first master-detail view instead of widening the grid.
            </p>
          </div>
          <CodeBlock
            filename="PermissionMatrixDemo.tsx"
            language="tsx"
            code={PERMISSION_MATRIX_RECIPE}
            className="min-w-0 self-start lg:col-span-3"
          />
        </div>
      </section>
    </div>
  );
}
