'use client';

import * as React from 'react';
import {
  BarChartComponent,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartA11yTable,
  CodeBlock,
  EmptyState,
  PageHeader,
  SegmentedControl,
  SegmentedControlItem,
  Skeleton,
  StatCard,
  cn,
  toast,
} from '@ds/ui';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Info,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { SectionHeading } from '../../../../components/section-heading';
import {
  ACTIVITY_FEED,
  ACTIVITY_FILTER_OPTIONS,
  DASHBOARD_A11Y_NOTES,
  DASHBOARD_DATASETS,
  DASHBOARD_RECIPE,
  TIMEFRAME_OPTIONS,
  filterActivities,
  formatRequestCount,
  getVolumeSummary,
  type ActivityFilter,
  type ActivitySeverity,
  type Timeframe,
} from './_lib/dashboard-data';

const CHART_TABLE_COLUMNS = [
  { key: 'period', header: 'Period' },
  { key: 'requests', header: 'Requests' },
];

const SKELETON_BAR_HEIGHTS = ['h-28', 'h-36', 'h-32', 'h-48', 'h-40', 'h-32'] as const;

const ACTIVITY_ICON: Record<ActivitySeverity, typeof CheckCircle2> = {
  success: CheckCircle2,
  warning: AlertTriangle,
  info: Info,
};

const ACTIVITY_ICON_CLASS: Record<ActivitySeverity, string> = {
  success: 'text-success',
  warning: 'text-warning-text',
  info: 'text-info',
};

