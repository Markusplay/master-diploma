# ProductPulse diagrams

The thirteen editable sheets are included individually and together in `productpulse-all-diagrams.drawio`. Each sheet uses the landscape frame from the supplied master’s template `A3 mstr.drawio`. To print the drawings, export the whole A3 page (420 × 297 mm) at 100% with cropping disabled.

## Thesis appendices

| Appendix | Source |
| --- | --- |
| А | `08-backend-components.drawio` |
| Б | `14-backend-class-diagram.drawio` |
| В | `10-recommendation-activity.drawio` |
| Г | `16-recommendation-state-machine.drawio` |
| Д | `02-use-case.drawio` |
| Е | `03-system-architecture.drawio` |
| Ж | `05-postgresql-schema.drawio` |
| И | `17-report-export-sequence.drawio` |

The other five pages document actors, the logical data model, technical layers, containers and the analytical decision process. They are supplementary repository diagrams.

## Accuracy notes

- The physical schema follows `backend/prisma/schema.prisma`. Daily GA4 audience rows reference their owning user/property pair in `ga4_properties`; the separate CSV tables retain their cohort fields.
- `Recommendation` is derived at runtime and is not a database table. Only `RecommendationState` is persisted.
- The actual `recommendation_states` columns are `id`, `type`, `status`, and `updated_at`.
- The current frontend locales are Ukrainian and English.
- The current Docker Compose file runs PostgreSQL only; frontend and backend are local pnpm processes.
- Forecasts are calculated on demand and are not stored in PostgreSQL.
- The current recommendation engine uses two rules: activation friction and feature retention risk.

## KPI Library references for the added diagram types

The additional diagram types were selected after reviewing examples and graphical-material lists in specialty 126 theses from the KPI electronic archive:

- Danyliuk, 2024: C4 model — https://ela.kpi.ua/handle/123456789/72905
- Yermak, 2024: activity, class, component, package, sequence, state, use case, and structural diagrams — https://ela.kpi.ua/bitstreams/dce452a9-7276-49be-b9b0-69a94c3b7469/download
- Gunawardana, 2024: activity, data flow, deployment, state, sequence, and class diagrams — https://ela.kpi.ua/bitstreams/d94704bf-1f7b-46fc-ab44-98269be18f85/download
- Kohulko, 2018: class, component, sequence, and deployment diagrams — https://ela.kpi.ua/handle/123456789/26184
- Popenkov, 2021: BPMN-based business-process modeling — https://ela.kpi.ua/handle/123456789/56979
- Biei, 2018: structural, sequence, use case, and system algorithm diagrams — https://ela.kpi.ua/handle/123456789/25514

To rebuild the files after code changes, run `scripts/build_drawio_diagrams.py` with the bundled Python runtime.
