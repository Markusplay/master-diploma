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
}

export interface RecommendationVariable {
  key: string;
  value: string;
}

export interface RecommendationEvidence {
  labelKey: string;
  value: string;
  tone?: string;
}

export interface RecommendationPayload {
  id: string;
  type: string;
  titleKey: string;
  reasonKey: string;
  actionKey: string;
  impactKey: string;
  relatedKpiKey: string;
  variables: RecommendationVariable[];
  evidence: RecommendationEvidence[];
  category: string;
  severity: string;
  confidence: number;
  status: string;
}

export interface ExportReportInput {
  id: string;
  format: string;
}