export default function DashboardPatternPage() {
  const [timeframe, setTimeframe] = React.useState<Timeframe>('30d');
  const [activityFilter, setActivityFilter] = React.useState<ActivityFilter>('all');
  const [isLoading, setIsLoading] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');

  const reloadTimerRef = React.useRef<number | null>(null);
  const allFilterRef = React.useRef<HTMLButtonElement>(null);
  const refreshButtonRef = React.useRef<HTMLButtonElement>(null);
  const restoreRefreshFocusRef = React.useRef(false);

  React.useEffect(() => {
    return () => {
      if (reloadTimerRef.current !== null) {
        window.clearTimeout(reloadTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (!isLoading && restoreRefreshFocusRef.current) {
      restoreRefreshFocusRef.current = false;
      if (
        !document.activeElement ||
        document.activeElement === document.body ||
        document.activeElement === refreshButtonRef.current
      ) {
        refreshButtonRef.current?.focus();
      }
    }
  }, [isLoading]);

  const dataset = DASHBOARD_DATASETS[timeframe];
  const volumeSummary = React.useMemo(() => getVolumeSummary(dataset.series), [dataset.series]);
  const chartData = React.useMemo(
    () => dataset.series.map((point) => ({ label: point.label, Requests: point.requests })),
    [dataset.series]
  );
  const chartTableRows = React.useMemo(
    () =>
      dataset.series.map((point) => ({
        period: point.fullLabel,
        requests: formatRequestCount(point.requests),
      })),
    [dataset.series]
  );
  const filteredActivities = React.useMemo(
    () => filterActivities(ACTIVITY_FEED, activityFilter),
    [activityFilter]
  );

  const handleTimeframeChange = (next: string) => {
    if (!next || next === timeframe) return;
    if (reloadTimerRef.current !== null) {
      window.clearTimeout(reloadTimerRef.current);
      reloadTimerRef.current = null;
      restoreRefreshFocusRef.current = false;
      setIsLoading(false);
    }
    const nextTimeframe = next as Timeframe;
    const nextDataset = DASHBOARD_DATASETS[nextTimeframe];
    const nextSummary = getVolumeSummary(nextDataset.series);
    setTimeframe(nextTimeframe);
    setAnnouncement(
      `Showing metrics for ${nextDataset.rangeLabel}. Total volume ${nextSummary.totalCompact} requests.`
    );
  };

  const handleActivityFilterChange = (next: string, restoreFocus = false) => {
    if (!next || next === activityFilter || isLoading) return;
    const nextFilter = next as ActivityFilter;
    const count = filterActivities(ACTIVITY_FEED, nextFilter).length;
    setActivityFilter(nextFilter);
    setAnnouncement(
      nextFilter === 'all'
        ? `Showing all ${count} activity events.`
        : `Showing ${count} ${nextFilter}.`
    );
    if (restoreFocus) {
      allFilterRef.current?.focus();
    }
  };

  const handleRefresh = () => {
    if (isLoading) return;
    if (reloadTimerRef.current !== null) {
      window.clearTimeout(reloadTimerRef.current);
    }
    restoreRefreshFocusRef.current = document.activeElement === refreshButtonRef.current;
    const activeLabel = dataset.rangeLabel;
    setIsLoading(true);
    setAnnouncement('Refreshing dashboard metrics.');
    reloadTimerRef.current = window.setTimeout(() => {
      reloadTimerRef.current = null;
      setIsLoading(false);
      setAnnouncement(`Dashboard metrics updated for ${activeLabel}.`);
    }, 600);
  };

  const handleExport = () => {
    toast({
      variant: 'success',
      title: 'Export started',
      description: `Preparing CSV snapshot for ${dataset.rangeLabel}.`,
    });
  };

  return (
    <div className="space-y-10 animate-in fade-in-50 duration-200">
      <PageHeader
        eyebrow="UX Recipe Scenario"
        eyebrowIcon={Sparkles}
        title="Executive Dashboard"
        description="Track revenue, subscriptions, latency, and retention in one view. Switch the timeframe, refresh the metrics, or export a snapshot."
      />

      <section aria-labelledby="overview-heading" aria-busy={isLoading} className="space-y-6">
        <p role="status" className="sr-only">
          {announcement}
        </p>

        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-0.5">
              <h2
                id="overview-heading"
                className="text-xl font-bold font-display text-foreground"
              >
                Overview
              </h2>
              <p className="text-xs text-muted-foreground">
                {dataset.rangeLabel} · Updated just now
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SegmentedControl
                type="single"
                value={timeframe}
                onValueChange={handleTimeframeChange}
                aria-label="Metric timeframe"
                className="h-9 pointer-coarse:h-auto"
              >
                {TIMEFRAME_OPTIONS.map((option) => (
                  <SegmentedControlItem
                    key={option.value}
                    value={option.value}
                    className="h-full px-2.5 py-1 text-xs sm:px-3 sm:text-sm pointer-coarse:min-w-11"
                  >
                    {option.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>

              <Button
                ref={refreshButtonRef}
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isLoading}
                aria-label="Refresh dashboard metrics"
                className="pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={cn(isLoading && 'animate-spin motion-reduce:animate-none')}
                />
              </Button>

              <Button
                variant="outline"
                onClick={handleExport}
                className="pointer-coarse:min-h-11"
              >
                <Download aria-hidden="true" />
                Export
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {isLoading
              ? dataset.metrics.map((metric) => (
                  <Card key={metric.id} aria-hidden="true" data-testid="kpi-skeleton">
                    <CardContent className="flex h-full flex-col justify-between p-6">
                      <div>
                        <Skeleton className="h-5 w-28" />
                        <div className="mt-3 flex items-baseline gap-2">
                          <Skeleton className="h-8 w-24 sm:h-9" />
                          <Skeleton className="h-5 w-14 rounded-full" />
                        </div>
                      </div>
                      <Skeleton className="mt-1.5 h-5 w-32" />
                    </CardContent>
                  </Card>
                ))
              : dataset.metrics.map((metric) => (
                  <StatCard
                    key={metric.id}
                    title={metric.title}
                    value={metric.value}
                    delta={metric.delta}
                  />
                ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="flex flex-col lg:col-span-2">
            <CardHeader className="pb-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardTitle className="text-base font-semibold">Request Volume</CardTitle>
                  <CardDescription>{dataset.chartDescription}</CardDescription>
                </div>
                <div className="text-left sm:text-right">
                  {isLoading ? (
                    <div className="space-y-1.5" aria-hidden="true">
                      <Skeleton className="h-7 w-16 sm:ml-auto" />
                      <Skeleton className="h-3.5 w-20 sm:ml-auto" />
                    </div>
                  ) : (
                    <>
                      <p className="text-2xl font-bold font-display leading-none tracking-tight text-foreground tabular-nums">
                        {volumeSummary.totalCompact}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">total requests</p>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>

            <CardContent className="flex flex-1 flex-col justify-between gap-4">
              {isLoading ? (
                <div
                  className="flex h-[260px] items-end gap-3 px-2 pt-6 pb-2"
                  aria-hidden="true"
                  data-testid="chart-skeleton"
                >
                  {SKELETON_BAR_HEIGHTS.map((heightClass, index) => (
                    <div key={index} className="flex flex-1 flex-col items-center gap-2">
                      <Skeleton className={cn('w-full max-w-9 rounded-t-sm', heightClass)} />
                      <Skeleton className="h-3 w-8" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="relative">
                  <ChartA11yTable
                    caption={`Request volume (${dataset.rangeLabel})`}
                    columns={CHART_TABLE_COLUMNS}
                    rows={chartTableRows}
                  />
                  <div aria-hidden="true">
                    <BarChartComponent
                      data={chartData}
                      dataKey="Requests"
                      xKey="label"
                      showLegend={false}
                      className="aspect-auto h-[260px] rounded-none border-0 bg-transparent p-0"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
                {isLoading ? (
                  <>
                    <Skeleton aria-hidden="true" className="h-3.5 w-44" />
                    <Skeleton aria-hidden="true" className="h-3.5 w-24" />
                  </>
                ) : (
                  <>
                    <span>
                      Peak:{' '}
                      <strong className="font-medium text-foreground tabular-nums">
                        {volumeSummary.peak.fullLabel} ({formatRequestCount(volumeSummary.peak.requests)})
                      </strong>
                    </span>
                    <span>
                      Uptime:{' '}
                      <strong className="font-medium text-foreground tabular-nums">
                        {dataset.uptime}
                      </strong>
                    </span>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="flex flex-col">
            <CardHeader className="space-y-3 pb-4">
              <div className="space-y-1">
                <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
                <CardDescription>Gateway and billing audit events</CardDescription>
              </div>
              <SegmentedControl
                type="single"
                value={activityFilter}
                onValueChange={(next) => handleActivityFilterChange(next)}
                disabled={isLoading}
                aria-label="Filter activity feed"
                className="w-full"
              >
                {ACTIVITY_FILTER_OPTIONS.map((option) => (
                  <SegmentedControlItem
                    key={option.value}
                    ref={option.value === 'all' ? allFilterRef : undefined}
                    value={option.value}
                    className="flex-1 px-2 py-1 text-xs pointer-coarse:min-w-11"
                  >
                    {option.label}
                  </SegmentedControlItem>
                ))}
              </SegmentedControl>
            </CardHeader>

            <CardContent className="flex-1">
              {isLoading ? (
                <div
                  className="divide-y divide-border"
                  aria-hidden="true"
                  data-testid="activity-skeleton"
                >
                  {ACTIVITY_FEED.map((item) => (
                    <div key={item.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <Skeleton className="mt-0.5 h-4 w-4 shrink-0 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <Skeleton className="h-4 w-36" />
                          <Skeleton className="h-3 w-12" />
                        </div>
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredActivities.length === 0 ? (
                <EmptyState
                  title="No active incidents"
                  description="All gateway regions and billing workers are operating normally."
                  secondaryActionLabel="Show all activity"
                  onSecondaryAction={() => handleActivityFilterChange('all', true)}
                  className="border-0 bg-transparent px-2 py-10"
                />
              ) : (
                <ul className="divide-y divide-border">
                  {filteredActivities.map((item) => {
                    const Icon = ACTIVITY_ICON[item.severity];
                    return (
                      <li
                        key={item.id}
                        className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <Icon
                          aria-hidden="true"
                          className={cn(
                            'mt-0.5 h-4 w-4 shrink-0',
                            ACTIVITY_ICON_CLASS[item.severity]
                          )}
                        />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-sm font-medium text-foreground">{item.title}</p>
                            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                              {item.time}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">{item.description}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="sync" aria-labelledby="sync-heading" className="space-y-4 scroll-mt-20">
        <SectionHeading
          id="sync-heading"
          title="Keep metrics and charts in sync"
          description="Drive KPI cards, chart series, summary figures, and the screen-reader table from one timeframe dataset."
        />
        <CodeBlock filename="ExecutiveDashboard.tsx" language="tsx" code={DASHBOARD_RECIPE} />
        <p className="text-xs text-muted-foreground">
          Screen ID: S-005.07 · Components: StatCard, SegmentedControl, BarChartComponent, ChartA11yTable, EmptyState
        </p>
      </section>

      <section
        id="accessibility"
        aria-labelledby="accessibility-heading"
        className="space-y-4 scroll-mt-20"
      >
        <SectionHeading id="accessibility-heading" title="Keyboard & screen readers" />
        <dl className="max-w-2xl">
          {DASHBOARD_A11Y_NOTES.map((note) => (
            <div
              key={note.term}
              className="grid gap-1 border-b border-border py-3 first:pt-0 last:border-b-0 sm:grid-cols-[12rem_1fr] sm:gap-4"
            >
              <dt className="text-sm font-medium text-foreground">{note.term}</dt>
              <dd className="text-sm text-muted-foreground">{note.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
