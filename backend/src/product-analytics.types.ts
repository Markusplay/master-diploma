export interface GraphqlContext {
  authHeader?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
  role: string;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface DateRangeInput {
  startDate: string;
  endDate: string;
}

export interface RecommendationStatusInput {
  id: string;
  status: string;
  locale?: string;
}

export interface RecommendationEvidence {
  label: string;
  value: string;
  tone?: string;
}

export interface RecommendationPayload {
  id: string;
  type: string;
  title: string;
  reason: string;
  action: string;
  impact: string;
  relatedKpi: string;
  evidence: RecommendationEvidence[];
  category: string;
  severity: string;
  confidence: number;
  status: string;
  conditions?: Array<{
    metric: string;
    numerator: number | null;
    denominator: number;
    value: number | null;
    unit: 'percent';
    operator: '<';
    threshold: number;
    triggered: boolean;
  }>;
  provenance?: {
    source: string;
    importId: string;
    date: string;
    timezone: string;
  };
}

export interface ExportReportInput {
  id: string;
  format: string;
}
