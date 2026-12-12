export type Timeframe = '7d' | '30d' | '90d' | '1y';
export type ActivityFilter = 'all' | 'alerts' | 'incidents';
export type ActivitySeverity = 'success' | 'warning' | 'info';
export type MetricTrend = 'up' | 'down' | 'neutral';

export interface DashboardMetric {
  id: string;
  title: string;
  value: string;
  delta: {
    value: string;
    trend: MetricTrend;
    label: string;
  };
}

export interface VolumePoint {
  label: string;
  fullLabel: string;
  requests: number;
}

export interface TimeframeDataset {
  id: Timeframe;
  shortLabel: string;
  rangeLabel: string;
  chartDescription: string;
  uptime: string;
  metrics: DashboardMetric[];
  series: VolumePoint[];
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  time: string;
  category: 'alert' | 'event';
  severity: ActivitySeverity;
}

export const TIMEFRAME_OPTIONS: readonly { value: Timeframe; label: string }[] = [
  { value: '7d', label: '7D' },
  { value: '30d', label: '30D' },
  { value: '90d', label: '90D' },
  { value: '1y', label: '1Y' },
] as const;

export const ACTIVITY_FILTER_OPTIONS: readonly { value: ActivityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'alerts', label: 'Alerts' },
  { value: 'incidents', label: 'Incidents' },
] as const;

