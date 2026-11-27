from __future__ import annotations

import copy
import base64
from html import escape
import heapq
import re
import zlib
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

# Landscape page from the department's 2026 master’s drawing template, A3 mstr.drawio.
A3_TEMPLATE_MODEL = (
    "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"
    "fxMPn4Ts/cmd6v4D7Ll00Q=="
)

APPENDIX_LETTERS = {
    "Діаграма компонентів серверної частини": "А",
    "Діаграма класів серверної частини": "Б",
    "Схема алгоритму формування рекомендацій": "В",
    "Діаграма станів рекомендації": "Г",
    "Діаграма варіантів використання": "Д",
    "Структурна схема інформаційної системи": "Е",
    "Фізична схема бази даних PostgreSQL": "Ж",
    "Діаграма послідовності експорту звіту": "И",
}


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


# Coordinates below use the master template's native A3 landscape coordinate system.
def sheet(name: str) -> Diagram:
    diagram = Diagram(name, A3_WIDTH, A3_HEIGHT)
    diagram.model.set("masterLayout", "1")
    return diagram


def box(d, text, x, y, w, h, *, shape="rectangle", size=19, extra=""):
    style = (f"shape={shape};whiteSpace=wrap;html=1;fontFamily=Times New Roman;"
             f"fontSize={size};fontColor=#000000;fillColor=#FFFFFF;strokeColor=#000000;"
             f"strokeWidth=1.5;align=center;verticalAlign=middle;spacing=5;{extra}")
    return d.vertex(text, x, y, w, h, style)


def label(d, text, x, y, w, h, size=17):
    return box(d, text, x, y, w, h, size=size, extra="strokeColor=none;fillColor=none;spacing=0;")


def connection(d, source, target, start=(0.5, 1), finish=(0.5, 0), points=(),
               *, arrow="block", dashed=False, hollow=False):
    style = (f"edgeStyle=none;noEdgeStyle=1;exitX={start[0]};exitY={start[1]};"
             f"entryX={finish[0]};entryY={finish[1]};endArrow={arrow};endFill={0 if hollow else 1};"
             f"strokeColor=#000000;strokeWidth=1.5;rounded=0;dashed={int(dashed)};")
    edge = ET.SubElement(d.root, "mxCell", {"id": d._id("e"), "parent":"1", "edge":"1",
                                           "style":style, "source":source, "target":target})
    geom = ET.SubElement(edge, "mxGeometry", {"as":"geometry","relative":"1"})
    if points:
        path = ET.SubElement(geom, "Array", {"as":"points"})
        for x,y in points:
            ET.SubElement(path,"mxPoint",{"x":str(x),"y":str(y)})


def use_case_page() -> Diagram:
    d=sheet("Діаграма варіантів використання")
    box(d,"ProductPulse",414,90,1185,790,extra="align=left;verticalAlign=top;fontStyle=1;spacing=14;")
    def role(s,x,y):
        return box(d,s,x,y,72,88,shape="umlActor",size=18,extra="verticalLabelPosition=bottom;verticalAlign=top;whiteSpace=nowrap;")
    def case(s,x,y):
        return box(d,s,x,y,310,87,shape="ellipse")
    guest=role("Гість",175,165)
    user=role("Користувач",175,395)
    admin=role("Адміністратор",175,716)
    login=case("Увійти до системи",500,126)
    register=case("Зареєструватися",500,237)
    overview=case("Переглянути показники продукту",500,382)
    forecast=case("Переглянути прогноз KPI",500,507)
    rec=case("Переглянути рекомендації",948,382)
    report=case("Переглянути звіти",948,585)
    decide=case("Прийняти або відхилити рекомендацію",1260,485)
    export=case("Завантажити звіт",1260,695)
    seed=case("Застосувати демонстраційний сценарій",500,738)
    for terminal in [login,register]:
        connection(d,guest,terminal,(1,0.5),(0,0.5),arrow="none")
    for terminal in [overview,forecast]:
        connection(d,user,terminal,(1,0.5),(0,0.5),arrow="none")
    connection(d,user,rec,(1,0.2),(0.5,0),[(340,413),(340,342),(1103,342)],arrow="none")
    connection(d,user,report,(1,0.78),(0,0.5),[(375,464),(375,628)],arrow="none")
    connection(d,admin,seed,(1,0.5),(0,0.5),arrow="none")
    connection(d,decide,rec,(0.5,0),(1,0.5),[(1415,425)],arrow="open",dashed=True)
    label(d,"«extend»",1320,394,110,25)
    connection(d,export,report,(0.5,0),(1,0.5),[(1415,628)],arrow="open",dashed=True)
    label(d,"«extend»",1320,598,110,25)
    return d


