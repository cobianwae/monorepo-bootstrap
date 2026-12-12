/** Controlled recipe for consumers; mirrors the pattern in page.tsx. */
export const PERMISSION_MATRIX_RECIPE = `// Module tree: point actions at their module with parentId.
// Values and diffs only carry leaf (action) ids, never module ids.
// const resources = [
//   { id: 'articles', label: 'Articles' },
//   { id: 'articles-read', label: 'Read', parentId: 'articles' },
//   { id: 'articles-delete', label: 'Delete', parentId: 'articles' },
// ];

// Keep the full matrix in state while filtering visible roles.
const [roles, setRoles] = React.useState(initialRoles);
const [value, setValue] = React.useState(initialValue);
const [saved, setSaved] = React.useState(initialValue);
const [query, setQuery] = React.useState('');

const visibleRoles = roles.filter((role) =>
  role.label.toLowerCase().includes(query.trim().toLowerCase()),
);

<PermissionMatrix
  roles={visibleRoles}
  resources={resources}
  value={value}
  initialValue={saved}
  density="default"
  onValueChange={(next) => setValue((prev) => ({ ...prev, ...next }))}
  onSave={() => setSaved(value)}
  onCancel={() => setValue(saved)}
  locked={(role, resource) =>
    role === 'viewer' && resource === 'delete'
      ? 'Locked by policy: Viewers cannot delete'
      : null}
/>`;