export const DASHBOARD_DATASETS: Record<Timeframe, TimeframeDataset> = {
  '7d': {
    id: '7d',
    shortLabel: '7D',
    rangeLabel: 'Last 7 days',
    chartDescription: 'Daily gateway requests across the last 7 days',
    uptime: '99.99%',
    metrics: [
      {
        id: 'revenue',
        title: 'Net Revenue',
        value: '$21.5K',
        delta: { value: '+12.1%', trend: 'up', label: 'vs prior 7 days' },
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,441',
        delta: { value: '+1.8%', trend: 'up', label: 'vs prior 7 days' },
      },
      {
        id: 'latency',
        title: 'P99 Latency',
        value: '19.2 ms',
        delta: { value: '+0.5 ms', trend: 'neutral', label: 'slower vs prior 7 days' },
      },
      {
        id: 'retention',
        title: 'Net Retention',
        value: '99.4%',
        delta: { value: '+0.2%', trend: 'up', label: 'vs prior 7 days' },
      },
    ],
    series: [
      { label: 'Mon', fullLabel: 'Monday', requests: 142_000 },
      { label: 'Tue', fullLabel: 'Tuesday', requests: 168_000 },
      { label: 'Wed', fullLabel: 'Wednesday', requests: 156_000 },
      { label: 'Thu', fullLabel: 'Thursday', requests: 184_000 },
      { label: 'Fri', fullLabel: 'Friday', requests: 218_000 },
      { label: 'Sat', fullLabel: 'Saturday', requests: 172_000 },
      { label: 'Sun', fullLabel: 'Sunday', requests: 160_000 },
    ],
  },
  '30d': {
    id: '30d',
    shortLabel: '30D',
    rangeLabel: 'Last 30 days',
    chartDescription: '5-day gateway volume across the last 30 days',
    uptime: '99.98%',
    metrics: [
      {
        id: 'revenue',
        title: 'Net Revenue',
        value: '$84.2K',
        delta: { value: '+18.4%', trend: 'up', label: 'vs prior 30 days' },
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,419',
        delta: { value: '+8.2%', trend: 'up', label: 'vs prior 30 days' },
      },
      {
        id: 'latency',
        title: 'P99 Latency',
        value: '18.4 ms',
        delta: { value: '-3.1 ms', trend: 'neutral', label: 'faster vs prior 30 days' },
      },
      {
        id: 'retention',
        title: 'Net Retention',
        value: '99.2%',
        delta: { value: '-0.1%', trend: 'down', label: 'vs prior 30 days' },
      },
    ],
    series: [
      { label: '1–5', fullLabel: 'Days 1–5', requests: 680_000 },
      { label: '6–10', fullLabel: 'Days 6–10', requests: 740_000 },
      { label: '11–15', fullLabel: 'Days 11–15', requests: 810_000 },
      { label: '16–20', fullLabel: 'Days 16–20', requests: 960_000 },
      { label: '21–25', fullLabel: 'Days 21–25', requests: 850_000 },
      { label: '26–30', fullLabel: 'Days 26–30', requests: 760_000 },
    ],
  },
  '90d': {
    id: '90d',
    shortLabel: '90D',
    rangeLabel: 'Last 90 days',
    chartDescription: 'Bi-weekly gateway volume across the last 90 days',
    uptime: '99.96%',
    metrics: [
      {
        id: 'revenue',
        title: 'Net Revenue',
        value: '$248.9K',
        delta: { value: '+24.6%', trend: 'up', label: 'vs prior 90 days' },
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,310',
        delta: { value: '+15.3%', trend: 'up', label: 'vs prior 90 days' },
      },
      {
        id: 'latency',
        title: 'P99 Latency',
        value: '20.1 ms',
        delta: { value: '-4.8 ms', trend: 'neutral', label: 'faster vs prior 90 days' },
      },
      {
        id: 'retention',
        title: 'Net Retention',
        value: '98.9%',
        delta: { value: '-0.3%', trend: 'down', label: 'vs prior 90 days' },
      },
    ],
    series: [
      { label: 'W1–2', fullLabel: 'Weeks 1–2', requests: 2_120_000 },
      { label: 'W3–4', fullLabel: 'Weeks 3–4', requests: 2_340_000 },
      { label: 'W5–6', fullLabel: 'Weeks 5–6', requests: 2_280_000 },
      { label: 'W7–8', fullLabel: 'Weeks 7–8', requests: 2_560_000 },
      { label: 'W9–10', fullLabel: 'Weeks 9–10', requests: 2_780_000 },
      { label: 'W11–12', fullLabel: 'Weeks 11–12', requests: 2_520_000 },
    ],
  },
  '1y': {
    id: '1y',
    shortLabel: '1Y',
    rangeLabel: 'Last 12 months',
    chartDescription: 'Monthly gateway volume across the last 12 months',
    uptime: '99.95%',
    metrics: [
      {
        id: 'revenue',
        title: 'Net Revenue',
        value: '$982.4K',
        delta: { value: '+41.2%', trend: 'up', label: 'vs prior year' },
      },
      {
        id: 'subscriptions',
        title: 'Active Subscriptions',
        value: '2,045',
        delta: { value: '+48.5%', trend: 'up', label: 'vs prior year' },
      },
      {
        id: 'latency',
        title: 'P99 Latency',
        value: '22.6 ms',
        delta: { value: '-11.4 ms', trend: 'neutral', label: 'faster vs prior year' },
      },
      {
        id: 'retention',
        title: 'Net Retention',
        value: '99.6%',
        delta: { value: '+0.8%', trend: 'up', label: 'vs prior year' },
      },
    ],
    series: [
      { label: 'Jan', fullLabel: 'January', requests: 3_900_000 },
      { label: 'Feb', fullLabel: 'February', requests: 4_100_000 },
      { label: 'Mar', fullLabel: 'March', requests: 4_450_000 },
      { label: 'Apr', fullLabel: 'April', requests: 4_600_000 },
      { label: 'May', fullLabel: 'May', requests: 4_850_000 },
      { label: 'Jun', fullLabel: 'June', requests: 4_700_000 },
      { label: 'Jul', fullLabel: 'July', requests: 5_050_000 },
      { label: 'Aug', fullLabel: 'August', requests: 5_200_000 },
      { label: 'Sep', fullLabel: 'September', requests: 4_950_000 },
      { label: 'Oct', fullLabel: 'October', requests: 5_350_000 },
      { label: 'Nov', fullLabel: 'November', requests: 5_650_000 },
      { label: 'Dec', fullLabel: 'December', requests: 5_400_000 },
    ],
  },
};

