import type { RecommendationPayload } from './product-analytics.types';

export type RecommendationLocale = 'en' | 'uk' | 'es';

export interface LocalizedRecommendation {
  id: string;
  title: string;
  reason: string;
  action: string;
  impact: string;
  relatedKpi: string;
  category: string;
  severity: string;
  status: string;
  confidence: number;
  evidence: Array<{
    label: string;
    value: string;
  }>;
}

const dictionaries: Record<RecommendationLocale, Record<string, string>> = {
  en: {
    Activation: 'Activation',
    Acquisition: 'Acquisition',
    Retention: 'Retention',
    Revenue: 'Revenue',
    Engagement: 'Engagement',
    Forecast: 'Forecast',
    Anomaly: 'Anomaly',
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
    Critical: 'Critical',
    Open: 'Open',
    Accepted: 'Accepted',
    Rejected: 'Rejected',
    Done: 'Done',
    Ignored: 'Ignored',
    'recommendations.activationFriction.title': 'Reduce activation friction',
    'recommendations.activationFriction.reason':
      'Activation is {currentActivationRate} in {latestPeriod}, below the {targetActivationRate} target. The weakest funnel conversion is {weakestStep} at {weakestStepRate}.',
    'recommendations.activationFriction.action':
      'Analyze the weakest funnel step, simplify the onboarding path, improve first value delivery, and validate the change with an A/B test.',
    'recommendations.activationFriction.impact':
      'Expected activation lift of {activationLift} percentage points and stronger downstream retention.',
    'recommendations.featureRetentionRisk.title':
      'Improve {featureName} retention',
    'recommendations.featureRetentionRisk.reason':
      '{featureName} retention is {featureRetention}, below the {averageFeatureRetention} feature average by {retentionGap} percentage points while churn is {churnRate}.',
    'recommendations.featureRetentionRisk.action':
      'Review {featureName} defaults and usage triggers, reduce unnecessary prompts, add granular preferences, and monitor affected cohorts.',
    'recommendations.featureRetentionRisk.impact':
      'Expected churn reduction of {churnReduction} percentage points.',
    'recommendations.kpi.activationRate': 'Activation Rate',
    'recommendations.kpi.churnRate': 'Churn Rate',
    'recommendations.evidence.currentActivationRate': 'Current activation rate',
    'recommendations.evidence.targetActivationRate': 'Target activation rate',
    'recommendations.evidence.weakestStep': 'Weakest funnel step',
    'recommendations.evidence.weakestStepRate': 'Weakest step conversion',
    'recommendations.evidence.feature': 'Feature',
    'recommendations.evidence.featureRetention': 'Feature retention',
    'recommendations.evidence.averageFeatureRetention':
      'Average feature retention',
    'recommendations.evidence.churnRate': 'Churn rate',
    'recommendations.funnel.signupToActivation': 'Signup to activation',
    'recommendations.funnel.activationToPaid': 'Activation to paid',
  },
  uk: {
    Activation: 'Активація',
    Acquisition: 'Залучення',
    Retention: 'Утримання',
    Revenue: 'Дохід',
    Engagement: 'Залученість',
    Forecast: 'Прогноз',
    Anomaly: 'Аномалія',
    Low: 'Низький',
    Medium: 'Середній',
    High: 'Високий',
    Critical: 'Критично',
    Open: 'Відкрито',
    Accepted: 'Прийнято',
    Rejected: 'Відхилено',
    Done: 'Виконано',
    Ignored: 'Проігноровано',
    'recommendations.activationFriction.title':
      'Зменшити тертя під час активації',
    'recommendations.activationFriction.reason':
      'Активація становить {currentActivationRate} за період {latestPeriod}, що нижче цілі {targetActivationRate}. Найслабша конверсія у воронці: {weakestStep} ({weakestStepRate}).',
    'recommendations.activationFriction.action':
      'Проаналізуй найслабший етап воронки, спрощуй шлях онбордингу, покращ перше отримання цінності та перевір зміну A/B тестом.',
    'recommendations.activationFriction.impact':
      'Очікуване зростання активації на {activationLift} процентного пункту та сильніше подальше утримання.',
    'recommendations.featureRetentionRisk.title':
      'Покращити утримання функції {featureName}',
    'recommendations.featureRetentionRisk.reason':
      'Утримання для {featureName} становить {featureRetention}, що на {retentionGap} процентного пункту нижче середнього рівня функцій {averageFeatureRetention}; відтік становить {churnRate}.',
    'recommendations.featureRetentionRisk.action':
      'Переглянь стандартні налаштування й тригери використання {featureName}, зменш зайві сповіщення, додай детальні налаштування та відстежуй відповідні когорти.',
    'recommendations.featureRetentionRisk.impact':
      'Очікуване зниження відтоку на {churnReduction} процентного пункту.',
    'recommendations.kpi.activationRate': 'Рівень активації',
    'recommendations.kpi.churnRate': 'Рівень відтоку',
    'recommendations.evidence.currentActivationRate':
      'Поточний рівень активації',
    'recommendations.evidence.targetActivationRate':
      'Цільовий рівень активації',
    'recommendations.evidence.weakestStep': 'Найслабший етап воронки',
    'recommendations.evidence.weakestStepRate': 'Конверсія найслабшого етапу',
    'recommendations.evidence.feature': 'Функція',
    'recommendations.evidence.featureRetention': 'Утримання функції',
    'recommendations.evidence.averageFeatureRetention':
      'Середнє утримання функцій',
    'recommendations.evidence.churnRate': 'Рівень відтоку',
    'recommendations.funnel.signupToActivation': 'Від реєстрації до активації',
    'recommendations.funnel.activationToPaid': 'Від активації до оплати',
  },
  es: {
    Activation: 'Activación',
    Acquisition: 'Adquisición',
    Retention: 'Retención',
    Revenue: 'Ingresos',
    Engagement: 'Interacción',
    Forecast: 'Pronóstico',
    Anomaly: 'Anomalía',
    Low: 'Bajo',
    Medium: 'Medio',
    High: 'Alto',
    Critical: 'Crítico',
    Open: 'Abierto',
    Accepted: 'Aceptado',
    Rejected: 'Rechazada',
    Done: 'Hecho',
    Ignored: 'Ignorado',
    'recommendations.activationFriction.title':
      'Reducir la fricción de activación',
    'recommendations.activationFriction.reason':
      'La activación es {currentActivationRate} en {latestPeriod}, por debajo del objetivo de {targetActivationRate}. La conversión más débil del embudo es {weakestStep} con {weakestStepRate}.',
    'recommendations.activationFriction.action':
      'Analiza el paso más débil del embudo, simplifica el onboarding, mejora la entrega del primer valor y valida el cambio con una prueba A/B.',
    'recommendations.activationFriction.impact':
      'Aumento esperado de activación de {activationLift} puntos porcentuales y mejor retención posterior.',
    'recommendations.featureRetentionRisk.title':
      'Mejorar la retención de {featureName}',
    'recommendations.featureRetentionRisk.reason':
      'La retención de {featureName} es {featureRetention}, {retentionGap} puntos porcentuales por debajo del promedio de funciones de {averageFeatureRetention}, mientras el abandono es {churnRate}.',
    'recommendations.featureRetentionRisk.action':
      'Revisa los valores predeterminados y disparadores de {featureName}, reduce avisos innecesarios, añade preferencias granulares y monitorea las cohortes afectadas.',
    'recommendations.featureRetentionRisk.impact':
      'Reducción esperada del abandono de {churnReduction} puntos porcentuales.',
    'recommendations.kpi.activationRate': 'Tasa de activación',
    'recommendations.kpi.churnRate': 'Tasa de abandono',
    'recommendations.evidence.currentActivationRate':
      'Tasa de activación actual',
    'recommendations.evidence.targetActivationRate':
      'Tasa de activación objetivo',
    'recommendations.evidence.weakestStep': 'Paso más débil del embudo',
    'recommendations.evidence.weakestStepRate': 'Conversión del paso más débil',
    'recommendations.evidence.feature': 'Función',
    'recommendations.evidence.featureRetention': 'Retención de la función',
    'recommendations.evidence.averageFeatureRetention':
      'Retención media de funciones',
    'recommendations.evidence.churnRate': 'Tasa de abandono',
    'recommendations.funnel.signupToActivation': 'Registro a activación',
    'recommendations.funnel.activationToPaid': 'Activación a pago',
  },
};