def architecture_page() -> Diagram:
    d=sheet("Структурна схема інформаційної системи")
    client=box(d,"<b>Клієнтський застосунок</b><br>React · TanStack Router · TanStack Query<br><br>Панелі показників, прогнози, рекомендації й звіти<br>Мовні версії інтерфейсу: українська та англійська",165,200,485,240)
    api=box(d,"<b>Сервер застосунку</b><br>NestJS · Apollo Server<br><br>Оброблення аналітичних запитів, прогнозування, формування рекомендацій та файлів",930,200,510,240)
    web=box(d,"<b>Локальне сховище браузера</b><br>Токен, профіль та обраний період",165,628,485,150)
    db=box(d,"<b>База даних PostgreSQL</b><br>Агреговані показники, метадані звітів, налаштування та стани рекомендацій",930,610,510,184,shape="cylinder",extra="spacingTop=38;")
    connection(d,client,api,(1,0.35),(0,0.35));label(d,"GraphQL / HTTP",660,236,255,38)
    connection(d,client,api,(1,0.72),(0,0.72));label(d,"REST / HTTP",660,331,255,34)
    connection(d,client,web);connection(d,api,db)
    label(d,"Зберігання стану",420,496,230,40);label(d,"Prisma ORM / SQL",1190,496,220,40)
    return d


def backend_page() -> Diagram:
    d=sheet("Діаграма компонентів серверної частини")
    def comp(t,x,y,w=370,h=94):
        return box(d,t,x,y,w,h,extra="rounded=0;")
    r=comp("«component»<br><b>ProductAnalyticsResolver</b>",142,112)
    c=comp("«component»<br><b>ReportsController</b>",635,112)
    a=comp("«component»<br><b>AdminSeedVariantsController</b>",1110,112,410)
    p=comp("«component»<br><b>ProductAnalyticsService</b>",142,325)
    e=comp("«component»<br><b>ReportExportService</b>",635,325)
    s=comp("«component»<br><b>AdminSeedVariantsService</b>",1110,325,410)
    f=comp("«component»<br><b>ForecastingService</b>",116,600,315)
    re=comp("«component»<br><b>RecommendationEngineService</b>",462,600,395)
    pr=comp("«component»<br><b>PrismaService</b>",1080,600,350)
    eng=comp("«component»<br><b>HoltWintersForecastingEngine</b>",116,800,370)
    db=comp("<b>PostgreSQL</b>",1080,800,350)
    for l,rh in [(r,p),(c,e),(a,s),(f,eng),(pr,db)]:connection(d,l,rh)
    connection(d,e,p,(0,.5),(1,.5))
    connection(d,p,f,(.35,1),(.5,0),[(271.5,510),(273.5,510)])
    connection(d,p,re,(.77,1),(.5,0),[(427,483),(659.5,483)])
    connection(d,p,pr,(1,.82),(.13,0),[(553,402),(553,453),(1125.5,453)])
    connection(d,e,pr,(.65,1),(.5,0),[(875.5,515),(1255,515)])
    connection(d,s,pr,(.64,1),(.95,0),[(1372.4,550),(1412.5,550)])
    return d


def db_schema_page() -> Diagram:
    d=sheet("Фізична схема бази даних PostgreSQL")
    # Use the persisted field names, including the @map mappings in schema.prisma.
    tables=[
      ("users",["id · text · PK","name · text","email · text · UQ","role · text","created_at · timestamp(3)","avatar_initials · text"]),
      ("analytics_documents",["key · text · PK","payload · jsonb","updated_at · timestamp(3)"]),
      ("recommendation_states",["id · text · PK","type · text · UQ","status · text","updated_at · timestamp(3)"]),
      ("reports",["id · text · PK","name · text","type · text","owner · text","updated_at · text","status · text","preview · text"]),
      ("cohort_rows",["id · text · PK","cohort · text","source · text","plan · text","users · integer"]+[f"{f} · float8" for f in ["week0","week1","week2","week3","week4","month2","month3"]]),
      ("segment_metrics",["id · text · PK","segment · text","users · integer"]+[f"{f} · float8" for f in ["retention","revenue","churn","ltv"]]),
      ("experiment_metrics",["id · text · PK","name · text","start_date · text","end_date · text","variant_a · text","variant_b · text","conversion · float8","confidence · float8","winner · text","activation_uplift · float8","revenue_uplift · float8","retention_uplift · float8","status · text"]),
      ("settings",["id · text · PK","general · jsonb","users · jsonb","roles · jsonb","notification_rules · jsonb","kpi_targets · jsonb"])]
    for i,(name,fields) in enumerate(tables):
        x=115+(i%4)*371; y=116 if i<4 else 440
        value=f"<div style='text-align:center;border-bottom:1px solid black;padding:7px'><b>{name}</b></div><div style='padding:6px 12px'>"+"<br>".join(fields)+"</div>"
        box(d,value,x,y,340,66+24*len(fields),size=18,extra="align=left;verticalAlign=top;spacing=0;")
    label(d,"PK — первинний ключ. UQ — обмеження унікальності. Усі поля обов’язкові. Зовнішніх ключів у схемі немає.",115,858,1449,46)
    return d


