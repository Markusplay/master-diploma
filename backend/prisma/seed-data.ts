export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  avatarInitials: string;
}

export const users: User[] = [
  {
    id: 'usr-admin',
    name: 'Marta Kovalenko',
    email: 'admin@analytics.local',
    role: 'Admin',
    createdAt: '2025-09-01',
    avatarInitials: 'MK',
  },
  {
    id: 'usr-pm',
    name: 'Denys Petrenko',
    email: 'pm@analytics.local',
    role: 'Product Manager',
    createdAt: '2025-10-11',
    avatarInitials: 'DP',
  },
  {
    id: 'usr-analyst',
    name: 'Olena Marchenko',
    email: 'analyst@analytics.local',
    role: 'Analyst',
    createdAt: '2025-11-04',
    avatarInitials: 'OM',
  },
];

const kpis = [
  {
    id: 'dau',
    label: 'DAU',
    value: '12,000',
    rawValue: 12000,
    delta: 8.2,
    comparison: 'vs 11,090 previous period',
    trend: [9700, 10120, 10500, 11080, 11320, 11800, 12000],
    status: 'Good',
    format: 'number',
  },
  {
    id: 'activation',
    label: 'Activation Rate',
    value: '58.4%',
    rawValue: 58.4,
    delta: -3.2,
    comparison: 'signup to key action',
    trend: [63.2, 62.8, 61.1, 60.2, 59.6, 58.9, 58.4],
    status: 'Warning',
    format: 'percent',
  },
  {
    id: 'retention',
    label: 'Retention Rate',
    value: '42.7%',
    rawValue: 42.7,
    delta: 3.4,
    comparison: 'month 1 retention',
    trend: [36.8, 37.6, 39.1, 39.9, 41.2, 41.9, 42.7],
    status: 'Good',
    format: 'percent',
  },
  {
    id: 'mrr',
    label: 'MRR',
    value: '$120K',
    rawValue: 120000,
    delta: 11.4,
    comparison: 'monthly recurring revenue',
    trend: [91000, 96500, 101200, 107000, 111600, 116800, 120000],
    status: 'Good',
    format: 'currency',
  },
  {
    id: 'arr',
    label: 'ARR',
    value: '$1.44M',
    rawValue: 1440000,
    delta: 11.4,
    comparison: 'annual run rate',
    trend: [1092000, 1158000, 1214400, 1284000, 1339200, 1401600, 1440000],
    status: 'Good',
    format: 'currency',
  },
  {
    id: 'ltv',
    label: 'LTV',
    value: '$520',
    rawValue: 520,
    delta: 7.7,
    comparison: 'customer lifetime value',
    trend: [430, 448, 461, 486, 497, 509, 520],
    status: 'Good',
    format: 'currency',
  },
];

const activeUsersTrend = [
  { date: 'Jan', dau: 8700, wau: 24100, mau: 43100 },
  { date: 'Feb', dau: 9100, wau: 25800, mau: 44400 },
  { date: 'Mar', dau: 9700, wau: 27600, mau: 45900 },
  { date: 'Apr', dau: 10400, wau: 29100, mau: 46800 },
  { date: 'May', dau: 11200, wau: 30900, mau: 48200 },
  { date: 'Jun', dau: 12000, wau: 32400, mau: 50000 },
];

const revenueTrend = [
  { date: 'Jan', mrr: 91000, arr: 1092000 },
  { date: 'Feb', mrr: 96500, arr: 1158000 },
  { date: 'Mar', mrr: 101200, arr: 1214400 },
  { date: 'Apr', mrr: 107000, arr: 1284000 },
  { date: 'May', mrr: 116800, arr: 1401600 },
  { date: 'Jun', mrr: 120000, arr: 1440000 },
];

const retentionTrend = [
  { date: 'Jan', day1: 68, day7: 43, day30: 31, day90: 21 },
  { date: 'Feb', day1: 69, day7: 45, day30: 32, day90: 22 },
  { date: 'Mar', day1: 71, day7: 47, day30: 34, day90: 24 },
  { date: 'Apr', day1: 72, day7: 49, day30: 36, day90: 25 },
  { date: 'May', day1: 74, day7: 51, day30: 39, day90: 27 },
  { date: 'Jun', day1: 75, day7: 53, day30: 42, day90: 29 },
];