export const ACTIVITY_FEED: ActivityItem[] = [
  {
    id: 'backup',
    title: 'Database backup completed',
    description: 'Snapshot stored to S3 us-east-1 replica.',
    time: '12m ago',
    category: 'event',
    severity: 'success',
  },
  {
    id: 'cpu-node-03',
    title: 'High CPU on Node-03',
    description: 'Usage exceeded 85% threshold for 5 minutes.',
    time: '44m ago',
    category: 'alert',
    severity: 'warning',
  },
  {
    id: 'seat-expansion',
    title: 'Enterprise seat expansion',
    description: 'Acme Corp added 120 licenses on annual plan.',
    time: '2h ago',
    category: 'event',
    severity: 'info',
  },
  {
    id: 'rate-limit-spike',
    title: 'Rate limit spike on /v2/search',
    description: 'Burst traffic auto-throttled on eu-west-1 edge.',
    time: '4h ago',
    category: 'alert',
    severity: 'warning',
  },
  {
    id: 'edge-deploy',
    title: 'Zero-downtime deploy v2.14.0',
    description: 'Production edge cache invalidated smoothly.',
    time: '5h ago',
    category: 'event',
    severity: 'success',
  },
];

const EXACT_NUMBER_FORMATTER = new Intl.NumberFormat('en-US');
const COMPACT_NUMBER_FORMATTER = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

export function formatRequestCount(value: number): string {
  return EXACT_NUMBER_FORMATTER.format(value);
}

export function getVolumeSummary(series: VolumePoint[]) {
  const total = series.reduce((sum, point) => sum + point.requests, 0);
  const peak = series.reduce(
    (highest, point) => (point.requests > highest.requests ? point : highest),
    series[0]
  );

  return {
    total,
    totalCompact: COMPACT_NUMBER_FORMATTER.format(total),
    peak,
  };
}

export function filterActivities(items: ActivityItem[], filter: ActivityFilter): ActivityItem[] {
  if (filter === 'all') return items;
  if (filter === 'alerts') return items.filter((item) => item.category === 'alert');
  return [];
}

export const DASHBOARD_RECIPE = `const [timeframe, setTimeframe] = useState<Timeframe>('30d');
const dataset = DASHBOARD_DATASETS[timeframe];
const { totalCompact, peak } = getVolumeSummary(dataset.series);

// One timeframe controls KPI cards, chart series, summary, and ChartA11yTable.
<SegmentedControl
  type="single"
  value={timeframe}
  onValueChange={(next) => next && setTimeframe(next as Timeframe)}
  aria-label="Metric timeframe"
>
  <SegmentedControlItem value="7d">7D</SegmentedControlItem>
  <SegmentedControlItem value="30d">30D</SegmentedControlItem>
</SegmentedControl>

<ChartA11yTable
  caption={\`Request volume (\${dataset.rangeLabel})\`}
  columns={[
    { key: 'period', header: 'Period' },
    { key: 'requests', header: 'Requests' },
  ]}
  rows={dataset.series.map((point) => ({
    period: point.fullLabel,
    requests: formatRequestCount(point.requests),
  }))}
/>
<div aria-hidden="true">
  <BarChartComponent
    data={dataset.series.map((point) => ({ label: point.label, Requests: point.requests }))}
    dataKey="Requests"
    xKey="label"
    showLegend={false}
    className="aspect-auto h-[260px] rounded-none border-0 bg-transparent p-0"
  />
</div>`;

export const DASHBOARD_A11Y_NOTES = [
  {
    term: 'Timeframe & filters',
    meaning:
      'Both SegmentedControl groups use roving tabindex: Tab enters the active choice, arrow keys move focus between options, and Space or Enter activates the focused option.',
  },
  {
    term: 'Chart data table',
    meaning:
      'ChartA11yTable mirrors the active timeframe series in a visually hidden table so screen readers can inspect every bucket.',
  },
  {
    term: 'Live status',
    meaning:
      'An always-mounted role="status" region announces timeframe switches, refresh progress, and activity filter counts.',
  },
  {
    term: 'Reduced motion',
    meaning:
      'The refresh icon stops spinning when prefers-reduced-motion is enabled while the disabled button and skeletons still signal loading.',
  },
] as const;