def recommendation_activity_page() -> Diagram:
    d=sheet("Схема алгоритму формування рекомендацій")
    start=box(d,"Початок",674,90,320,50,shape="ellipse")
    load=box(d,"Прочитати агреговані дані та збережені стани рекомендацій",570,180,530,64)
    rule=box(d,"Обрати чергове правило",666,281,336,52)
    cond=box(d,"Умову правила<br>виконано?",692,373,285,120,shape="rhombus")
    add=box(d,"Сформувати рекомендацію та підставити збережений статус або Open",1100,396,430,80)
    more=box(d,"Залишилися<br>правила?",692,553,285,110,shape="rhombus")
    sort=box(d,"Впорядкувати рекомендації за критичністю, далі за оцінкою впевненості",560,705,550,68)
    end=box(d,"Повернути список через GraphQL",625,819,420,62,shape="ellipse")
    box(d,"<b>Правило активації</b><br>Активація нижча за 62 % або конверсія найслабшого кроку нижча за 35 %.",117,130,388,144)
    box(d,"<b>Правило утримання</b><br>Для функції з найнижчим утриманням: статус відмінний від Good або відставання від середнього становить щонайменше 8 в. п.",117,315,388,186)
    box(d,"<b>Відображення</b><br>Клієнт перекладає елементи інтерфейсу. Текст рекомендації надходить із сервера англійською.",1165,708,380,145)
    for l,r in [(start,load),(load,rule),(rule,cond),(cond,more),(more,sort),(sort,end)]:connection(d,l,r)
    connection(d,cond,add,(1,.5),(0,.5));label(d,"Так",998,396,72,30)
    label(d,"Ні",848,502,60,30)
    connection(d,add,more,(.5,1),(1,.5),[(1315,608)])
    connection(d,more,rule,(0,.5),(0,.5),[(548,608),(548,307)])
    label(d,"Так",596,573,65,30);label(d,"Ні",842,667,64,32)
    return d


def backend_class_page() -> Diagram:
    d=sheet("Діаграма класів серверної частини")
    def cls(name,fields,methods,x,y,w,h):
        value=f"<div style='text-align:center;padding:6px;border-bottom:1px solid black'><b>{name}</b></div>"
        if fields:value+="<div style='padding:6px 10px;border-bottom:1px solid black'>"+"<br>".join(fields)+"</div>"
        value+="<div style='padding:6px 10px'>"+"<br>".join(methods)+"</div>"
        return box(d,value,x,y,w,h,size=18,extra="align=left;verticalAlign=top;spacing=0;")
    resolver=cls("ProductAnalyticsResolver",["− productAnalyticsService"],["+ forecasts(dateRange, horizonDays)","+ recommendations()"],122,129,373,155)
    product=cls("ProductAnalyticsService",["− forecastingService","− recommendationEngine","− prisma"],["+ getForecasts(dateRange, horizonDays)","+ getRecommendations()","+ updateRecommendationStatus(id, status)"],605,104,478,235)
    prisma=cls("PrismaService",[],["+ onModuleInit()"],1205,132,330,100)
    service=cls("ForecastingService",["− engine: ForecastingEngine"],["+ generateForecasts(context)"],128,445,412,143)
    rec=cls("RecommendationEngineService",[],["+ generateRecommendations(input)","− buildActivationFrictionRecommendation(…)","− buildFeatureRetentionRiskRecommendation(…)"],816,429,706,160)
    eng=cls("«interface» ForecastingEngine",["+ name: string"],["+ forecast(input): EngineForecastResult"],132,725,498,145)
    impl=cls("HoltWintersForecastingEngine",["+ name: string"],["+ forecast(input): EngineForecastResult","− smooth(…)","− confidenceScore(…)"],817,695,586,185)
    connection(d,resolver,product,(1,.5),(0,.45))
    connection(d,product,prisma,(1,.35),(0,.55))
    connection(d,product,service,(.22,1),(.5,0),[(710,387),(334,387)])
    connection(d,product,rec,(.78,1),(.5,0),[(978,387),(1169,387)])
    connection(d,service,eng)
    connection(d,impl,eng,(0,.55),(1,.5),dashed=True,hollow=True)
    return d


