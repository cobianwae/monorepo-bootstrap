import { CodeBlock } from '@ds/ui';
import { SectionHeading } from '../../../../../components/section-heading';
import { STUDIO_RECIPE } from './studio-demo-data';

const CONTRACT = [
  {
    term: 'data / onChange',
    meaning: 'Your page holds the flat node list and persists once per change. The component never fetches or saves on its own.',
  },
  {
    term: 'expandedIds / onExpandedChange',
    meaning: 'Controlled expansion, or leave it uncontrolled and let the canvas manage it.',
  },
  {
    term: 'highlightedIds',
    meaning: 'Search is yours: compute highlighted ids from your own query, as this demo does from name, title, or department.',
  },
  { term: 'loading', meaning: 'Skeleton cards with a screen-reader message while your data loads.' },
  {
    term: 'emptyActionLabel / onEmptyAction',
    meaning: 'The empty-state call to action, for example "Create root". Invalid data renders its own alert with the cause and first bad id.',
  },
  {
    term: 'minimap',
    meaning: 'On by default. The canvas toolbar (Hide/Show minimap) is the only toggle; there is no page-level switch.',
  },
];

export function StudioRecipe() {
  return (
    <section id="recipe" aria-labelledby="org-studio-recipe" className="space-y-4 scroll-mt-20">
      <SectionHeading id="org-studio-recipe" title="Drop it in" />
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
          filename="org-page.tsx"
          language="tsx"
          code={STUDIO_RECIPE}
          className="min-w-0 self-start lg:col-span-3"
        />
      </div>
    </section>
  );
}