export const overviewDashboard = {
  kpis,
  health: {
    score: 82,
    level: 'Good',
    dimensions: [
      { label: 'Retention', score: 78, weight: 0.25, value: '42.7%' },
      { label: 'Activation', score: 66, weight: 0.2, value: '58.4%' },
      { label: 'Revenue', score: 91, weight: 0.25, value: '$120K MRR' },
      { label: 'Growth', score: 86, weight: 0.15, value: '+11.4%' },
      { label: 'Engagement', score: 88, weight: 0.15, value: '24% stickiness' },
    ],
  },
  activeUsersTrend,
  revenueTrend,
  productGrowthTrend: [
    { date: 'Jan', signups: 6900, activated: 3650, paid: 980 },
    { date: 'Feb', signups: 7300, activated: 3970, paid: 1100 },
    { date: 'Mar', signups: 7900, activated: 4440, paid: 1250 },
    { date: 'Apr', signups: 8200, activated: 4730, paid: 1380 },
    { date: 'May', signups: 8700, activated: 5040, paid: 1550 },
    { date: 'Jun', signups: 9200, activated: 5370, paid: 1710 },
  ],
  retentionTrend,
  churnTrend: [
    { date: 'Jan', churn: 5.1 },
    { date: 'Feb', churn: 4.8 },
    { date: 'Mar', churn: 4.4 },
    { date: 'Apr', churn: 4.2 },
    { date: 'May', churn: 3.9 },
    { date: 'Jun', churn: 3.7 },
  ],
};

export const eventsAnalytics = {
  events: [
    {
      id: 'evt-1',
      name: 'page_view',
      type: 'Engagement',
      totalCount: 1240000,
      uniqueUsers: 48600,
      averagePerUser: 25.5,
      trend: 6.4,
    },
    {
      id: 'evt-2',
      name: 'signup',
      type: 'Acquisition',
      totalCount: 9200,
      uniqueUsers: 9100,
      averagePerUser: 1,
      trend: 4.2,
    },
    {
      id: 'evt-3',
      name: 'onboarding_completed',
      type: 'Activation',
      totalCount: 5370,
      uniqueUsers: 5320,
      averagePerUser: 1,
      trend: -3.1,
    },
    {
      id: 'evt-4',
      name: 'purchase_completed',
      type: 'Revenue',
      totalCount: 1710,
      uniqueUsers: 1640,
      averagePerUser: 1.04,
      trend: 11.4,
    },
  ],
  frequency: [
    { date: 'Mon', events: 178000, uniqueUsers: 11800 },
    { date: 'Tue', events: 190000, uniqueUsers: 12100 },
    { date: 'Wed', events: 204000, uniqueUsers: 12750 },
    { date: 'Thu', events: 196000, uniqueUsers: 12320 },
    { date: 'Fri', events: 221000, uniqueUsers: 13080 },
  ],
  topEvents: [
    { date: 'page_view', count: 1240000 },
    { date: 'file_uploaded', count: 86400 },
    { date: 'share_clicked', count: 41200 },
    { date: 'invite_sent', count: 28400 },
  ],
  distribution: [
    { date: 'Engagement', value: 68 },
    { date: 'Activation', value: 14 },
    { date: 'Revenue', value: 8 },
    { date: 'Acquisition', value: 7 },
  ],
};

export const funnelAnalytics = {
  steps: [
    { id: 'visit', label: 'Visit', users: 118000, conversion: 100, dropOff: 0 },
    {
      id: 'signup',
      label: 'Signup',
      users: 9200,
      conversion: 7.8,
      dropOff: 92.2,
    },
    {
      id: 'onboarding',
      label: 'Onboarding',
      users: 5370,
      conversion: 58.4,
      dropOff: 41.6,
    },
    {
      id: 'purchase',
      label: 'Purchase',
      users: 1710,
      conversion: 35.5,
      dropOff: 64.5,
    },
  ],
  overallConversion: 0.62,
  insights: [
    'Signup to Activation conversion dropped by 12% for self-serve teams.',
    'Teams that invite a coworker during onboarding convert 2.4x better.',
    'Purchase drop-off is highest on the annual plan comparison step.',
  ],
};

