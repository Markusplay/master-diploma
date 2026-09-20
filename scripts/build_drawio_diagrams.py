from __future__ import annotations

import copy
import base64
import heapq
import re
import zlib
from datetime import datetime, timezone
from pathlib import Path
from xml.etree import ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "diagrams" / "drawio"

BLUE = "#000000"
BLUE_LIGHT = "#FFFFFF"
BLUE_PALE = "#FFFFFF"
TEAL = "#000000"
TEAL_LIGHT = "#FFFFFF"
GREEN = "#000000"
GREEN_LIGHT = "#FFFFFF"
ORANGE = "#000000"
ORANGE_LIGHT = "#FFFFFF"
PURPLE = "#000000"
PURPLE_LIGHT = "#FFFFFF"
RED = "#000000"
RED_LIGHT = "#FFFFFF"
GRAY = "#000000"
GRAY_LIGHT = "#FFFFFF"
GRAY_BORDER = "#000000"
TEXT = "#000000"

A3_WIDTH = 1654
A3_HEIGHT = 1169
A3_MARGIN = 24
A3_CONTENT_X = 95
A3_CONTENT_Y = 85
A3_CONTENT_WIDTH = 1520
A3_CONTENT_HEIGHT = 825

# Exact horizontal page from the user-provided "Bach A3.drawio" template.
# Stored as compressed XML so regenerated diagrams remain self-contained even
# when the original temporary attachment is no longer available.
A3_TEMPLATE_MODEL = (
    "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"
)


class Diagram:
    def __init__(self, name: str, width: int = 1800, height: int = 1100):
        self.name = name
        self.width = width
        self.height = height
        self.model = ET.Element(
            "mxGraphModel",
            {
                "dx": "1422",
                "dy": "794",
                "grid": "1",
                "gridSize": "10",
                "guides": "1",
                "tooltips": "1",
                "connect": "1",
                "arrows": "1",
                "fold": "1",
                "page": "1",
                "pageScale": "1",
                "pageWidth": str(width),
                "pageHeight": str(height),
                "math": "0",
                "shadow": "0",
                "background": "#FFFFFF",
            },
        )
        self.root = ET.SubElement(self.model, "root")
        ET.SubElement(self.root, "mxCell", {"id": "0"})
        ET.SubElement(self.root, "mxCell", {"id": "1", "parent": "0"})
        self.counter = 2

    def _id(self, prefix: str = "c") -> str:
        value = f"{prefix}{self.counter}"
        self.counter += 1
        return value

    def vertex(
        self,
        value: str,
        x: float,
        y: float,
        width: float,
        height: float,
        style: str,
        *,
        cell_id: str | None = None,
        parent: str = "1",
    ) -> str:
        cell_id = cell_id or self._id()
        cell = ET.SubElement(
            self.root,
            "mxCell",
            {
                "id": cell_id,
                "value": value,
                "style": style,
                "vertex": "1",
                "parent": parent,
            },
        )
        ET.SubElement(
            cell,
            "mxGeometry",
            {
                "x": str(x),
                "y": str(y),
                "width": str(width),
                "height": str(height),
                "as": "geometry",
            },
        )
        return cell_id

    def edge(
        self,
        source: str,
        target: str,
        value: str = "",
        *,
        dashed: bool = False,
        arrow: str = "block",
        start_arrow: str = "none",
        color: str = GRAY,
        width: float = 1.4,
        style_extra: str = "",
    ) -> str:
        style = (
            "edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;"
            f"html=1;endArrow={arrow};endFill=1;startArrow={start_arrow};"
            f"strokeWidth={width};strokeColor={color};fontColor={TEXT};fontSize=11;"
            f"labelBackgroundColor=#FFFFFF;{style_extra}"
        )
        if dashed:
            style += "dashed=1;dashPattern=6 4;"
        edge_id = self._id("e")
        cell = ET.SubElement(
            self.root,
            "mxCell",
            {
                "id": edge_id,
                "value": value,
                "style": style,
                "edge": "1",
                "parent": "1",
                "source": source,
                "target": target,
            },
        )
        ET.SubElement(cell, "mxGeometry", {"relative": "1", "as": "geometry"})
        return edge_id

    def point_edge(
        self,
        sx: float,
        sy: float,
        tx: float,
        ty: float,
        value: str,
        *,
        dashed: bool = False,
        arrow: str = "block",
        color: str = GRAY,
    ) -> str:
        style = (
            "edgeStyle=none;rounded=0;html=1;"
            f"endArrow={arrow};endFill=1;strokeColor={color};strokeWidth=1.4;"
            f"fontSize=11;fontColor={TEXT};labelBackgroundColor=#FFFFFF;"
        )
        if dashed:
            style += "dashed=1;dashPattern=5 4;"
        edge_id = self._id("m")
        cell = ET.SubElement(
            self.root,
            "mxCell",
            {
                "id": edge_id,
                "value": value,
                "style": style,
                "edge": "1",
                "parent": "1",
            },
        )
        geometry = ET.SubElement(cell, "mxGeometry", {"relative": "1", "as": "geometry"})
        ET.SubElement(geometry, "mxPoint", {"x": str(sx), "y": str(sy), "as": "sourcePoint"})
        ET.SubElement(geometry, "mxPoint", {"x": str(tx), "y": str(ty), "as": "targetPoint"})
        return edge_id

    def title(self, value: str, subtitle: str | None = None) -> None:
        self.vertex(
            f"<b>{value}</b>",
            40,
            20,
            self.width - 80,
            42,
            "text;html=1;align=center;verticalAlign=middle;whiteSpace=wrap;"
            f"fontSize=22;fontColor={BLUE};fontFamily=Arial;",
        )
        if subtitle:
            self.vertex(
                subtitle,
                80,
                62,
                self.width - 160,
                28,
                "text;html=1;align=center;verticalAlign=middle;whiteSpace=wrap;"
                f"fontSize=11;fontColor={GRAY};fontFamily=Arial;",
            )

    def rect(
        self,
        value: str,
        x: float,
        y: float,
        width: float,
        height: float,
        *,
        fill: str = "#FFFFFF",
        stroke: str = BLUE,
        rounded: bool = True,
        align: str = "center",
        valign: str = "middle",
        font_size: int = 13,
        font_color: str = TEXT,
        bold: bool = False,
        dashed: bool = False,
        extra: str = "",
    ) -> str:
        style = (
            f"rounded={1 if rounded else 0};whiteSpace=wrap;html=1;align={align};"
            f"verticalAlign={valign};fillColor={fill};strokeColor={stroke};strokeWidth=1.4;"
            f"fontSize={font_size};fontColor={font_color};fontFamily=Arial;spacing=8;"
        )
        if bold:
            style += "fontStyle=1;"
        if dashed:
            style += "dashed=1;dashPattern=6 4;"
        return self.vertex(value, x, y, width, height, style + extra)

    def boundary(
        self,
        label: str,
        x: float,
        y: float,
        width: float,
        height: float,
        *,
        stroke: str = BLUE,
        fill: str = "none",
        dashed: bool = False,
    ) -> str:
        style = (
            "rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;"
            f"fillColor={fill};strokeColor={stroke};strokeWidth=1.6;fontSize=15;"
            f"fontStyle=1;fontColor={stroke};fontFamily=Arial;spacingTop=10;spacingLeft=12;"
        )
        if dashed:
            style += "dashed=1;dashPattern=8 5;"
        return self.vertex(label, x, y, width, height, style)

    def actor(self, label: str, x: float, y: float, width: float = 120, height: float = 120) -> str:
        return self.vertex(
            label,
            x,
            y,
            width,
            height,
            "shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;"
            f"align=center;strokeColor={BLUE};fillColor=#FFFFFF;fontSize=12;fontColor={TEXT};"
            "fontFamily=Arial;",
        )

    def usecase(self, label: str, x: float, y: float, width: float = 235, height: float = 72) -> str:
        return self.vertex(
            label,
            x,
            y,
            width,
            height,
            "ellipse;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;"
            f"fillColor={BLUE_PALE};strokeColor={BLUE};strokeWidth=1.4;fontSize=12;"
            f"fontColor={TEXT};fontFamily=Arial;spacing=6;",
        )

    def datastore(self, label: str, x: float, y: float, width: float = 230, height: float = 92) -> str:
        return self.vertex(
            label,
            x,
            y,
            width,
            height,
            "shape=cylinder3;whiteSpace=wrap;html=1;boundedLbl=1;backgroundOutline=1;"
            f"fillColor={GREEN_LIGHT};strokeColor={GREEN};strokeWidth=1.5;fontSize=12;"
            f"fontColor={TEXT};fontFamily=Arial;spacingTop=14;",
        )

    def diamond(self, label: str, x: float, y: float, width: float = 180, height: float = 105) -> str:
        return self.vertex(
            label,
            x,
            y,
            width,
            height,
            "rhombus;whiteSpace=wrap;html=1;align=center;verticalAlign=middle;"
            f"fillColor={ORANGE_LIGHT};strokeColor={ORANGE};strokeWidth=1.5;fontSize=12;"
            f"fontColor={TEXT};fontFamily=Arial;spacing=6;",
        )

    def table(
        self,
        name: str,
        fields: list[str],
        x: float,
        y: float,
        width: float,
        *,
        header_fill: str = BLUE,
        row_height: int = 23,
    ) -> str:
        value = (
            "<div style='background:#ffffff;color:#000000;padding:7px 9px;"
            f"font-weight:bold;text-align:center;border-bottom:1px solid #000000'>{name}</div>"
            + "".join(f"<div style='padding:3px 8px'>{field}</div>" for field in fields)
        )
        height = 38 + row_height * len(fields)
        return self.vertex(
            value,
            x,
            y,
            width,
            height,
            "rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;overflow=hidden;"
            "fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=1.5;fontSize=11;"
            f"fontColor={TEXT};fontFamily=Consolas;spacing=0;",
        )


