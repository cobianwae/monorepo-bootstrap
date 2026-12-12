'use client';

import * as React from 'react';
import {
  Button,
  CodeBlock,
  Input,
  PageHeader,
  PermissionMatrix,
  SegmentedControl,
  SegmentedControlItem,
} from '@ds/ui';
import type { PermissionRole, PermissionValue } from '@ds/ui';
import { Plus, Search, Sparkles, X } from 'lucide-react';
import { SectionHeading } from '../../../../components/section-heading';
import {
  DEMO_RESOURCES,
  DEMO_ROLES,
  WIDE_ROLES,
  applyDirtyDemo,
  buildCustomRolePermissions,
  buildDemoValue,
  buildWideValue,
  createCustomRoleId,
  demoLocked,
} from './_lib/demo-data';
import { PERMISSION_MATRIX_RECIPE } from './_lib/recipe';

type Scenario = 'demo' | 'dirty' | 'wide' | 'empty' | 'invalid' | 'loading' | 'error';
type Density = 'default' | 'compact';

const SCENARIOS: { id: Scenario; label: string }[] = [
  { id: 'demo', label: 'Default' },
  { id: 'dirty', label: 'Unsaved' },
  { id: 'wide', label: '20 roles' },
  { id: 'empty', label: 'Empty' },
  { id: 'invalid', label: 'Invalid' },
  { id: 'loading', label: 'Loading' },
  { id: 'error', label: 'Error' },
];

const STEPS = [
  'Select the "Editor" column header to grant all unlocked Editor permissions.',
  'Try toggling "Viewer × Delete" — the change is blocked and the lock reason is announced.',
  'Switch to "20 roles", filter by role name, or add a custom role, then review and save or discard changes.',
];

const KEYBOARD = [
  'Arrow keys: move between cells and headers.',
  'Space / Enter: toggle a cell, or toggle a row, column, or the entire matrix from a header.',
  'Home / End: move to the start or end of a row. Ctrl+Home / Ctrl+End: jump to a grid corner.',
];

function isInteractiveScenario(scenario: Scenario): boolean {
  return scenario === 'demo' || scenario === 'dirty' || scenario === 'wide';
}

export default function PermissionMatrixPage() {
  const [scenario, setScenario] = React.useState<Scenario>('demo');
  const [density, setDensity] = React.useState<Density>('default');
  const [roles, setRoles] = React.useState<PermissionRole[]>(DEMO_ROLES);
  const [value, setValue] = React.useState<PermissionValue>(buildDemoValue);
  const [saved, setSaved] = React.useState<PermissionValue>(buildDemoValue);
  const [roleQuery, setRoleQuery] = React.useState('');
  const [isAddOpen, setIsAddOpen] = React.useState(false);
  const [newRoleName, setNewRoleName] = React.useState('');
  const [cloneFromRole, setCloneFromRole] = React.useState('');
  const [addError, setAddError] = React.useState('');
  const [notice, setNotice] = React.useState('');

  const selectScenario = (next: Scenario) => {
    const isWide = next === 'wide';
    const nextRoles = isWide ? WIDE_ROLES : DEMO_ROLES;
    const base = isWide ? buildWideValue() : buildDemoValue();
    const start = next === 'dirty' ? applyDirtyDemo(base) : base;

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

  const interactive = isInteractiveScenario(scenario);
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
    const clonedPermissions = buildCustomRolePermissions(value, DEMO_RESOURCES, cloneFromRole);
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
        eyebrowIcon={Sparkles}
        title="Permission Matrix"
        description="Manage permissions across roles and resources. Filter roles, add custom roles, review unsaved changes, and inspect locked policies."
      />

      <section aria-label="Interactive permission matrix" className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">State</span>
            <SegmentedControl
              type="single"
              value={scenario}
              onValueChange={(next) => {
                if (next) selectScenario(next as Scenario);
              }}
              aria-label="Matrix demo state"
            >
              {SCENARIOS.map((item) => (
                <SegmentedControlItem key={item.id} value={item.id}>
                  {item.label}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>
          <p className="text-xs text-muted-foreground">
            &ldquo;Viewer × Delete&rdquo; is locked by policy.
          </p>
        </div>

        {interactive && (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                <span className="text-xs text-muted-foreground tabular-nums">
                  Showing {visibleRoles.length} of {roles.length} roles
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl
                  type="single"
                  value={density}
                  onValueChange={(next) => {
                    if (next === 'default' || next === 'compact') setDensity(next);
                  }}
                  aria-label="Matrix density"
                >
                  <SegmentedControlItem value="default">Default</SegmentedControlItem>
                  <SegmentedControlItem value="compact">Compact</SegmentedControlItem>
                </SegmentedControl>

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
            resources={DEMO_RESOURCES}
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
            locked={demoLocked}
          />
        )}

        <p role="status" className="min-h-5 text-sm text-muted-foreground" data-testid="pm-notice">
          {notice}
        </p>
      </section>

      <section id="try-it" className="space-y-4 scroll-mt-20">
        <SectionHeading id="try-it-heading" title="Try it" />
        <ol className="max-w-prose list-decimal space-y-2 pl-5 text-sm text-foreground">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section id="scaling" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="scaling-heading"
          title="Scaling to many roles"
          description="Matrices excel at comparing 3–6 roles side by side."
        />
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-sm text-foreground">
          <li>
            Keep the full permission map in state while filtering visible columns so unsaved edits on hidden roles are never lost.
          </li>
          <li>
            Use <code className="rounded bg-muted px-1 py-0.5 text-xs">density=&quot;compact&quot;</code> and role cloning when workspaces grow past 8–10 custom roles.
          </li>
          <li>
            When an organization manages dozens of roles without side-by-side comparison, switch to a role-first master-detail view.
          </li>
        </ul>
      </section>

      <section id="keyboard" className="space-y-4 scroll-mt-20">
        <SectionHeading id="keyboard-heading" title="Keyboard & screen readers" />
        <ul className="max-w-prose list-disc space-y-2 pl-5 text-sm text-foreground">
          {KEYBOARD.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section id="implementation" className="space-y-4 scroll-mt-20">
        <SectionHeading id="implementation-heading" title="Implementation" />
        <CodeBlock
          code={PERMISSION_MATRIX_RECIPE}
          language="tsx"
          filename="permission-matrix.tsx"
        />
      </section>
    </div>
  );
}