export const retentionAnalytics = {
  headline: {
    retentionRate: 42.7,
    churnRate: 3.7,
    returningUsers: 21400,
  },
  curves: retentionTrend,
  cohorts: [
    { date: 'Week 0', newUsers: 100, returningUsers: 100 },
    { date: 'Week 1', newUsers: 62, returningUsers: 68 },
    { date: 'Week 2', newUsers: 48, returningUsers: 54 },
    { date: 'Week 3', newUsers: 39, returningUsers: 47 },
  ],
  churnReasons: [
    { date: 'Missing feature', value: 34 },
    { date: 'Budget', value: 22 },
    { date: 'Setup friction', value: 19 },
    { date: 'Low usage', value: 15 },
  ],
};

export const cohortRows = [
  {
    id: 'coh-jan',
    cohort: 'Jan 2026',
    source: 'Organic',
    plan: 'Free',
    users: 6400,
    week0: 100,
    week1: 62,
    week2: 51,
    week3: 44,
    week4: 39,
    month2: 31,
    month3: 24,
  },
  {
    id: 'coh-feb',
    cohort: 'Feb 2026',
    source: 'Google Ads',
    plan: 'Pro',
    users: 7200,
    week0: 100,
    week1: 68,
    week2: 55,
    week3: 49,
    week4: 43,
    month2: 35,
    month3: 28,
  },
  {
    id: 'coh-mar',
    cohort: 'Mar 2026',
    source: 'Product Hunt',
    plan: 'Free',
    users: 7900,
    week0: 100,
    week1: 71,
    week2: 58,
    week3: 51,
    week4: 45,
    month2: 37,
    month3: 30,
  },
];

export const segments = [
  {
    id: 'seg-new',
    segment: 'New Users',
    users: 9200,
    retention: 31,
    revenue: 18400,
    churn: 6.2,
    ltv: 180,
  },
  {
    id: 'seg-active',
    segment: 'Active Users',
    users: 32400,
    retention: 53,
    revenue: 64600,
    churn: 2.9,
    ltv: 540,
  },
  {
    id: 'seg-power',
    segment: 'Power Users',
    users: 5400,
    retention: 78,
    revenue: 44800,
    churn: 1.1,
    ltv: 1180,
  },
  {
    id: 'seg-enterprise',
    segment: 'Enterprise Users',
    users: 820,
    retention: 84,
    revenue: 51400,
    churn: 1.8,
    ltv: 2840,
  },
];

export const featureUsageAnalytics = {
  features: [
    {
      id: 'feat-ai',
      feature: 'AI Assistant',
      adoption: 38,
      engagement: 67,
      retention: 61,
      users: 19000,
      status: 'Warning',
    },
    {
      id: 'feat-export',
      feature: 'Export',
      adoption: 72,
      engagement: 44,
      retention: 53,
      users: 36000,
      status: 'Good',
    },
    {
      id: 'feat-collab',
      feature: 'Collaboration',
      adoption: 55,
      engagement: 71,
      retention: 69,
      users: 27500,
      status: 'Good',
    },
    {
      id: 'feat-notifications',
      feature: 'Notifications',
      adoption: 31,
      engagement: 29,
      retention: 34,
      users: 15500,
      status: 'Critical',
    },
  ],
  adoptionTrend: [
    {
      date: 'Jan',
      ai: 21,
      export: 63,
      collaboration: 42,
      sharing: 28,
      notifications: 22,
    },
    {
      date: 'Feb',
      ai: 24,
      export: 66,
      collaboration: 45,
      sharing: 31,
      notifications: 24,
    },
    {
      date: 'Mar',
      ai: 28,
      export: 68,
      collaboration: 49,
      sharing: 35,
      notifications: 26,
    },
    {
      date: 'Apr',
      ai: 31,
      export: 70,
      collaboration: 52,
      sharing: 38,
      notifications: 28,
    },
  ],
  popularity: [
    { date: 'Export', users: 36000 },
    { date: 'Collaboration', users: 27500 },
    { date: 'Dashboard Sharing', users: 21500 },
    { date: 'AI Assistant', users: 19000 },
  ],
  featureRetention: [
    { date: 'AI Assistant', retention: 61 },
    { date: 'Export', retention: 53 },
    { date: 'Collaboration', retention: 69 },
    { date: 'Notifications', retention: 34 },
  ],
};