def actors_page() -> Diagram:
    d = Diagram("3.1 Актори системи", A3_WIDTH, A3_HEIGHT)
    d.title(
        "Актори інформаційної системи продуктової аналітики",
        "Ролі та їхні основні цілі в межах ProductPulse",
    )
    d.boundary("ProductPulse", 245, 105, 1360, 955)

    guest = d.actor("Гість", 45, 130)
    manager = d.actor("Продуктовий<br>менеджер", 45, 305)
    analyst = d.actor("Продуктовий<br>аналітик", 45, 490)
    lead = d.actor("Керівник<br>продукту", 45, 675)
    admin = d.actor("Адміністратор", 45, 860)

    authentication = d.rect(
        "<b>Автентифікація</b><br>вхід · реєстрація · відновлення доступу",
        330,
        145,
        430,
        90,
        fill=BLUE_LIGHT,
        stroke=BLUE,
    )
    overview = d.rect(
        "<b>Оцінювання стану продукту</b><br>KPI · health score · часові тренди",
        330,
        325,
        430,
        95,
        fill=TEAL_LIGHT,
        stroke=TEAL,
    )
    deep = d.rect(
        "<b>Поглиблена аналітика</b><br>події · воронки · retention · когорти<br>сегменти · функції · експерименти · дохід",
        330,
        510,
        720,
        105,
        fill=BLUE_PALE,
        stroke=BLUE,
    )
    decision = d.rect(
        "<b>Підтримка рішень</b><br>прогнози Holt-Winters · пояснювані рекомендації",
        900,
        325,
        500,
        95,
        fill=PURPLE_LIGHT,
        stroke=PURPLE,
    )
    reporting = d.rect(
        "<b>Звітування</b><br>перегляд звітів · експорт PDF / CSV / XLSX",
        330,
        695,
        600,
        95,
        fill=GREEN_LIGHT,
        stroke=GREEN,
    )
    settings = d.rect(
        "<b>Адміністрування</b><br>налаштування · демонстраційні сценарії даних",
        330,
        880,
        600,
        95,
        fill=ORANGE_LIGHT,
        stroke=ORANGE,
    )

    d.edge(guest, authentication, arrow="none")
    d.edge(manager, overview, arrow="none")
    d.edge(analyst, deep, arrow="none")
    d.edge(lead, reporting, arrow="none")
    d.edge(admin, settings, arrow="none")
    d.edge(overview, decision, "прогнози та рекомендації", dashed=True, arrow="open")
    d.rect(
        "Усі робочі ролі проходять автентифікацію. Менеджер, аналітик, керівник і адміністратор "
        "є спеціалізаціями авторизованого користувача; MVP застосовує спрощений контроль доступу.",
        330,
        1000,
        1070,
        42,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def use_case_page() -> Diagram:
    d = Diagram("3.2 Варіанти використання", A3_WIDTH, A3_HEIGHT)
    d.title("Діаграма варіантів використання ProductPulse")
    d.boundary("Інформаційна система ProductPulse", 230, 90, 1380, 1025)

    guest = d.actor("Гість", 35, 125)
    user = d.actor("Авторизований<br>користувач", 35, 395)
    admin = d.actor("Адміністратор", 35, 875)

    access = d.usecase("Керувати доступом", 315, 145, 250, 76)
    login = d.usecase("Увійти", 670, 115, 210, 66)
    register = d.usecase("Зареєструватися", 965, 115, 210, 66)
    forgot = d.usecase("Відновити доступ", 1260, 115, 210, 66)

    workspace = d.usecase("Працювати з продуктовою<br>аналітикою", 315, 395, 250, 82)
    overview = d.usecase("Переглянути оглядову<br>панель", 650, 275, 220, 70)
    analytics = d.usecase("Виконати поглиблений<br>аналіз", 945, 275, 220, 70)
    forecast = d.usecase("Прогнозувати KPI", 1240, 275, 220, 70)
    recommendations = d.usecase("Переглянути пояснювані<br>рекомендації", 650, 430, 220, 70)
    reports = d.usecase("Переглянути звіти", 945, 430, 220, 70)
    account = d.usecase("Налаштування та вихід", 1240, 430, 220, 70)

    events = d.usecase("Події та воронки", 620, 610, 220, 66)
    retention = d.usecase("Retention та когорти", 875, 610, 220, 66)
    segments = d.usecase("Сегменти та функції", 1130, 610, 220, 66)
    business = d.usecase("Експерименти та дохід", 1365, 610, 210, 66)
    date_range = d.usecase("Обрати період аналізу", 315, 590, 250, 66)
    status = d.usecase("Змінити статус<br>рекомендації", 620, 745, 220, 66)
    export = d.usecase("Експортувати<br>PDF / CSV / XLSX", 875, 745, 220, 66)
    seed = d.usecase("Застосувати демонстраційний<br>сценарій даних", 315, 900, 280, 76)

    d.edge(guest, access, arrow="none")
    d.edge(access, login, "«include»", dashed=True, arrow="open")
    d.edge(access, register, "«include»", dashed=True, arrow="open")
    d.edge(access, forgot, "«include»", dashed=True, arrow="open")
    d.edge(user, workspace, arrow="none")
    for case in [overview, analytics, forecast, recommendations, reports, account]:
        d.edge(workspace, case, "«include»", dashed=True, arrow="open")
    for case in [events, retention, segments, business]:
        d.edge(analytics, case, "«include»", dashed=True, arrow="open")
    d.edge(workspace, date_range, "«include»", dashed=True, arrow="open")
    d.edge(recommendations, status, "«include»", dashed=True, arrow="open")
    d.edge(reports, export, "«include»", dashed=True, arrow="open")
    d.edge(admin, seed, arrow="none")

    d.rect(
        "Продуктовий менеджер, аналітик і керівник успадковують сценарії авторизованого "
        "користувача. Демонстраційний сценарій оновлює аналітичний контекст.",
        665,
        945,
        800,
        48,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def architecture_page() -> Diagram:
    d = Diagram("3.3 Загальна архітектура", 1900, 1160)
    d.title(
        "Загальна архітектура інформаційної системи",
        "Клієнт-серверна модель з окремими аналітичними модулями",
    )

    d.boundary("Клієнтський застосунок · React + Vite", 175, 115, 1540, 235, stroke=BLUE)
    d.boundary("Серверний застосунок · NestJS", 175, 410, 1540, 455, stroke=TEAL)
    d.boundary("Сховище даних", 175, 930, 1540, 150, stroke=GREEN)

    user = d.actor("Користувач", 25, 165, 105, 105)
    ui = d.rect("<b>Сторінки та віджети</b><br>графіки · таблиці · картки KPI", 240, 175, 300, 100, fill=BLUE_LIGHT)
    router = d.rect("<b>Router + Auth Guard</b><br>локаль /uk або /en", 600, 175, 260, 100, fill=BLUE_PALE)
    cache = d.rect("<b>TanStack Query</b><br>хуки · кеш · refetch", 920, 175, 260, 100, fill=BLUE_PALE)
    api_client = d.rect("<b>API layer</b><br>Apollo Client + fetch", 1240, 175, 280, 100, fill=BLUE_LIGHT)
    local = d.datastore("localStorage<br>token · user · date range", 1560, 170, 130, 110)

    graphql = d.rect("<b>GraphQL /graphql</b><br>queries + mutations", 230, 470, 280, 90, fill=TEAL_LIGHT, stroke=TEAL)
    rest = d.rect("<b>REST controllers</b><br>reports · seed variants", 230, 660, 280, 90, fill=ORANGE_LIGHT, stroke=ORANGE)
    resolver = d.rect("ProductAnalyticsResolver", 590, 470, 290, 90, fill=TEAL_LIGHT, stroke=TEAL)
    product = d.rect("<b>ProductAnalyticsService</b><br>date range · aggregation · orchestration", 960, 455, 390, 115, fill="#FFFFFF", stroke=TEAL)
    forecast = d.rect("ForecastingService<br>+ ForecastingEngine", 590, 600, 290, 95, fill=PURPLE_LIGHT, stroke=PURPLE)
    recommend = d.rect("RecommendationEngineService<br>rules · evidence · ranking", 960, 610, 390, 95, fill=PURPLE_LIGHT, stroke=PURPLE)
    report = d.rect("ReportExportService<br>PDFKit · ExcelJS · CSV", 590, 745, 290, 90, fill=GREEN_LIGHT, stroke=GREEN)
    seed = d.rect("AdminSeedVariantsService<br>керовані сценарії даних", 960, 745, 390, 90, fill=ORANGE_LIGHT, stroke=ORANGE)
    prisma = d.rect("<b>PrismaService</b><br>ORM та транзакції", 1420, 570, 240, 110, fill=GREEN_LIGHT, stroke=GREEN)
    database = d.datastore("PostgreSQL 16<br>8 таблиць · JSONB + реляційні дані", 690, 955, 500, 100)

    d.edge(user, ui, arrow="none")
    d.edge(ui, router)
    d.edge(router, cache)
    d.edge(cache, api_client)
    d.edge(router, local, "читання токена / стану", dashed=True, arrow="open")
    d.edge(api_client, graphql, "HTTP · GraphQL · JSON")
    d.edge(api_client, rest, "HTTP · REST")
    d.edge(graphql, resolver)
    d.edge(resolver, product)
    d.edge(rest, report)
    d.edge(rest, seed)
    d.edge(product, forecast, "делегує прогнозування")
    d.edge(product, recommend, "формує контекст")
    d.edge(report, product, "отримує набір звіту", dashed=True, arrow="open")
    d.edge(product, prisma)
    d.edge(recommend, prisma, "стани рекомендацій")
    d.edge(report, prisma, "метадані звітів")
    d.edge(seed, prisma, "transaction")
    d.edge(prisma, database, "SQL")
    d.edge(report, user, "файл PDF / CSV / XLSX", dashed=True, arrow="open")
    d.rect(
        "Прогнози обчислюються на вимогу й не зберігаються. Рекомендаційний текст формується з KPI;"
        " у БД зберігається лише стан рекомендації.",
        1270,
        970,
        390,
        75,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def er_page() -> Diagram:
    d = Diagram("3.6 Логічна ER-модель", 1950, 1220)
    d.title(
        "Логічна ER-модель даних ProductPulse",
        "Пунктирні зв’язки є логічними залежностями домену, а не зовнішніми ключами поточної БД",
    )

    user = d.table(
        "User",
        ["PK id", "name", "UK email", "role", "createdAt", "avatarInitials"],
        70,
        170,
        275,
    )
    analytics = d.table(
        "AnalyticsDocument",
        ["PK key", "payload : JSON", "updatedAt", "містить overview / events / funnel / retention / featureUsage / revenue"],
        470,
        130,
        390,
        header_fill=TEAL,
        row_height=29,
    )
    cohort = d.table(
        "CohortRow",
        ["PK id", "cohort", "source", "plan", "users", "week0 … week4", "month2 … month3"],
        70,
        515,
        275,
        header_fill=TEAL,
    )
    segment = d.table(
        "SegmentMetric",
        ["PK id", "segment", "users", "retention", "revenue", "churn", "ltv"],
        470,
        515,
        300,
        header_fill=TEAL,
    )
    experiment = d.table(
        "ExperimentMetric",
        ["PK id", "name", "startDate / endDate", "variantA / variantB", "conversion / confidence", "winner", "activation / revenue / retention uplift", "status"],
        880,
        130,
        370,
        header_fill=TEAL,
        row_height=27,
    )
    state = d.table(
        "RecommendationState",
        ["PK id", "UK type", "status", "updatedAt", "зберігає дію, а не текст рекомендації"],
        1420,
        130,
        390,
        header_fill=PURPLE,
        row_height=27,
    )
    report = d.table(
        "Report",
        ["PK id", "name", "type", "owner : text", "updatedAt : text", "status", "preview"],
        920,
        560,
        330,
        header_fill=GREEN,
    )
    settings = d.table(
        "SettingsRecord",
        ["PK id", "general : JSON", "users : JSON", "roles : JSON", "notificationRules : JSON", "kpiTargets : JSON"],
        1420,
        560,
        390,
        header_fill=ORANGE,
    )
    recommendation = d.rect(
        "<b>Recommendation «derived»</b><br>type · title · reason · action · impact<br>relatedKpi · evidence · category · severity<br>confidence · status",
        1010,
        925,
        430,
        150,
        fill=PURPLE_LIGHT,
        stroke=PURPLE,
        dashed=True,
    )

    d.edge(user, report, "owner — текстове поле, не FK", dashed=True, arrow="open")
    d.edge(analytics, recommendation, "KPI та тренди", dashed=True, arrow="open", color=PURPLE)
    d.edge(state, recommendation, "статус за type", dashed=True, arrow="open", color=PURPLE)
    d.edge(recommendation, report, "включається до експорту", dashed=True, arrow="open", color=GREEN)
    d.edge(cohort, analytics, "аналітичний контекст", dashed=True, arrow="open", color=TEAL)
    d.edge(segment, analytics, "аналітичний контекст", dashed=True, arrow="open", color=TEAL)
    d.edge(experiment, analytics, "аналітичний контекст", dashed=True, arrow="open", color=TEAL)
    d.rect(
        "У поточній Prisma-схемі всі 8 таблиць фізично незалежні: зовнішні ключі відсутні."
        " Recommendation є обчислюваним доменним об’єктом, а не таблицею.",
        320,
        1095,
        1310,
        55,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def db_schema_page() -> Diagram:
    d = Diagram("Фізична схема PostgreSQL", 2200, 1370)
    d.title(
        "Фізична схема бази даних PostgreSQL",
        "Схема public, сформована з backend/prisma/schema.prisma",
    )
    d.boundary("PostgreSQL · schema public", 45, 95, 2110, 1190, stroke=GREEN)

    d.table(
        "users",
        [
            "PK id text NOT NULL",
            "name text NOT NULL",
            "UK email text NOT NULL",
            "role text NOT NULL",
            "created_at timestamp(3) NOT NULL",
            "avatar_initials text NOT NULL",
        ],
        90,
        160,
        390,
    )
    d.table(
        "analytics_documents",
        [
            "PK key text NOT NULL",
            "payload jsonb NOT NULL",
            "updated_at timestamp(3) NOT NULL",
        ],
        585,
        160,
        420,
        header_fill=TEAL,
    )
    d.table(
        "recommendation_states",
        [
            "PK id text NOT NULL",
            "UK type text NOT NULL",
            "status text NOT NULL",
            "updated_at timestamp(3) NOT NULL",
        ],
        1110,
        160,
        420,
        header_fill=PURPLE,
    )
    d.table(
        "reports",
        [
            "PK id text NOT NULL",
            "name text NOT NULL",
            "type text NOT NULL",
            "owner text NOT NULL",
            "updated_at text NOT NULL",
            "status text NOT NULL",
            "preview text NOT NULL",
        ],
        1635,
        160,
        420,
        header_fill=GREEN,
    )

    d.table(
        "cohort_rows",
        [
            "PK id text NOT NULL",
            "cohort text NOT NULL",
            "source text NOT NULL",
            "plan text NOT NULL",
            "users integer NOT NULL",
            "week0 double precision NOT NULL",
            "week1 double precision NOT NULL",
            "week2 double precision NOT NULL",
            "week3 double precision NOT NULL",
            "week4 double precision NOT NULL",
            "month2 double precision NOT NULL",
            "month3 double precision NOT NULL",
        ],
        90,
        565,
        390,
        header_fill=TEAL,
    )
    d.table(
        "segment_metrics",
        [
            "PK id text NOT NULL",
            "segment text NOT NULL",
            "users integer NOT NULL",
            "retention double precision NOT NULL",
            "revenue double precision NOT NULL",
            "churn double precision NOT NULL",
            "ltv double precision NOT NULL",
        ],
        585,
        565,
        420,
        header_fill=TEAL,
    )
    d.table(
        "experiment_metrics",
        [
            "PK id text NOT NULL",
            "name text NOT NULL",
            "start_date text NOT NULL",
            "end_date text NOT NULL",
            "variant_a text NOT NULL",
            "variant_b text NOT NULL",
            "conversion double precision NOT NULL",
            "confidence double precision NOT NULL",
            "winner text NOT NULL",
            "activation_uplift double precision NOT NULL",
            "revenue_uplift double precision NOT NULL",
            "retention_uplift double precision NOT NULL",
            "status text NOT NULL",
        ],
        1110,
        565,
        420,
        header_fill=TEAL,
    )
    d.table(
        "settings",
        [
            "PK id text NOT NULL",
            "general jsonb NOT NULL",
            "users jsonb NOT NULL",
            "roles jsonb NOT NULL",
            "notification_rules jsonb NOT NULL",
            "kpi_targets jsonb NOT NULL",
        ],
        1635,
        565,
        420,
        header_fill=ORANGE,
    )
    d.rect(
        "<b>Фізичні обмеження</b><br>• PRIMARY KEY у кожній таблиці<br>• UNIQUE: users.email, recommendation_states.type"
        "<br>• зовнішні ключі та реляційні зв’язки відсутні<br>• @updatedAt оновлюється Prisma на прикладному рівні",
        585,
        1080,
        945,
        135,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        align="left",
        valign="top",
        font_size=12,
    )
    return d


def dfd_page() -> Diagram:
    d = Diagram("DFD рівня 1", 2050, 1270)
    d.title(
        "Діаграма потоків даних DFD рівня 1",
        "Основні процеси, зовнішні сутності та сховища ProductPulse",
    )

    guest = d.rect("<b>Гість</b>", 45, 170, 190, 75, fill="#FFFFFF", stroke=BLUE, rounded=False)
    user = d.rect("<b>Авторизований<br>користувач</b>", 45, 500, 190, 85, fill="#FFFFFF", stroke=BLUE, rounded=False)
    admin = d.rect("<b>Адміністратор</b>", 45, 880, 190, 75, fill="#FFFFFF", stroke=ORANGE, rounded=False)
    download = d.rect("<b>Файлова система<br>користувача</b>", 1810, 935, 190, 85, fill="#FFFFFF", stroke=GREEN, rounded=False)

    p1 = d.rect("<b>1.0 Автентифікація</b><br>login · register · currentUser", 340, 150, 340, 105, fill=BLUE_LIGHT)
    p2 = d.rect("<b>2.0 Аналітичні запити</b><br>фільтрація періоду · KPI · таблиці", 340, 405, 340, 115, fill=TEAL_LIGHT, stroke=TEAL)
    p3 = d.rect("<b>3.0 Прогнозування</b><br>ряди KPI · Holt-Winters", 825, 250, 340, 105, fill=PURPLE_LIGHT, stroke=PURPLE)
    p4 = d.rect("<b>4.0 Рекомендації</b><br>правила · evidence · ranking · status", 825, 540, 340, 115, fill=PURPLE_LIGHT, stroke=PURPLE)
    p5 = d.rect("<b>5.0 Звітування</b><br>підготовка dataset · PDF / CSV / XLSX", 1310, 785, 355, 115, fill=GREEN_LIGHT, stroke=GREEN)
    p6 = d.rect("<b>6.0 Демонстраційні сценарії</b><br>валідація JSON · transaction · reset states", 340, 875, 380, 115, fill=ORANGE_LIGHT, stroke=ORANGE)

    d1 = d.datastore("D1 users", 1425, 125, 265, 95)
    d2 = d.datastore("D2 analytics_documents<br>агреговані JSONB", 1425, 280, 265, 105)
    d3 = d.datastore("D3 cohorts · segments<br>experiments", 1425, 445, 265, 105)
    d4 = d.datastore("D4 recommendation_states<br>reports · settings", 1425, 610, 265, 110)

    d.edge(guest, p1, "облікові дані / реєстраційні дані")
    d.edge(p1, guest, "токен + профіль / повідомлення", dashed=True, arrow="open")
    d.edge(p1, d1, "читання / створення користувача")
    d.edge(user, p2, "GraphQL query + dateRange")
    d.edge(p2, user, "KPI · графіки · таблиці", dashed=True, arrow="open")
    d.edge(p2, d2, "читання агрегатів")
    d.edge(p2, d3, "читання табличної аналітики")
    d.edge(p2, d4, "налаштування / звіти")
    d.edge(user, p3, "горизонт 7/14/30/90 днів")
    d.edge(p2, p3, "відфільтровані часові ряди")
    d.edge(p3, user, "ForecastMetric + межі + MAE/MAPE", dashed=True, arrow="open")
    d.edge(user, p4, "запит / новий status")
    d.edge(p2, p4, "overview + retention + feature usage")
    d.edge(p4, d4, "читання / upsert status")
    d.edge(p4, user, "семантичні рекомендації", dashed=True, arrow="open")
    d.edge(user, p5, "reportId + format + dateRange")
    d.edge(p2, p5, "набір аналітичних даних")
    d.edge(p4, p5, "рекомендації")
    d.edge(p5, d4, "метадані звіту")
    d.edge(p5, download, "бінарний файл")
    d.edge(admin, p6, "variantId")
    d.edge(p6, d2, "upsert документів")
    d.edge(p6, d3, "replace rows")
    d.edge(p6, d4, "replace reports / delete states")
    d.edge(p6, admin, "підтвердження + опис сценарію", dashed=True, arrow="open")
    return d


def backend_page() -> Diagram:
    d = Diagram("5.2 Серверні компоненти", 1900, 1150)
    d.title("Структура серверної частини NestJS")

    d.boundary("Транспортний рівень", 70, 115, 1760, 175, stroke=BLUE)
    d.boundary("Прикладні та доменні сервіси", 70, 350, 1760, 430, stroke=TEAL)
    d.boundary("Доступ до даних та інфраструктура", 70, 845, 1760, 210, stroke=GREEN)

    resolver = d.rect("ProductAnalyticsResolver<br><small>GraphQL queries / mutations</small>", 160, 170, 390, 75, fill=BLUE_LIGHT)
    reports = d.rect("ReportsController<br><small>GET /reports/:id/export</small>", 755, 170, 390, 75, fill=GREEN_LIGHT, stroke=GREEN)
    seed_controller = d.rect("AdminSeedVariantsController<br><small>GET / POST /admin/seed-variants</small>", 1350, 170, 390, 75, fill=ORANGE_LIGHT, stroke=ORANGE)

    product = d.rect("<b>ProductAnalyticsService</b><br>агрегація · dateRange · auth · orchestration", 160, 425, 430, 110, fill=TEAL_LIGHT, stroke=TEAL)
    forecasting = d.rect("<b>ForecastingService</b><br>підготовка 8 часових рядів", 730, 400, 400, 95, fill=PURPLE_LIGHT, stroke=PURPLE)
    engine = d.rect("ForecastingEngine «interface»<br>HoltWintersForecastingEngine", 730, 595, 400, 100, fill="#FFFFFF", stroke=PURPLE)
    recommendation = d.rect("<b>RecommendationEngineService</b><br>правила · severity · confidence · evidence", 1290, 400, 450, 105, fill=PURPLE_LIGHT, stroke=PURPLE)
    export = d.rect("<b>ReportExportService</b><br>dataset · PDFKit · ExcelJS · CSV", 160, 620, 430, 100, fill=GREEN_LIGHT, stroke=GREEN)
    seed_service = d.rect("<b>AdminSeedVariantsService</b><br>валідація та транзакційне застосування JSON", 1290, 610, 450, 105, fill=ORANGE_LIGHT, stroke=ORANGE)

    prisma = d.rect("<b>PrismaService</b><br>PrismaClient · CRUD · transactions", 380, 900, 420, 105, fill=GREEN_LIGHT, stroke=GREEN)
    database = d.datastore("PostgreSQL 16<br>master_diploma", 1000, 900, 360, 105)
    files = d.rect("Seed variants JSON<br>backend/prisma/seed-variants", 1500, 900, 260, 105, fill=GRAY_LIGHT, stroke=GRAY_BORDER, dashed=True)

    d.edge(resolver, product)
    d.edge(reports, export)
    d.edge(seed_controller, seed_service)
    d.edge(product, forecasting)
    d.edge(forecasting, engine)
    d.edge(product, recommendation)
    d.edge(export, product, "повторне використання аналітики")
    for service in [product, recommendation, export, seed_service]:
        d.edge(service, prisma)
    d.edge(prisma, database, "SQL")
    d.edge(files, seed_service, "read + validate", dashed=True, arrow="open")
    d.rect(
        "AppModule зв’язує всі компоненти через dependency injection; GraphQL resolver і REST controllers"
        " не містять основної бізнес-логіки.",
        520,
        1065,
        900,
        45,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def forecasting_sequence_page() -> Diagram:
    d = Diagram("5.5 Послідовність прогнозування", 2100, 1300)
    d.title(
        "Діаграма послідовності формування прогнозу KPI",
        "ForecastingService + Holt-Winters Triple Exponential Smoothing",
    )

    headers = [
        ("Користувач", 80, BLUE),
        ("ForecastsPage", 330, BLUE),
        ("Query hook<br>+ cache", 580, BLUE),
        ("GraphQL<br>Resolver", 830, TEAL),
        ("ProductAnalytics<br>Service", 1080, TEAL),
        ("Forecasting<br>Service", 1330, PURPLE),
        ("Holt-Winters<br>Engine", 1580, PURPLE),
        ("Prisma +<br>PostgreSQL", 1830, GREEN),
    ]
    centers: list[float] = []
    for label, x, color in headers:
        d.rect(label, x, 120, 190, 70, fill="#FFFFFF", stroke=color, rounded=False, bold=True)
        center = x + 95
        centers.append(center)
        d.vertex(
            "",
            center - 1,
            190,
            2,
            990,
            f"shape=line;direction=south;strokeColor={GRAY_BORDER};strokeWidth=1;dashed=1;dashPattern=4 4;",
        )

    y = 245
    step = 74

    def msg(a: int, b: int, text: str, *, dashed: bool = False, color: str = GRAY) -> None:
        nonlocal y
        if a == b:
            d.rect(
                text,
                centers[a] + 12,
                y - 22,
                215,
                44,
                fill=GRAY_LIGHT,
                stroke=color,
                font_size=10,
                align="left",
            )
        else:
            d.point_edge(
                centers[a],
                y,
                centers[b],
                y,
                text,
                dashed=dashed,
                arrow="open" if dashed else "block",
                color=color,
            )
        y += step

    msg(0, 1, "1. Обрати dateRange та горизонт 7 / 14 / 30 / 90")
    msg(1, 2, "2. useForecastsQuery(horizonDays)")
    msg(2, 3, "3. forecasts(dateRange, horizonDays)")
    msg(3, 4, "4. getForecasts(dateRange, horizonDays)")
    msg(4, 7, "5. Прочитати overview та revenue документи")
    msg(7, 4, "6. Агреговані KPI та часові точки", dashed=True, color=GREEN)
    msg(4, 5, "7. generateForecasts(context)")
    msg(5, 5, "8. Нормалізувати горизонт; сформувати 8 рядів")
    msg(5, 6, "9. forecast(metric, series, seasonLength=3)", color=PURPLE)
    msg(6, 6, "10. level + trend + seasonality; residuals; CI; MAE/MAPE")
    msg(6, 5, "11. EngineForecastResult", dashed=True, color=PURPLE)
    msg(5, 4, "12. ForecastMetric[]", dashed=True, color=PURPLE)
    msg(4, 3, "13. GraphQL response", dashed=True, color=TEAL)
    msg(3, 2, "14. JSON data", dashed=True, color=TEAL)
    msg(2, 1, "15. Cache by dateRange + horizon", dashed=True, color=BLUE)
    msg(1, 0, "16. Графік actual / forecast / lower / upper", dashed=True, color=BLUE)

    d.rect(
        "Прогноз не записується до PostgreSQL: кожен запит обчислює результат із поточного аналітичного контексту.",
        650,
        1200,
        800,
        48,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def recommendation_activity_page() -> Diagram:
    d = Diagram("5.7 Алгоритм рекомендацій", 1900, 1430)
    d.title("Алгоритм формування та опрацювання рекомендацій")

    start = d.vertex(
        "Початок",
        805,
        90,
        210,
        55,
        f"ellipse;whiteSpace=wrap;html=1;fillColor={BLUE};strokeColor={BLUE};fontColor=#FFFFFF;fontStyle=1;fontSize=13;",
    )
    load = d.rect("Отримати overview, retention та featureUsage", 655, 195, 510, 75, fill=TEAL_LIGHT, stroke=TEAL)
    states = d.rect("Прочитати RecommendationState та побудувати maps за id / type", 655, 320, 510, 75, fill=GREEN_LIGHT, stroke=GREEN)
    context = d.rect("Сформувати аналітичний контекст правил", 695, 445, 430, 70, fill=BLUE_LIGHT)
    rule = d.rect("Взяти наступне детерміноване правило", 690, 565, 440, 70, fill=PURPLE_LIGHT, stroke=PURPLE)
    fired = d.diamond("Умова правила<br>виконана?", 805, 690, 210, 120)
    build = d.rect(
        "Створити Recommendation:<br>type · evidence · severity · confidence · relatedKpi · status",
        1185,
        700,
        500,
        105,
        fill=PURPLE_LIGHT,
        stroke=PURPLE,
    )
    more = d.diamond("Є наступне<br>правило?", 805, 875, 210, 120)
    sort = d.rect("Відсортувати: severity rank ↓, confidence ↓", 650, 1050, 520, 75, fill=PURPLE_LIGHT, stroke=PURPLE)
    response = d.rect("Повернути семантичний список через GraphQL", 650, 1175, 520, 70, fill=TEAL_LIGHT, stroke=TEAL)
    localize = d.rect("Клієнт відображає локалізований текст українською або англійською", 95, 1175, 440, 80, fill=BLUE_LIGHT)
    action = d.diamond("Користувач змінює<br>статус?", 1280, 1148, 240, 125)
    upsert = d.rect("updateRecommendationStatus → upsert RecommendationState", 1235, 1320, 430, 65, fill=GREEN_LIGHT, stroke=GREEN)
    end = d.vertex(
        "Завершення",
        705,
        1330,
        250,
        55,
        f"ellipse;whiteSpace=wrap;html=1;fillColor={BLUE};strokeColor={BLUE};fontColor=#FFFFFF;fontStyle=1;fontSize=13;",
    )

    examples = d.rect(
        "<b>Умови двох поточних правил</b><br>• активація нижча за 62% або слабкий етап воронки<br>• низьке retention функції відносно середнього та високий churn",
        95,
        660,
        430,
        165,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        align="left",
        valign="top",
        font_size=11,
    )
    note = d.rect(
        "Локалізований title / reason / action / impact не зберігається у БД.",
        1240,
        900,
        430,
        60,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )

    d.edge(start, load)
    d.edge(load, states)
    d.edge(states, context)
    d.edge(context, rule)
    d.edge(rule, fired)
    d.edge(fired, build, "так", color=PURPLE)
    d.edge(fired, more, "ні")
    d.edge(build, more)
    d.edge(more, rule, "так", style_extra="exitX=0;exitY=0.5;entryX=0;entryY=0.5;")
    d.edge(more, sort, "ні")
    d.edge(sort, response)
    d.edge(response, localize, "Recommendation[]", color=BLUE)
    d.edge(response, action)
    d.edge(action, upsert, "так", color=GREEN)
    d.edge(action, end, "ні")
    d.edge(upsert, end, "оновити кеш", dashed=True, arrow="open", color=GREEN)
    d.edge(examples, rule, "конфігурація правил", dashed=True, arrow="open")
    return d


def frontend_page() -> Diagram:
    d = Diagram("5.10 Клієнтські компоненти", 1950, 1180)
    d.title("Структура клієнтської частини React")
    d.boundary("frontend/src", 55, 105, 1840, 965, stroke=BLUE)

    router = d.rect("<b>app/router.tsx</b><br>locale route · auth route · protected route", 110, 165, 390, 100, fill=BLUE_LIGHT)
    shell = d.rect("<b>AppShell</b><br>навігація · header · DateRangePicker", 595, 165, 360, 100, fill=BLUE_LIGHT)
    pages = d.rect(
        "<b>pages</b><br>Overview · Events · Funnels · Retention · Cohorts · Segments<br>Feature Usage · Experiments · Revenue · Forecasts · Recommendations<br>Reports · Settings · Seed Variants",
        1050,
        145,
        730,
        145,
        fill=BLUE_PALE,
    )

    widgets = d.rect("<b>widgets / shared/ui</b><br>ChartPanel · MetricCard · DataTable · states", 110, 385, 390, 105, fill="#FFFFFF", stroke=BLUE)
    query_hooks = d.rect("<b>shared/api/queries.ts</b><br>TanStack Query hooks · keys · optimistic status update", 595, 375, 460, 125, fill=TEAL_LIGHT, stroke=TEAL)
    api = d.rect("<b>product-analytics-api.ts</b><br>typed domain API functions", 1150, 390, 390, 95, fill=TEAL_LIGHT, stroke=TEAL)

    apollo = d.rect("<b>Apollo Client</b><br>GraphQL queries / mutations", 945, 610, 350, 95, fill=PURPLE_LIGHT, stroke=PURPLE)
    fetch = d.rect("<b>fetch</b><br>REST export / seed variants", 1390, 610, 350, 95, fill=ORANGE_LIGHT, stroke=ORANGE)
    stores = d.rect("<b>Zustand stores</b><br>auth token + user · dateRange", 110, 625, 390, 95, fill=GREEN_LIGHT, stroke=GREEN)
    i18n = d.rect("<b>i18next</b><br>uk / en · locale in route", 595, 625, 255, 95, fill=GREEN_LIGHT, stroke=GREEN)

    local = d.datastore("Browser localStorage<br>auth_token · user_data · persisted stores", 250, 850, 410, 105)
    graphql = d.rect("NestJS /graphql", 990, 850, 330, 85, fill=TEAL_LIGHT, stroke=TEAL)
    rest = d.rect("NestJS REST endpoints", 1430, 850, 330, 85, fill=ORANGE_LIGHT, stroke=ORANGE)

    d.edge(router, shell)
    d.edge(shell, pages)
    d.edge(pages, widgets)
    d.edge(pages, query_hooks)
    d.edge(query_hooks, api)
    d.edge(api, apollo)
    d.edge(api, fetch)
    d.edge(apollo, graphql, "HTTP JSON")
    d.edge(fetch, rest, "HTTP + Blob / JSON")
    d.edge(router, stores, "auth guard + locale")
    d.edge(shell, stores, "date range")
    d.edge(pages, i18n, "t(key)", dashed=True, arrow="open")
    d.edge(stores, local, "persist")
    d.edge(apollo, local, "Authorization: Bearer", dashed=True, arrow="open")
    d.rect(
        "Ключі кешу містять dateRange; зміна періоду ініціює повторний запит активної сторінки без повного перезавантаження SPA.",
        555,
        990,
        850,
        50,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def deployment_page() -> Diagram:
    d = Diagram("Діаграма розгортання", 1900, 1120)
    d.title(
        "Діаграма розгортання поточного локального середовища",
        "Фактична конфігурація репозиторію без вигаданого production-кластера",
    )

    user_device = d.boundary("Вузол: робоча станція користувача", 80, 130, 500, 660, stroke=BLUE)
    browser = d.rect("<b>Web browser</b><br>React SPA", 145, 210, 370, 105, fill=BLUE_LIGHT)
    storage = d.datastore("Browser storage<br>token · user · dateRange", 200, 395, 260, 105)
    download = d.rect("Завантажені звіти<br>PDF · CSV · XLSX", 175, 590, 310, 95, fill=GREEN_LIGHT, stroke=GREEN)

    app_node = d.boundary("Вузол: application host", 690, 130, 500, 660, stroke=TEAL)
    vite = d.rect("<b>Vite dev server</b><br>frontend · :5173", 755, 210, 370, 105, fill=BLUE_LIGHT)
    nest = d.rect("<b>Node.js + NestJS</b><br>backend · :4000", 755, 420, 370, 110, fill=TEAL_LIGHT, stroke=TEAL)
    env = d.rect("Environment<br>VITE_GRAPHQL_URL · DATABASE_URL · PORT", 755, 620, 370, 95, fill=GRAY_LIGHT, stroke=GRAY_BORDER, dashed=True)

    docker_node = d.boundary("Вузол: Docker Engine", 1300, 130, 500, 660, stroke=GREEN)
    postgres = d.rect("<b>postgres:16-alpine</b><br>container master-diploma-postgres<br>:5432", 1365, 250, 370, 130, fill=GREEN_LIGHT, stroke=GREEN)
    volume = d.datastore("Docker volume<br>postgres-data", 1420, 515, 260, 105)

    d.edge(browser, vite, "HTTP :5173")
    d.edge(browser, nest, "GraphQL + REST · HTTP :4000")
    d.edge(browser, storage, "localStorage", arrow="open")
    d.edge(nest, postgres, "Prisma · PostgreSQL protocol :5432")
    d.edge(postgres, volume, "persistent data")
    d.edge(nest, download, "Content-Disposition + binary stream", dashed=True, arrow="open")
    d.edge(env, vite, "configuration", dashed=True, arrow="open")
    d.edge(env, nest, "configuration", dashed=True, arrow="open")
    d.rect(
        "docker-compose.yml контейнеризує лише PostgreSQL. Frontend і backend у поточному репозиторії запускаються як локальні процеси pnpm.",
        420,
        875,
        1060,
        65,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=12,
    )
    return d


def technical_layers_page() -> Diagram:
    d = Diagram("5.1 Технологічні рівні", 1850, 1080)
    d.title("Загальна структура технологічної реалізації")

    layers = [
        ("1 · Інтерфейс користувача", "React pages · widgets · charts · tables · i18next", BLUE_LIGHT, BLUE),
        ("2 · Клієнтський стан і отримання даних", "TanStack Query · Zustand · Apollo Client · typed API functions", BLUE_PALE, BLUE),
        ("3 · Транспортні контракти", "GraphQL queries / mutations · REST export / admin commands", TEAL_LIGHT, TEAL),
        ("4 · Прикладні сервіси", "ProductAnalyticsService · ReportExportService · AdminSeedVariantsService", "#FFFFFF", TEAL),
        ("5 · Доменні аналітичні модулі", "ForecastingService + Holt-Winters · RecommendationEngineService", PURPLE_LIGHT, PURPLE),
        ("6 · Доступ до даних", "PrismaService · ORM · transactions", GREEN_LIGHT, GREEN),
        ("7 · Сховище", "PostgreSQL 16 · JSONB documents + relational tables", "#FFFFFF", GREEN),
    ]
    ids: list[str] = []
    y = 120
    for index, (name, details, fill, stroke) in enumerate(layers):
        x = 180 + index * 35
        width = 1490 - index * 70
        item = d.rect(
            f"<b>{name}</b><br>{details}",
            x,
            y,
            width,
            90,
            fill=fill,
            stroke=stroke,
            rounded=False,
            font_size=13,
        )
        ids.append(item)
        y += 125
    for upper, lower in zip(ids, ids[1:]):
        d.edge(upper, lower, "делегує вниз", color=GRAY)
    d.rect(
        "Кожен рівень має стабільний контракт; математичний engine можна замінити без зміни GraphQL-схеми та UI.",
        485,
        985,
        880,
        48,
        fill=GRAY_LIGHT,
        stroke=GRAY_BORDER,
        font_size=11,
    )
    return d


def c4_container_page() -> Diagram:
    d = Diagram("C4 Container", 1950, 1160)
    d.title(
        "C4 Container Diagram для ProductPulse",
        "Контейнери поточної реалізації та їхні технологічні контракти",
    )

    team = d.actor("Продуктова команда", 45, 210, 150, 125)
    admin = d.actor("Адміністратор", 45, 720, 150, 125)
    d.boundary("Software system: ProductPulse", 285, 105, 1360, 930)

    web = d.rect(
        "<b>Web application</b><br>[React · TypeScript · Vite]<br><br>"
        "Інтерфейс аналітики, локалізація, маршрути, кеш запитів і керування станом",
        385,
        190,
        470,
        180,
    )
    api = d.rect(
        "<b>API application</b><br>[NestJS · GraphQL · REST]<br><br>"
        "Бізнес-логіка, фільтрація періоду, прогнозування, рекомендації та експорт",
        1030,
        190,
        470,
        180,
    )
    database = d.datastore(
        "<b>Database</b><br>[PostgreSQL 16]<br>JSONB документи та 7 реляційних таблиць",
        750,
        540,
        390,
        145,
    )
    seed_files = d.rect(
        "<b>Seed variant files</b><br>[JSON]<br>П’ять керованих демонстраційних сценаріїв",
        385,
        790,
        420,
        125,
        dashed=True,
    )
    report_file = d.rect(
        "<b>Report file</b><br>[PDF / CSV / XLSX]",
        1720,
        360,
        190,
        100,
        rounded=False,
    )

    d.edge(team, web, "Використовує через HTTP")
    d.edge(admin, web, "Керує seed variants")
    d.edge(web, api, "GraphQL JSON / REST")
    d.edge(api, database, "Prisma ORM / SQL")
    d.edge(seed_files, api, "Читає та застосовує транзакційно", dashed=True, arrow="open")
    d.edge(api, report_file, "Повертає binary stream", dashed=True, arrow="open")
    d.edge(report_file, team, "Завантажує", dashed=True, arrow="open")
    d.rect(
        "Зовнішні SDK збору подій, Stripe, Segment, CRM і BI-платформи не входять до поточного MVP.",
        510,
        955,
        910,
        45,
        font_size=11,
    )
    return d


def backend_class_page() -> Diagram:
    d = Diagram("UML Class Diagram", 2300, 1450)
    d.title(
        "UML-діаграма основних класів серверної частини",
        "Класи та залежності відповідають backend/src",
    )

    def cls(name: str, fields: list[str], methods: list[str], x: int, y: int, w: int) -> str:
        value = (
            f"<div style='font-weight:bold;text-align:center;padding:7px;"
            f"border-bottom:1px solid #000000'>{name}</div>"
            + "".join(f"<div style='padding:2px 7px'>{field}</div>" for field in fields)
            + "<div style='border-top:1px solid #000000;margin-top:5px'></div>"
            + "".join(f"<div style='padding:2px 7px'>{method}</div>" for method in methods)
        )
        height = 48 + 25 * (len(fields) + len(methods))
        return d.vertex(
            value,
            x,
            y,
            w,
            height,
            "rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;overflow=hidden;"
            "fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=1.5;fontSize=11;"
            "fontColor=#000000;fontFamily=Consolas;spacing=0;",
        )

    resolver = cls(
        "ProductAnalyticsResolver",
        ["- productAnalyticsService"],
        [
            "+ overview(dateRange)",
            "+ forecasts(dateRange, horizonDays)",
            "+ recommendations()",
            "+ updateRecommendationStatus(id, status)",
            "+ login / register / currentUser",
        ],
        70,
        160,
        470,
    )
    product = cls(
        "ProductAnalyticsService",
        ["- prisma", "- forecastingService", "- recommendationEngine"],
        [
            "+ getOverview(dateRange)",
            "+ getEventsAnalytics(dateRange)",
            "+ getFunnelAnalytics(dateRange)",
            "+ getRetentionAnalytics(dateRange)",
            "+ getForecasts(dateRange, horizonDays)",
            "+ getRecommendations()",
            "+ updateRecommendationStatus(id, status)",
            "- getAnalyticsDocument(key)",
        ],
        760,
        130,
        540,
    )
    report = cls(
        "ReportExportService",
        ["- prisma", "- productAnalyticsService"],
        [
            "+ generateReportExport(id, format, dateRange)",
            "- getExportDataset(id, dateRange)",
            "- createPdf(data)",
            "- createCsv(data)",
            "- createXlsx(data)",
        ],
        1690,
        160,
        520,
    )
    forecasting = cls(
        "ForecastingService",
        ["- engine : ForecastingEngine"],
        ["+ generateForecasts(context) : ForecastMetric[]"],
        80,
        650,
        430,
    )
    engine = cls(
        "«interface» ForecastingEngine",
        ["+ name : string"],
        ["+ forecast(input) : EngineForecastResult"],
        650,
        650,
        440,
    )
    holt = cls(
        "HoltWintersForecastingEngine",
        ["+ name", "- alpha = 0.45", "- beta = 0.25", "- gamma = 0.20"],
        ["+ forecast(input)", "- smooth(values, seasonLength, ...)", "- confidenceScore(...)"],
        80,
        1030,
        500,
    )
    recommendation = cls(
        "RecommendationEngineService",
        [],
        [
            "+ generateRecommendations(input)",
            "- buildActivationFrictionRecommendation(...)",
            "- buildFeatureRetentionRiskRecommendation(...)",
        ],
        1210,
        650,
        520,
    )
    seed = cls(
        "AdminSeedVariantsService",
        ["- prisma"],
        ["+ listVariants()", "+ applyVariant(id)", "- readVariant(id)"],
        1790,
        650,
        430,
    )
    prisma = cls(
        "PrismaService",
        ["«extends PrismaClient»"],
        ["+ onModuleInit()", "+ $transaction(...)"],
        830,
        1110,
        430,
    )

    d.edge(resolver, product, "делегує")
    d.edge(report, product, "використовує")
    d.edge(product, forecasting, "агрегація")
    d.edge(product, recommendation, "контекст правил")
    d.edge(forecasting, engine, "dependency injection")
    d.edge(
        holt,
        engine,
        "реалізує",
        dashed=True,
        arrow="block",
        style_extra="endFill=0;",
    )
    for service in [product, report, seed]:
        d.edge(service, prisma, "CRUD")
    d.rect(
        "GraphQL resolver і REST controllers є транспортними адаптерами; "
        "основна логіка зосереджена в сервісах.",
        615,
        1340,
        1070,
        45,
        font_size=11,
    )
    return d


def package_page() -> Diagram:
    d = Diagram("UML Package Diagram", 2150, 1250)
    d.title("UML-діаграма пакетів монорепозиторію ProductPulse")

    def package(label: str, x: int, y: int, w: int, h: int) -> str:
        return d.vertex(
            label,
            x,
            y,
            w,
            h,
            "shape=folder;tabWidth=120;tabHeight=24;tabPosition=left;html=1;whiteSpace=wrap;"
            "fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=1.5;fontSize=13;fontStyle=1;"
            "fontColor=#000000;fontFamily=Arial;verticalAlign=top;align=left;"
            "spacingTop=32;spacingLeft=10;",
        )

    package("frontend", 60, 110, 920, 1020)
    package("backend", 1080, 110, 1010, 790)
    package("backend/prisma", 1080, 955, 1010, 175)

    app = d.rect("app<br>router · providers · layouts", 120, 210, 300, 90, rounded=False)
    pages = d.rect("pages<br>14 route pages", 540, 205, 350, 100, rounded=False)
    features = d.rect("features<br>auth · workspace · theme", 120, 410, 300, 100, rounded=False)
    widgets = d.rect("widgets<br>analytics · layout", 540, 410, 350, 100, rounded=False)
    shared_api = d.rect("shared/api<br>client · queries · documents", 120, 640, 330, 110, rounded=False)
    shared_ui = d.rect("shared/ui<br>reusable UI components", 540, 640, 350, 110, rounded=False)
    i18n = d.rect("shared/i18n<br>uk / en messages", 330, 865, 350, 100, rounded=False)

    transport = d.rect("transport<br>Resolver · REST Controllers", 1150, 210, 360, 100, rounded=False)
    product = d.rect("product analytics<br>service · types · date range", 1640, 210, 360, 100, rounded=False)
    forecasting = d.rect("forecasting<br>service · engine · types", 1150, 430, 360, 100, rounded=False)
    recommendations = d.rect("recommendations<br>rule engine", 1640, 430, 360, 100, rounded=False)
    reports = d.rect("report export<br>PDFKit · ExcelJS · CSV", 1150, 660, 360, 100, rounded=False)
    admin_seed = d.rect("admin seed variants<br>controller · service", 1640, 660, 360, 100, rounded=False)
    prisma_service = d.rect("PrismaService", 1500, 810, 250, 65, rounded=False)
    schema = d.rect("schema.prisma<br>8 models", 1180, 1005, 350, 75, rounded=False)
    variants = d.rect("seed-variants/*.json<br>5 сценаріїв", 1640, 1005, 350, 75, rounded=False)

    d.edge(app, pages, "routes")
    d.edge(pages, features, "state")
    d.edge(pages, widgets, "composition")
    d.edge(pages, shared_api, "data hooks")
    d.edge(widgets, shared_ui, "UI primitives")
    d.edge(app, i18n, "locale")
    d.edge(shared_api, transport, "GraphQL / REST", dashed=True, arrow="open")
    d.edge(transport, product)
    d.edge(product, forecasting)
    d.edge(product, recommendations)
    d.edge(transport, reports)
    d.edge(transport, admin_seed)
    for pkg in [product, recommendations, reports, admin_seed]:
        d.edge(pkg, prisma_service)
    d.edge(prisma_service, schema, "generated client")
    d.edge(variants, admin_seed, "read")
    return d


def recommendation_state_page() -> Diagram:
    d = Diagram("Recommendation State Machine", 1900, 1120)
    d.title(
        "Діаграма станів рекомендації",
        "Життєвий цикл у поточному клієнті та вплив повторної генерації",
    )

    initial = d.vertex(
        "",
        105,
        485,
        34,
        34,
        "ellipse;html=1;fillColor=#000000;strokeColor=#000000;",
    )
    absent = d.rect(
        "<b>Не згенерована</b><br>умова правила не виконується",
        235,
        440,
        340,
        120,
    )
    open_state = d.rect(
        "<b>Open</b><br>активна рекомендація",
        790,
        440,
        300,
        120,
    )
    accepted = d.rect(
        "<b>Accepted</b><br>прийнята користувачем",
        1355,
        260,
        330,
        120,
    )
    rejected = d.rect(
        "<b>Rejected</b><br>відхилена користувачем",
        1355,
        620,
        330,
        120,
    )
    api_other = d.rect(
        "<b>Done / Ignored</b><br>дозволені TypeScript-типом та рядковою мутацією,"
        "<br>але кнопки відсутні в поточній RecommendationCard",
        725,
        820,
        430,
        140,
        dashed=True,
        font_size=11,
    )
    final = d.vertex(
        "",
        1770,
        485,
        42,
        42,
        "ellipse;html=1;fillColor=#000000;strokeColor=#000000;",
    )
    d.vertex(
        "",
        1778,
        493,
        26,
        26,
        "ellipse;html=1;fillColor=#FFFFFF;strokeColor=#FFFFFF;",
    )

    d.edge(initial, absent)
    d.edge(absent, open_state, "rule condition = true / statusFor → Open")
    d.edge(open_state, accepted, "Натиснути Accept / upsert status")
    d.edge(open_state, rejected, "Натиснути Reject / upsert status")
    d.edge(accepted, rejected, "Змінити рішення на Rejected")
    d.edge(rejected, accepted, "Змінити рішення на Accepted")
    d.edge(open_state, api_other, "mutation із Done або Ignored", dashed=True, arrow="open")
    d.edge(accepted, absent, "rule condition = false або seed reset", dashed=True, arrow="open")
    d.edge(rejected, absent, "rule condition = false або seed reset", dashed=True, arrow="open")
    d.edge(api_other, absent, "rule condition = false або seed reset", dashed=True, arrow="open")
    d.edge(accepted, final, "рекомендація більше не генерується", dashed=True, arrow="open")
    d.edge(rejected, final, "рекомендація більше не генерується", dashed=True, arrow="open")
    d.rect(
        "Accepted, Rejected, Done та Ignored відображаються у вкладці архіву, "
        "бо клієнт вважає архівним будь-який status ≠ Open. "
        "Зміна seed variant видаляє всі RecommendationState.",
        405,
        1015,
        1090,
        55,
        font_size=11,
    )
    return d


def report_sequence_page() -> Diagram:
    d = Diagram("Report Export Sequence", 2200, 1360)
    d.title("Діаграма послідовності експорту аналітичного звіту")

    headers = [
        ("Користувач", 45),
        ("ReportsPage", 300),
        ("reportsApi", 555),
        ("ReportsController", 810),
        ("ReportExport<br>Service", 1065),
        ("ProductAnalytics<br>Service", 1320),
        ("Prisma +<br>PostgreSQL", 1575),
        ("PDFKit /<br>ExcelJS / CSV", 1830),
    ]
    centers: list[float] = []
    for label, x in headers:
        d.rect(label, x, 115, 200, 70, rounded=False, bold=True)
        center = x + 100
        centers.append(center)
        d.vertex(
            "",
            center - 1,
            185,
            2,
            1040,
            "shape=line;direction=south;strokeColor=#000000;strokeWidth=1;"
            "dashed=1;dashPattern=4 4;",
        )

    y = 245
    step = 73

    def msg(a: int, b: int, label: str, dashed: bool = False) -> None:
        nonlocal y
        d.point_edge(
            centers[a],
            y,
            centers[b],
            y,
            label,
            dashed=dashed,
            arrow="open" if dashed else "block",
            color="#000000",
        )
        y += step

    msg(0, 1, "1. Обрати report, format та dateRange")
    msg(1, 2, "2. exportReport(id, format, dateRange)")
    msg(2, 3, "3. GET /reports/:id/export?format&startDate&endDate")
    msg(3, 4, "4. generateReportExport(id, format, dateRange)")
    msg(4, 6, "5. report.findUniqueOrThrow(id)")
    msg(6, 4, "6. Report metadata", dashed=True)
    msg(4, 5, "7. getOverview / events / revenue / retention / recommendations")
    msg(5, 6, "8. Прочитати документи, таблиці та стани")
    msg(6, 5, "9. Аналітичні дані", dashed=True)
    msg(5, 4, "10. ReportExportDataset", dashed=True)
    msg(4, 7, "11. createPdf / createXlsx / createCsv")
    msg(7, 4, "12. Buffer + MIME type + file name", dashed=True)
    msg(4, 3, "13. StreamableFile + Content-Disposition", dashed=True)
    msg(3, 2, "14. HTTP binary response", dashed=True)
    msg(2, 1, "15. Blob + saveBlob(fileName)", dashed=True)
    msg(1, 0, "16. Завантажити PDF / CSV / XLSX", dashed=True)

    d.rect(
        "ReportExportService повторно використовує ProductAnalyticsService, "
        "тому обчислення KPI й рекомендацій не дублюються у транспортному шарі.",
        650,
        1255,
        900,
        50,
        font_size=11,
    )
    return d


def bpmn_analytics_page() -> Diagram:
    d = Diagram("BPMN Analytics Decision Cycle", 2200, 1320)
    d.title("BPMN-процес аналітичної підтримки продуктового рішення")

    d.boundary("Продуктовий менеджер / аналітик", 55, 105, 2090, 300)
    d.boundary("React client", 55, 405, 2090, 340)
    d.boundary("NestJS backend", 55, 745, 2090, 430)

    start = d.vertex(
        "",
        115,
        220,
        40,
        40,
        "ellipse;html=1;fillColor=#FFFFFF;strokeColor=#000000;strokeWidth=2;",
    )
    open_app = d.rect("Відкрити ProductPulse", 220, 190, 230, 90)
    choose_range = d.rect("Вибрати календарний діапазон", 535, 190, 260, 90)
    review = d.rect("Оцінити KPI, тренди та health score", 1210, 190, 290, 90)
    gateway = d.diamond("Яке рішення<br>потрібне?", 1605, 180, 210, 115)
    decide = d.rect("Прийняти продуктове рішення", 1875, 190, 220, 90)

    auth_guard = d.rect("Перевірити auth token і захищений маршрут", 220, 505, 300, 90)
    query = d.rect("Сформувати GraphQL query з dateRange", 600, 505, 300, 90)
    render = d.rect("Відобразити інформаційну панель", 1010, 505, 300, 90)
    show_forecast = d.rect("Показати forecast + uncertainty", 1500, 455, 260, 80)
    show_rec = d.rect("Показати recommendations", 1500, 570, 260, 80)
    download = d.rect("Завантажити report file", 1875, 560, 220, 80)

    validate = d.rect("Нормалізувати dateRange", 600, 825, 280, 80)
    read = d.rect("Прочитати агреговані документи та таблиці", 980, 825, 330, 90)
    compute = d.rect("Застосувати фільтр і сформувати KPI", 1395, 825, 300, 90)
    branch = d.diamond("Тип<br>операції", 1780, 815, 190, 110)
    forecast = d.rect("Holt-Winters forecast", 1340, 1010, 260, 75)
    recommendations = d.rect("Застосувати rules і ranking", 1650, 1010, 270, 75)
    export = d.rect("Сформувати PDF / CSV / XLSX", 1970, 1005, 170, 90)
    end = d.vertex(
        "",
        2085,
        220,
        44,
        44,
        "ellipse;html=1;fillColor=#000000;strokeColor=#000000;",
    )
    d.vertex(
        "",
        2093,
        228,
        28,
        28,
        "ellipse;html=1;fillColor=#FFFFFF;strokeColor=#FFFFFF;",
    )

    d.edge(start, open_app)
    d.edge(open_app, auth_guard)
    d.edge(auth_guard, choose_range, "authorized")
    d.edge(choose_range, query)
    d.edge(query, validate)
    d.edge(validate, read)
    d.edge(read, compute)
    d.edge(compute, render)
    d.edge(render, review)
    d.edge(review, gateway)
    d.edge(gateway, branch, "forecast / recommendation / report")
    d.edge(branch, forecast, "forecast")
    d.edge(branch, recommendations, "recommendations")
    d.edge(branch, export, "report")
    d.edge(forecast, show_forecast)
    d.edge(recommendations, show_rec)
    d.edge(export, download)
    d.edge(show_forecast, decide)
    d.edge(show_rec, decide)
    d.edge(download, decide)
    d.edge(decide, end)
    d.edge(gateway, choose_range, "уточнити період", dashed=True, arrow="open")
    d.rect(
        "Процес відображає повний цикл: параметри аналізу → дані → KPI → "
        "прогноз / рекомендація / звіт → продуктове рішення.",
        570,
        1210,
        1060,
        50,
        font_size=11,
    )
    return d


def _style_has(style: str, key: str) -> bool:
    return re.search(rf"(?:^|;){re.escape(key)}=", style) is not None


def _style_set(style: str, key: str, value: str) -> str:
    pattern = rf"(?:(?<=;)|^){re.escape(key)}=[^;]*"
    replacement = f"{key}={value}"
    if re.search(pattern, style):
        return re.sub(pattern, replacement, style)
    return style.rstrip(";") + f";{replacement};"


def _vertex_bounds(model: ET.Element) -> dict[str, tuple[float, float, float, float]]:
    bounds: dict[str, tuple[float, float, float, float]] = {}
    for cell in model.findall("./root/mxCell[@vertex='1']"):
        geometry = cell.find("mxGeometry")
        if geometry is None:
            continue
        bounds[cell.get("id", "")] = (
            float(geometry.get("x", "0")),
            float(geometry.get("y", "0")),
            float(geometry.get("width", "0")),
            float(geometry.get("height", "0")),
        )
    return bounds


def _route_orthogonal_edges(model: ET.Element) -> None:
    """Give every incident connector its own perimeter port.

    draw.io's automatic router otherwise lets multiple orthogonal connectors leave a
    node through exactly the same point, which makes separate relations look like one
    thick or overlapping line.
    """
    bounds = _vertex_bounds(model)
    groups: dict[tuple[str, str], list[tuple[ET.Element, str, float]]] = {}

    for edge in model.findall("./root/mxCell[@edge='1']"):
        source = edge.get("source")
        target = edge.get("target")
        style = edge.get("style", "")
        if (
            not source
            or not target
            or source not in bounds
            or target not in bounds
            or "orthogonalEdgeStyle" not in style
        ):
            continue

        sx, sy, sw, sh = bounds[source]
        tx, ty, tw, th = bounds[target]
        scx, scy = sx + sw / 2, sy + sh / 2
        tcx, tcy = tx + tw / 2, ty + th / 2
        dx, dy = tcx - scx, tcy - scy
        if abs(dx) >= abs(dy):
            source_side = "right" if dx >= 0 else "left"
            target_side = "left" if dx >= 0 else "right"
            source_sort = tcy
            target_sort = scy
        else:
            source_side = "bottom" if dy >= 0 else "top"
            target_side = "top" if dy >= 0 else "bottom"
            source_sort = tcx
            target_sort = scx

        groups.setdefault((source, source_side), []).append((edge, "exit", source_sort))
        groups.setdefault((target, target_side), []).append((edge, "entry", target_sort))

    for (_node_id, side), endpoints in groups.items():
        endpoints.sort(key=lambda item: (item[2], item[0].get("id", "")))
        count = len(endpoints)
        for rank, (edge, prefix, _sort_value) in enumerate(endpoints, 1):
            fraction = rank / (count + 1)
            x, y = {
                "left": (0.0, fraction),
                "right": (1.0, fraction),
                "top": (fraction, 0.0),
                "bottom": (fraction, 1.0),
            }[side]
            style = edge.get("style", "")
            style = _style_set(style, f"{prefix}X", f"{x:.4f}")
            style = _style_set(style, f"{prefix}Y", f"{y:.4f}")
            style = _style_set(style, f"{prefix}Perimeter", "1")
            endpoint_jetty = min(38, 8 + (rank - 1) * 10)
            style = _style_set(
                style,
                "sourceJettySize" if prefix == "exit" else "targetJettySize",
                str(endpoint_jetty),
            )
            style = _style_set(style, "jettySize", str(20 + rank * 6))
            style = _style_set(style, "jumpStyle", "arc")
            style = _style_set(style, "jumpSize", "8")
            edge.set("style", style)


def _style_value(style: str, key: str, default: float = 0.5) -> float:
    match = re.search(rf"(?:^|;){re.escape(key)}=([^;]+)", style)
    return float(match.group(1)) if match else default


def _port_point(
    bounds: tuple[float, float, float, float], style: str, prefix: str
) -> tuple[float, float, str]:
    x, y, width, height = bounds
    fx = _style_value(style, f"{prefix}X")
    fy = _style_value(style, f"{prefix}Y")
    side = (
        "left"
        if fx <= 0.001
        else "right"
        if fx >= 0.999
        else "top"
        if fy <= 0.001
        else "bottom"
    )
    return x + width * fx, y + height * fy, side


def _escape_path(
    point: tuple[float, float], side: str, *, clearance: int = 8, reverse: bool = False
) -> tuple[list[tuple[float, float]], tuple[int, int]]:
    """Create an orthogonal lead-in from a perimeter point to the routing grid."""
    grid = 10
    # Keep the lead-in shorter than the smallest designed gap between siblings.
    # A long jetty can enter the neighbouring box before the grid router starts.
    px, py = point
    dx, dy = {
        "left": (-clearance, 0),
        "right": (clearance, 0),
        "top": (0, -clearance),
        "bottom": (0, clearance),
    }[side]
    ex, ey = px + dx, py + dy
    gx = int(round(ex / grid) * grid)
    gy = int(round(ey / grid) * grid)
    if side in ("left", "right"):
        points = [(ex, ey), (ex, gy), (gx, gy)]
    else:
        points = [(ex, ey), (gx, ey), (gx, gy)]
    compact: list[tuple[float, float]] = []
    for candidate in points:
        if not compact or candidate != compact[-1]:
            compact.append(candidate)
    if reverse:
        compact.reverse()
    return compact, (gx, gy)


def _grid_route(
    start: tuple[int, int],
    goal: tuple[int, int],
    blocked: set[tuple[int, int]],
    used_nodes: set[tuple[int, int]],
    used_segments: set[tuple[tuple[int, int], tuple[int, int]]],
) -> list[tuple[int, int]]:
    if start == goal:
        return [start]
    blocked = blocked - {start, goal}
    directions = ((10, 0), (-10, 0), (0, 10), (0, -10))
    queue: list[tuple[float, float, tuple[int, int], tuple[int, int] | None]] = []
    heapq.heappush(queue, (0.0, 0.0, start, None))
    best: dict[tuple[tuple[int, int], tuple[int, int] | None], float] = {(start, None): 0.0}
    previous: dict[
        tuple[tuple[int, int], tuple[int, int] | None],
        tuple[tuple[int, int], tuple[int, int] | None],
    ] = {}
    final_state: tuple[tuple[int, int], tuple[int, int] | None] | None = None

    while queue:
        _estimate, cost, node, incoming = heapq.heappop(queue)
        state = (node, incoming)
        if cost != best.get(state):
            continue
        if node == goal:
            final_state = state
            break
        for direction in directions:
            nxt = (node[0] + direction[0], node[1] + direction[1])
            if nxt[0] < 10 or nxt[0] > A3_WIDTH - 10 or nxt[1] < 10 or nxt[1] > A3_HEIGHT - 10:
                continue
            if nxt in blocked:
                continue
            segment = tuple(sorted((node, nxt)))
            step_cost = 1.0
            if incoming is not None and direction != incoming:
                step_cost += 5.0
            if segment in used_segments:
                step_cost += 500.0
            if nxt in used_nodes and nxt not in (start, goal):
                step_cost += 90.0
            new_cost = cost + step_cost
            next_state = (nxt, direction)
            if new_cost >= best.get(next_state, float("inf")):
                continue
            best[next_state] = new_cost
            previous[next_state] = state
            heuristic = (abs(goal[0] - nxt[0]) + abs(goal[1] - nxt[1])) / 10
            heapq.heappush(queue, (new_cost + heuristic, new_cost, nxt, direction))

    if final_state is None:
        return [start, goal]
    route: list[tuple[int, int]] = []
    state = final_state
    while True:
        route.append(state[0])
        if state == (start, None):
            break
        state = previous[state]
    route.reverse()
    return route


def _compact_route(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    result: list[tuple[float, float]] = []
    for point in points:
        if result and point == result[-1]:
            continue
        result.append(point)
        while len(result) >= 3:
            a, b, c = result[-3:]
            if (a[0] == b[0] == c[0]) or (a[1] == b[1] == c[1]):
                result.pop(-2)
            else:
                break
    return result


def _add_obstacle_avoiding_waypoints(model: ET.Element) -> None:
    bounds = _vertex_bounds(model)
    cells = {cell.get("id", ""): cell for cell in model.findall("./root/mxCell")}
    container_ids: set[str] = set()
    for candidate_id, (x, y, width, height) in bounds.items():
        contained = 0
        for other_id, (ox, oy, ow, oh) in bounds.items():
            if other_id == candidate_id:
                continue
            center_x, center_y = ox + ow / 2, oy + oh / 2
            if x < center_x < x + width and y < center_y < y + height:
                contained += 1
        if contained >= 2:
            container_ids.add(candidate_id)
    obstacles: list[tuple[str, float, float, float, float]] = []
    for cell_id, (x, y, width, height) in bounds.items():
        style = cells[cell_id].get("style", "")
        if (
            cell_id in container_ids
            or "fillColor=none" in style
            or style.startswith("text;")
            or ("fillColor=#FFFFFF" in style and "strokeColor=#FFFFFF" in style)
        ):
            continue
        # Large package, system and swimlane rectangles are containers rather
        # than obstacles; their children must remain routable inside them.
        if width * height > A3_WIDTH * A3_HEIGHT * 0.10:
            continue
        obstacles.append((cell_id, x, y, width, height))

    routed_edges = [
        edge
        for edge in model.findall("./root/mxCell[@edge='1']")
        if edge.get("source") in bounds
        and edge.get("target") in bounds
        and "orthogonalEdgeStyle" in edge.get("style", "")
    ]
    routed_edges.sort(
        key=lambda edge: abs(bounds[edge.get("source", "")][0] - bounds[edge.get("target", "")][0])
        + abs(bounds[edge.get("source", "")][1] - bounds[edge.get("target", "")][1])
    )
    used_nodes: set[tuple[int, int]] = set()
    used_segments: set[tuple[tuple[int, int], tuple[int, int]]] = set()

    for edge in routed_edges:
        source = edge.get("source", "")
        target = edge.get("target", "")
        style = edge.get("style", "")
        sx, sy, source_side = _port_point(bounds[source], style, "exit")
        tx, ty, target_side = _port_point(bounds[target], style, "entry")
        source_clearance = int(_style_value(style, "sourceJettySize", 8))
        target_clearance = int(_style_value(style, "targetJettySize", 8))
        source_lead, start = _escape_path(
            (sx, sy), source_side, clearance=source_clearance
        )
        target_lead, goal = _escape_path(
            (tx, ty), target_side, clearance=target_clearance, reverse=True
        )

        def build_blocked(padding: int) -> set[tuple[int, int]]:
            result: set[tuple[int, int]] = set()
            for obstacle_id, ox, oy, ow, oh in obstacles:
                if obstacle_id in (source, target):
                    continue
                left = int((ox - padding) // 10 * 10)
                right = int((ox + ow + padding + 9) // 10 * 10)
                top = int((oy - padding) // 10 * 10)
                bottom = int((oy + oh + padding + 9) // 10 * 10)
                for gx in range(max(10, left), min(A3_WIDTH - 10, right) + 1, 10):
                    for gy in range(max(10, top), min(A3_HEIGHT - 10, bottom) + 1, 10):
                        result.add((gx, gy))
            return result

        grid_points = _grid_route(start, goal, build_blocked(4), used_nodes, used_segments)
        if (
            len(grid_points) == 2
            and grid_points[0][0] != grid_points[1][0]
            and grid_points[0][1] != grid_points[1][1]
        ):
            grid_points = _grid_route(start, goal, build_blocked(0), used_nodes, used_segments)
        if (
            len(grid_points) == 2
            and grid_points[0][0] != grid_points[1][0]
            and grid_points[0][1] != grid_points[1][1]
        ):
            # Last-resort Manhattan elbow for immediately adjacent shapes.
            elbow_a = (start[0], goal[1])
            elbow_b = (goal[0], start[1])
            blocked = build_blocked(0)
            grid_points = [start, elbow_a, goal] if elbow_a not in blocked else [start, elbow_b, goal]
        for a, b in zip(grid_points, grid_points[1:]):
            used_segments.add(tuple(sorted((a, b))))
        used_nodes.update(grid_points[1:-1])

        route = _compact_route(source_lead + grid_points[1:-1] + target_lead)
        geometry = edge.find("mxGeometry")
        if geometry is None:
            continue
        for existing in list(geometry.findall("Array[@as='points']")):
            geometry.remove(existing)
        if route:
            points_array = ET.SubElement(geometry, "Array", {"as": "points"})
            for x, y in route:
                ET.SubElement(points_array, "mxPoint", {"x": f"{x:.3f}", "y": f"{y:.3f}"})


def _normalize_to_a3(model: ET.Element) -> ET.Element:
    """Scale one complete diagram onto a single ISO A3 landscape page."""
    normalized = copy.deepcopy(model)
    source_width = float(normalized.get("pageWidth", str(A3_WIDTH)))
    source_height = float(normalized.get("pageHeight", str(A3_HEIGHT)))
    available_width = A3_CONTENT_WIDTH
    available_height = A3_CONTENT_HEIGHT
    scale = min(available_width / source_width, available_height / source_height)
    offset_x = A3_CONTENT_X + (available_width - source_width * scale) / 2
    offset_y = A3_CONTENT_Y + (available_height - source_height * scale) / 2

    for cell in normalized.findall("./root/mxCell"):
        geometry = cell.find("mxGeometry")
        if geometry is not None and cell.get("vertex") == "1":
            geometry.set("x", f"{offset_x + float(geometry.get('x', '0')) * scale:.3f}")
            geometry.set("y", f"{offset_y + float(geometry.get('y', '0')) * scale:.3f}")
            geometry.set("width", f"{float(geometry.get('width', '0')) * scale:.3f}")
            geometry.set("height", f"{float(geometry.get('height', '0')) * scale:.3f}")

        if geometry is not None:
            for point in geometry.findall("mxPoint"):
                if point.get("x") is not None:
                    point.set("x", f"{offset_x + float(point.get('x', '0')) * scale:.3f}")
                if point.get("y") is not None:
                    point.set("y", f"{offset_y + float(point.get('y', '0')) * scale:.3f}")

        style = cell.get("style", "")
        size_match = re.search(r"(?:^|;)fontSize=([0-9.]+)", style)
        if size_match:
            scaled_size = max(8.0, float(size_match.group(1)) * scale)
            style = _style_set(style, "fontSize", f"{scaled_size:.2f}")
            cell.set("style", style)

    normalized.set("pageWidth", str(A3_WIDTH))
    normalized.set("pageHeight", str(A3_HEIGHT))
    normalized.set("pageScale", "1")
    normalized.set("dx", str(A3_WIDTH))
    normalized.set("dy", str(A3_HEIGHT))
    normalized.set("background", "#FFFFFF")
    _route_orthogonal_edges(normalized)
    _add_obstacle_avoiding_waypoints(normalized)
    return normalized


def _add_a3_template_frame(
    model: ET.Element, page_name: str, page_index: int, page_total: int
) -> None:
    template_xml = zlib.decompress(base64.b64decode(A3_TEMPLATE_MODEL))
    template_model = ET.fromstring(template_xml)
    template_root = template_model.find("root")
    target_root = model.find("root")
    if template_root is None or target_root is None:
        raise ValueError("Invalid embedded A3 template")

    replacements = {
        "HbVusetRH44pK4iTnxOr-21": "ІС-51мп",
        "18J7vTPEAXamO67nUgTu-12": "Шило Михайло",
        "18J7vTPEAXamO67nUgTu-13": "",
        "18J7vTPEAXamO67nUgTu-15": page_name,
        "18J7vTPEAXamO67nUgTu-16": "КПІ ім. Ігоря Сікорського<br>Група ІС-51мп",
        "18J7vTPEAXamO67nUgTu-25": "ІС-51мп",
        "18J7vTPEAXamO67nUgTu-32": f"Аркуш {page_index}",
        "18J7vTPEAXamO67nUgTu-33": f"Аркушів {page_total}",
    }

    template_elements: list[ET.Element] = []
    for element in template_root:
        if element.tag == "mxCell" and element.get("id") in {"0", "1"}:
            continue
        copied = copy.deepcopy(element)
        object_id = copied.get("id")
        if object_id in replacements:
            copied.set("label", replacements[object_id])
        template_elements.append(copied)

    # Template first: its physical frame stays behind all editable diagram cells.
    for offset, element in enumerate(template_elements):
        target_root.insert(2 + offset, element)


def build_mxfile(diagrams: list[Diagram]) -> ET.Element:
    mxfile = ET.Element(
        "mxfile",
        {
            "host": "Electron",
            "modified": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "agent": "Codex",
            "version": "24.7.17",
            "type": "device",
            "compressed": "false",
        },
    )
    page_total = len(diagrams)
    for index, diagram in enumerate(diagrams, 1):
        page = ET.SubElement(mxfile, "diagram", {"id": f"productpulse-{index}", "name": diagram.name})
        model = _normalize_to_a3(diagram.model)
        _add_a3_template_frame(model, diagram.name, index, page_total)
        page.append(model)
    return mxfile


def write_xml(path: Path, root: ET.Element) -> None:
    ET.indent(root, space="  ")
    ET.ElementTree(root).write(path, encoding="utf-8", xml_declaration=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    pages = [
        actors_page(),
        use_case_page(),
        architecture_page(),
        er_page(),
        db_schema_page(),
        dfd_page(),
        technical_layers_page(),
        backend_page(),
        forecasting_sequence_page(),
        recommendation_activity_page(),
        frontend_page(),
        deployment_page(),
        c4_container_page(),
        backend_class_page(),
        package_page(),
        recommendation_state_page(),
        report_sequence_page(),
        bpmn_analytics_page(),
    ]

    names = [
        "01-actors.drawio",
        "02-use-case.drawio",
        "03-system-architecture.drawio",
        "04-logical-er.drawio",
        "05-postgresql-schema.drawio",
        "06-dfd-level-1.drawio",
        "07-technical-layers.drawio",
        "08-backend-components.drawio",
        "09-forecasting-sequence.drawio",
        "10-recommendation-activity.drawio",
        "11-frontend-components.drawio",
        "12-deployment.drawio",
        "13-c4-container.drawio",
        "14-backend-class-diagram.drawio",
        "15-package-diagram.drawio",
        "16-recommendation-state-machine.drawio",
        "17-report-export-sequence.drawio",
        "18-bpmn-analytics-decision-cycle.drawio",
    ]

    for filename, page in zip(names, pages):
        write_xml(OUT / filename, build_mxfile([page]))

    write_xml(OUT / "productpulse-all-diagrams.drawio", build_mxfile(pages))
    print(f"Generated {len(pages)} individual diagrams and one combined file in {OUT}")


if __name__ == "__main__":
    main()