def recommendation_state_page() -> Diagram:
    d=sheet("Діаграма станів рекомендації")
    initial=box(d,"",161,359,32,32,shape="ellipse",extra="fillColor=#000000;")
    choice=box(d,"",405,340,70,70,shape="rhombus")
    active=box(d,"<b>Open</b><br>Активна рекомендація",657,319,300,112,extra="rounded=1;arcSize=15;")
    accepted=box(d,"<b>Accepted</b><br>Прийнята рекомендація",1160,130,365,112,extra="rounded=1;arcSize=15;")
    rejected=box(d,"<b>Rejected</b><br>Відхилена рекомендація",1160,535,365,112,extra="rounded=1;arcSize=15;")
    connection(d,initial,choice,(1,.5),(0,.5))
    label(d,"Правило спрацювало",180,321,220,33)
    connection(d,choice,active,(1,.5),(0,.5));label(d,"[стан відсутній]",467,326,185,32)
    connection(d,choice,accepted,(.5,0),(0,.5),[(440,186)])
    label(d,"[збережено Accepted]",615,145,316,35)
    connection(d,choice,rejected,(.5,1),(0,.5),[(440,591)])
    label(d,"[збережено Rejected]",615,548,316,35)
    connection(d,active,accepted,(1,.3),(0,.85),[(1060,353),(1060,225)])
    connection(d,active,rejected,(1,.7),(0,.15),[(1060,397),(1060,552)])
    label(d,"Прийняти",1060,268,135,35);label(d,"Відхилити",1060,468,135,35)
    box(d,"<b>Архів інтерфейсу</b><br>Рекомендації зі статусом, відмінним від Open, відображаються в архіві. У цій вкладці кнопки зміни статусу відсутні.",228,720,611,137)
    box(d,"<b>Повторна генерація</b><br>Коли умова правила не виконується, рекомендація зникає зі списку. Її статус у базі зберігається до скидання демонстраційного сценарію.",887,720,627,137)
    return d


def report_sequence_page() -> Diagram:
    d=sheet("Діаграма послідовності експорту звіту")
    xs=[217,491,781,1080,1428]
    names=["Сторінка звітів<br>та reportsApi","ReportsController","ReportExportService","ProductAnalyticsService","Prisma / PostgreSQL"]
    for x,name in zip(xs,names):
        box(d,name,x-120,105,240,63,size=18)
        d.point_edge(x,168,x,820,"",arrow="none",dashed=True)
    def message(a,b,y,s,reply=False):
        d.point_edge(xs[a],y,xs[b],y,"",arrow="open" if reply else "block",dashed=reply)
        left=min(xs[a],xs[b]);w=abs(xs[a]-xs[b])
        label(d,s,left+(w/3 if abs(a-b)>1 else 0),y-43,(w*2/3 if abs(a-b)>1 else w),39,16)
    message(0,1,243,"GET /reports/:id/export<br>формат, дати")
    message(1,2,316,"generateReportExport(…)")
    message(2,4,385,"Паралельне читання: метадані звіту")
    message(2,3,447,"Запити показників та рекомендацій")
    message(3,4,511,"Прочитати дані та стани правил")
    message(4,3,570,"Аналітичні дані",True)
    message(3,2,631,"Показники та рекомендації",True)
    message(4,2,687,"Метадані звіту",True)
    message(2,1,749,"Буфер, тип вмісту та ім’я файлу",True)
    message(1,0,805,"HTTP-відповідь із файлом",True)
    label(d,"Сервіс формує PDF, CSV або XLSX. Контролер установлює заголовки відповіді, клієнт зберігає отриманий файл.",140,850,1390,46)
    return d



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
        "<b>Автентифікація</b><br>вхід · реєстрація · демонстраційний запит на відновлення",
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
        "<b>Підтримка рішень</b><br>прогноз за методом Хольта-Вінтерса · пояснювані рекомендації",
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