export const experiments = [
  {
    id: 'exp-1',
    name: 'Onboarding Checklist Simplification',
    startDate: '2026-05-12',
    endDate: '2026-06-24',
    variantA: 'Current checklist',
    variantB: 'Three-step checklist',
    conversion: 12.8,
    confidence: 96,
    winner: 'Variant B',
    activationUplift: 14.2,
    revenueUplift: 4.6,
    retentionUplift: 6.1,
    status: 'Running',
  },
  {
    id: 'exp-2',
    name: 'Annual Plan Value Messaging',
    startDate: '2026-04-01',
    endDate: '2026-05-20',
    variantA: 'Savings headline',
    variantB: 'ROI calculator',
    conversion: 9.4,
    confidence: 92,
    winner: 'Variant B',
    activationUplift: 2.1,
    revenueUplift: 11.7,
    retentionUplift: 1.9,
    status: 'Completed',
  },
];

export const revenueAnalytics = {
  metrics: [
    ...kpis.filter((metric) => ['mrr', 'arr', 'ltv'].includes(metric.id)),
    {
      id: 'paying-users',
      label: 'Paying Users',
      value: '2,860',
      rawValue: 2860,
      delta: 9.1,
      comparison: 'vs 2,622 previous period',
      trend: [2120, 2290, 2410, 2570, 2740, 2860],
      status: 'Good',
      format: 'number',
    },
  ],
  growth: revenueTrend,
  bySegment: [
    { date: 'Enterprise', revenue: 51400 },
    { date: 'SMB', revenue: 38600 },
    { date: 'Startup', revenue: 21200 },
    { date: 'Education', revenue: 8800 },
  ],
  byPlan: [
    { date: 'Free to Pro', revenue: 18400 },
    { date: 'Pro', revenue: 43800 },
    { date: 'Team', revenue: 30600 },
    { date: 'Enterprise', revenue: 27200 },
  ],
  topSegments: [
    {
      id: 'rev-enterprise',
      segment: 'Enterprise Users',
      mrr: 51400,
      arr: 616800,
      arpu: 96,
      ltv: 2840,
      payingUsers: 535,
    },
    {
      id: 'rev-power',
      segment: 'Power Users',
      mrr: 44800,
      arr: 537600,
      arpu: 71,
      ltv: 1180,
      payingUsers: 631,
    },
  ],
};

export const reports = [
  {
    id: 'report-1',
    name: 'Executive Summary',
    type: 'Executive Summary',
    owner: 'Marta Kovalenko',
    updatedAt: '2026-06-17',
    status: 'Ready',
    preview:
      'Product health score is 82/100 with strong revenue growth and an activation risk in self-serve onboarding.',
  },
  {
    id: 'report-2',
    name: 'Product Performance',
    type: 'Product Performance',
    owner: 'Denys Petrenko',
    updatedAt: '2026-06-16',
    status: 'Scheduled',
    preview:
      'Feature adoption improved across collaboration, dashboard sharing, and exports.',
  },
];

export const settingsPayload = {
  general: {
    companyName: 'NovaSoft IT Company',
    workspaceName: 'Product Analytics Information System',
    timezone: 'Europe/Kyiv',
    currency: 'USD',
  },
  users: [
    {
      id: 'su-1',
      name: 'Marta Kovalenko',
      email: 'admin@analytics.local',
      role: 'Admin',
      status: 'Active',
    },
    {
      id: 'su-2',
      name: 'Denys Petrenko',
      email: 'pm@analytics.local',
      role: 'Product Manager',
      status: 'Active',
    },
    {
      id: 'su-3',
      name: 'Olena Marchenko',
      email: 'analyst@analytics.local',
      role: 'Analyst',
      status: 'Active',
    },
  ],
  roles: [
    {
      role: 'Admin',
      permissions: ['Manage users', 'Edit billing', 'Export reports'],
    },
    {
      role: 'Product Manager',
      permissions: [
        'View analytics',
        'Manage experiments',
        'Accept recommendations',
      ],
    },
    {
      role: 'Analyst',
      permissions: ['View analytics', 'Build reports', 'Export data'],
    },
  ],
  notificationRules: [
    { id: 'rule-1', name: 'Critical anomaly alerts', enabled: true },
    { id: 'rule-2', name: 'Weekly executive digest', enabled: true },
    { id: 'rule-3', name: 'Experiment confidence reached', enabled: true },
  ],
  kpiTargets: [
    { kpi: 'Activation Rate', target: '64%', owner: 'Product Manager' },
    { kpi: 'Churn Rate', target: '< 3.5%', owner: 'Analyst' },
    { kpi: 'MRR', target: '$135K', owner: 'Admin' },
  ],
};
