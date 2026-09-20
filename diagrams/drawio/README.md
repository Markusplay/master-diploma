# ProductPulse diagrams

The `.drawio` files in this directory contain uncompressed draw.io XML and can be opened directly in diagrams.net or the draw.io desktop application. All diagrams use a monochrome black-and-white style suitable for a thesis. Every diagram is fitted to one ISO A3 landscape page (420 × 297 mm) and includes the actual border and title block from the supplied `Bach A3.drawio` horizontal template. Diagram content is constrained to the printable field above the title block. Orthogonal connectors use separate attachment ports and explicit obstacle-avoiding waypoints; unavoidable crossings are displayed with line jumps instead of visually merging the arrows.

For printing, export from draw.io as PDF with **Crop** disabled and choose A3 landscape in the print dialog. The combined file contains eighteen A3 pages; each individual file contains the same page separately.

## Files and thesis placement

| File | Purpose | Suggested thesis figure |
| --- | --- | --- |
| `01-actors.drawio` | System actors and their goals | Figure 3.1 |
| `02-use-case.drawio` | UML use case diagram | Figure 3.2 |
| `03-system-architecture.drawio` | Overall client-server architecture | Figure 3.3 |
| `04-logical-er.drawio` | Logical ER model with derived Recommendation object | Figure 3.6 |
| `05-postgresql-schema.drawio` | Physical PostgreSQL schema from Prisma | Figure 5.4 or appendix |
| `06-dfd-level-1.drawio` | Level 1 data-flow diagram | Section 3 or appendix |
| `07-technical-layers.drawio` | Layered implementation structure | Figure 5.1 |
| `08-backend-components.drawio` | NestJS server components | Figure 5.2 |
| `09-forecasting-sequence.drawio` | Forecasting sequence | Figure 5.5 |
| `10-recommendation-activity.drawio` | Recommendation activity/algorithm | Figure 5.7 |
| `11-frontend-components.drawio` | React client structure | Figure 5.10 |
| `12-deployment.drawio` | Current local deployment | Appendix or implementation section |
| `13-c4-container.drawio` | Formal C4 container view | Architecture section or appendix |
| `14-backend-class-diagram.drawio` | UML class diagram based on actual NestJS classes | Implementation section or appendix |
| `15-package-diagram.drawio` | UML package/dependency diagram for the monorepo | Implementation section |
| `16-recommendation-state-machine.drawio` | Recommendation status lifecycle | Recommendation module section |
| `17-report-export-sequence.drawio` | Sequence diagram for PDF/CSV/XLSX export | Export section |
| `18-bpmn-analytics-decision-cycle.drawio` | BPMN-style end-to-end analytics decision process | Design section or appendix |
| `productpulse-all-diagrams.drawio` | All eighteen pages in one draw.io file | Working master file |

## Accuracy notes

- The physical schema follows `backend/prisma/schema.prisma`. The current eight tables have no foreign keys.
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