export function normalizeRecommendationLocale(
  locale?: string,
): RecommendationLocale {
  return locale === 'uk' || locale === 'es' ? locale : 'en';
}

export function localizeRecommendation(
  recommendation: RecommendationPayload,
  locale: RecommendationLocale,
): LocalizedRecommendation {
  const dictionary = dictionaries[locale];
  const variables = Object.fromEntries(
    recommendation.variables.map((variable) => [
      variable.key,
      translate(variable.value, dictionary, {}),
    ]),
  );

  return {
    id: recommendation.id,
    title: translate(recommendation.titleKey, dictionary, variables),
    reason: translate(recommendation.reasonKey, dictionary, variables),
    action: translate(recommendation.actionKey, dictionary, variables),
    impact: translate(recommendation.impactKey, dictionary, variables),
    relatedKpi: translate(recommendation.relatedKpiKey, dictionary, variables),
    category: translate(recommendation.category, dictionary, variables),
    severity: translate(recommendation.severity, dictionary, variables),
    status: translate(recommendation.status, dictionary, variables),
    confidence: recommendation.confidence,
    evidence: recommendation.evidence.map((item) => ({
      label: translate(item.labelKey, dictionary, variables),
      value: translate(item.value, dictionary, variables),
    })),
  };
}

function translate(
  key: string,
  dictionary: Record<string, string>,
  variables: Record<string, string>,
) {
  const template = dictionary[key] ?? dictionaries.en[key] ?? key;

  return template.replace(
    /\{\{?\s*([A-Za-z0-9_]+)\s*\}?\}/g,
    (_, name) => variables[String(name)] ?? '',
  );
}
