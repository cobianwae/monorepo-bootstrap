import type { PermissionRole, PermissionResource, PermissionValue } from '@ds/ui';

/** Core 5 role × 8 resource dataset (PRD 018). */
export const DEMO_ROLES: PermissionRole[] = [
  { id: 'admin', label: 'Admin' },
  { id: 'editor', label: 'Editor' },
  { id: 'penulis', label: 'Writer' },
  { id: 'komentator', label: 'Commenter' },
  { id: 'viewer', label: 'Viewer' },
];

export const DEMO_RESOURCES: PermissionResource[] = [
  { id: 'publikasi', label: 'Publish' },
  { id: 'artikel', label: 'Articles' },
  { id: 'komentar', label: 'Comments' },
  { id: 'pengguna', label: 'Users' },
  { id: 'pengaturan', label: 'Settings' },
  { id: 'ekspor', label: 'Export' },
  { id: 'arsip', label: 'Archive' },
  { id: 'hapus', label: 'Delete' },
];

/** Realistic 20-role workspace dataset for wide-matrix & filtering scenarios. */
export const WIDE_ROLES: PermissionRole[] = [
  ...DEMO_ROLES,
  { id: 'billing', label: 'Billing' },
  { id: 'support', label: 'Support' },
  { id: 'security-auditor', label: 'Security Auditor' },
  { id: 'qa-lead', label: 'QA Lead' },
  { id: 'product-manager', label: 'Product Manager' },
  { id: 'designer', label: 'Designer' },
  { id: 'data-analyst', label: 'Data Analyst' },
  { id: 'devops', label: 'DevOps' },
  { id: 'legal', label: 'Legal' },
  { id: 'compliance', label: 'Compliance' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'sales-ops', label: 'Sales Ops' },
  { id: 'support-lead', label: 'Support Lead' },
  { id: 'partner', label: 'Partner' },
  { id: 'contractor', label: 'Contractor' },
];

const GRANTS: Record<string, string[]> = {
  admin: DEMO_RESOURCES.map((resource) => resource.id),
  editor: ['publikasi', 'artikel', 'komentar', 'pengguna', 'ekspor', 'arsip'],
  penulis: ['publikasi', 'artikel', 'komentar'],
  komentator: ['komentar'],
  viewer: ['publikasi', 'artikel'],
};

/** Demo policy lock: Viewer × Delete cannot be modified. */
export const DEMO_LOCK_REASON = 'Locked by policy: Viewers cannot delete';

export function demoLocked(role: string, resource: string): string | null {
  return role === 'viewer' && resource === 'hapus' ? DEMO_LOCK_REASON : null;
}

export function buildDemoValue(): PermissionValue {
  return Object.fromEntries(
    DEMO_ROLES.map((role) => [
      role.id,
      Object.fromEntries(
        DEMO_RESOURCES.map((resource) => [resource.id, GRANTS[role.id]?.includes(resource.id) ?? false]),
      ),
    ]),
  );
}

/** Deterministic permissions for the 20-role workspace dataset. */
export function buildWideValue(): PermissionValue {
  const core = buildDemoValue();
  return Object.fromEntries(
    WIDE_ROLES.map((role, roleIndex) => {
      if (core[role.id]) return [role.id, { ...core[role.id] }];
      return [
        role.id,
        Object.fromEntries(
          DEMO_RESOURCES.map((resource, resourceIndex) => [
            resource.id,
            resource.id !== 'hapus' && (roleIndex + resourceIndex) % 3 !== 0,
          ]),
        ),
      ];
    }),
  );
}

/** Three unsaved changes from baseline: two enabled, one disabled. */
export function applyDirtyDemo(base: PermissionValue): PermissionValue {
  return {
    ...base,
    editor: { ...base.editor, ekspor: false },
    penulis: { ...base.penulis, arsip: true },
    viewer: { ...base.viewer, komentar: true },
  };
}

/** Generate a unique kebab-case role ID from a user-entered label. */
export function createCustomRoleId(label: string, existingRoles: PermissionRole[]): string {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-role';

  const existingIds = new Set(existingRoles.map((role) => role.id));
  if (!existingIds.has(slug)) return slug;

  let suffix = 2;
  while (existingIds.has(`${slug}-${suffix}`)) {
    suffix += 1;
  }
  return `${slug}-${suffix}`;
}

/** Clone permissions from an existing role, or start with all permissions disabled. */
export function buildCustomRolePermissions(
  value: PermissionValue,
  resources: PermissionResource[],
  sourceRoleId: string,
): Record<string, boolean> {
  const source = sourceRoleId ? value[sourceRoleId] : undefined;
  return Object.fromEntries(
    resources.map((resource) => [resource.id, Boolean(source?.[resource.id])]),
  );
}