def technical_layers_page() -> Diagram:
    d = Diagram("5.1 Технологічні рівні", 1850, 1080)
    d.title("Загальна структура технологічної реалізації")

    layers = [
        ("1 · Інтерфейс користувача", "React pages · widgets · charts · tables · i18next", BLUE_LIGHT, BLUE),
        ("2 · Клієнтський стан і отримання даних", "TanStack Query · Zustand · Apollo Client · typed API functions", BLUE_PALE, BLUE),
        ("3 · Транспортні контракти", "GraphQL queries / mutations · REST export / admin commands", TEAL_LIGHT, TEAL),
        ("4 · Прикладні сервіси", "ProductAnalyticsService · ReportExportService · AdminSeedVariantsService", "#FFFFFF", TEAL),
        ("5 · Доменні аналітичні модулі", "ForecastingService · метод Хольта-Вінтерса · RecommendationEngineService", PURPLE_LIGHT, PURPLE),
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
        "<b>Database</b><br>[PostgreSQL 16]<br>8 таблиць, агрегати та налаштування у JSONB",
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
    forecast = d.rect("Прогноз за методом Хольта-Вінтерса", 1340, 1010, 260, 75)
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
    model: ET.Element, page_name: str
) -> None:
    template_xml = zlib.decompress(base64.b64decode(A3_TEMPLATE_MODEL))
    template_model = ET.fromstring(template_xml)
    template_root = template_model.find("root")
    target_root = model.find("root")
    if template_root is None or target_root is None:
        raise ValueError("Invalid embedded A3 template")

    # The physical signature boxes are reserved for the student and supervisor.
    letter = APPENDIX_LETTERS.get(page_name)
    fields = {
        "12": ("Жураковська", 12.7),
        "13": ("Шило", 12.7),
        "14": ("ІС-51мп", 14.11),
        "15": (f"ДОДАТОК {letter}" if letter else "", 14.11),
        "16": ("Інформаційна система продуктової аналітики для ІТ-компанії", 22),
        "17": (page_name, 19.76),
    }
    for offset, element in enumerate(template_root.findall("UserObject")):
        key = element.attrib["id"]
        copied = copy.deepcopy(element)
        copied.set("id", f"master-frame-{key}")
        if key in fields:
            label, size = fields[key]
            copied.set(
                "label",
                f'<span style="font-family:Times New Roman;font-size:{size}px;'
                f'color:#000000">{escape(label)}</span>',
            )
        target_root.insert(2 + offset, copied)


def build_mxfile(diagrams: list[Diagram]) -> ET.Element:
    mxfile = ET.Element(
        "mxfile",
        {
            "host": "Electron",
            "agent": "Codex",
            "version": "24.7.17",
            "type": "device",
            "compressed": "false",
        },
    )
    for index, diagram in enumerate(diagrams, 1):
        page = ET.SubElement(mxfile, "diagram", {"id": f"productpulse-{index}", "name": diagram.name})
        model = (copy.deepcopy(diagram.model) if diagram.model.get("masterLayout") else _normalize_to_a3(diagram.model))
        model.attrib.pop("masterLayout", None)
        _add_a3_template_frame(model, diagram.name)
        page.append(model)
    return mxfile


def write_xml(path: Path, root: ET.Element) -> None:
    ET.indent(root, space="  ")
    ET.ElementTree(root).write(path, encoding="utf-8", xml_declaration=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    pages = {
        "01-actors.drawio": actors_page(),
        "02-use-case.drawio": use_case_page(),
        "03-system-architecture.drawio": architecture_page(),
        "04-logical-er.drawio": er_page(),
        "05-postgresql-schema.drawio": db_schema_page(),
        "07-technical-layers.drawio": technical_layers_page(),
        "08-backend-components.drawio": backend_page(),
        "10-recommendation-activity.drawio": recommendation_activity_page(),
        "13-c4-container.drawio": c4_container_page(),
        "14-backend-class-diagram.drawio": backend_class_page(),
        "16-recommendation-state-machine.drawio": recommendation_state_page(),
        "17-report-export-sequence.drawio": report_sequence_page(),
        "18-bpmn-analytics-decision-cycle.drawio": bpmn_analytics_page(),
    }
    for filename, page in pages.items():
        write_xml(OUT / filename, build_mxfile([page]))
    write_xml(OUT / "productpulse-all-diagrams.drawio", build_mxfile(list(pages.values())))
    print(f"Generated {len(pages)} individual diagrams and one combined file in {OUT}")


if __name__ == "__main__":
    main()
