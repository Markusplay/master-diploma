from __future__ import annotations

from pathlib import Path
from build_drawio_diagrams import APPENDIX_LETTERS
import re
from xml.etree import ElementTree as ET


ROOT = Path(__file__).resolve().parents[1]
DIAGRAMS = ROOT / "diagrams" / "drawio"
A3_WIDTH = 1654.0
A3_HEIGHT = 1169.0
CONTENT_LEFT = 95.0
CONTENT_TOP = 85.0
CONTENT_RIGHT = 1615.0
CONTENT_BOTTOM = 910.0


def validate(path: Path) -> tuple[int, int]:
    root = ET.parse(path).getroot()
    if root.tag != "mxfile":
        raise ValueError(f"{path.name}: root must be mxfile")

    diagrams = root.findall("diagram")
    if not diagrams:
        raise ValueError(f"{path.name}: no diagram pages")

    total_cells = 0
    raw_xml = path.read_text(encoding="utf-8")
    colors = {value.upper() for value in re.findall(r"#[0-9A-Fa-f]{6}", raw_xml)}
    if colors - {"#000000", "#FFFFFF"}:
        raise ValueError(f"{path.name}: non-monochrome colors found: {sorted(colors)}")

    for diagram in diagrams:
        model = diagram.find("mxGraphModel")
        if model is None:
            raise ValueError(f"{path.name}: diagram {diagram.get('name')} has no mxGraphModel")
        graph_root = model.find("root")
        if graph_root is None:
            raise ValueError(f"{path.name}: diagram {diagram.get('name')} has no root")

        cells = graph_root.findall("mxCell")
        template_objects = graph_root.findall("UserObject")
        fields = {obj.get("id"): obj.get("label", "") for obj in template_objects}
        if len(fields) != 20 or len(fields) != len(template_objects):
            raise ValueError(f"{path.name}: incomplete master’s A3 frame")
        expected = {
            "master-frame-12": "Жураковська",
            "master-frame-13": "Шило",
            "master-frame-14": "ІС-51мп",
            "master-frame-16": "Інформаційна система продуктової аналітики для ІТ-компанії",
            "master-frame-17": diagram.attrib["name"],
        }
        letter = APPENDIX_LETTERS.get(diagram.attrib["name"])
        expected["master-frame-15"] = f"ДОДАТОК {letter}" if letter else ""
        for key, value in expected.items():
            if key not in fields or re.sub(r"<[^>]+>", "", fields[key]) != value:
                raise ValueError(f"{path.name}: incorrect drawing field {key}")
        page_width = float(model.get("pageWidth", "0"))
        page_height = float(model.get("pageHeight", "0"))
        if page_width != A3_WIDTH or page_height != A3_HEIGHT:
            raise ValueError(
                f"{path.name}: page {diagram.get('name')} is not A3 landscape "
                f"({page_width} x {page_height})"
            )
        total_cells += len(cells)
        ids = [cell.get("id") for cell in cells]
        if len(ids) != len(set(ids)):
            raise ValueError(f"{path.name}: duplicate cell ids on page {diagram.get('name')}")
        known_ids = set(ids)
        vertex_bounds: dict[str, tuple[float, float, float, float]] = {}
        for vertex in graph_root.findall("mxCell[@vertex='1']"):
            vertex_geometry = vertex.find("mxGeometry")
            if vertex_geometry is not None:
                vertex_bounds[vertex.get("id", "")] = tuple(
                    float(vertex_geometry.get(key, "0"))
                    for key in ("x", "y", "width", "height")
                )
        used_ports: dict[tuple[str, str, str], str] = {}
        for cell in cells:
            for reference in ("parent", "source", "target"):
                target = cell.get(reference)
                if target is not None and target not in known_ids:
                    raise ValueError(
                        f"{path.name}: unknown {reference}={target} in cell {cell.get('id')}"
                    )
            if cell.get("vertex") == "1" and cell.find("mxGeometry") is None:
                raise ValueError(f"{path.name}: vertex {cell.get('id')} has no geometry")
            if cell.get("edge") == "1" and cell.find("mxGeometry") is None:
                raise ValueError(f"{path.name}: edge {cell.get('id')} has no geometry")
            if (
                cell.get("edge") == "1"
                and cell.get("source")
                and cell.get("target")
                and "orthogonalEdgeStyle" in cell.get("style", "")
            ):
                style = cell.get("style", "")
                for key in ("exitX", "exitY", "entryX", "entryY"):
                    if re.search(rf"(?:^|;){key}=", style) is None:
                        raise ValueError(
                            f"{path.name}: routed edge {cell.get('id')} has no {key} port"
                        )
                for node_attr, prefix in (("source", "exit"), ("target", "entry")):
                    x_match = re.search(rf"(?:^|;){prefix}X=([^;]+)", style)
                    y_match = re.search(rf"(?:^|;){prefix}Y=([^;]+)", style)
                    assert x_match is not None and y_match is not None
                    port = (cell.get(node_attr, ""), x_match.group(1), y_match.group(1))
                    if port in used_ports:
                        raise ValueError(
                            f"{path.name}: edges {used_ports[port]} and {cell.get('id')} "
                            f"share connector port {port}"
                        )
                    used_ports[port] = cell.get("id", "")
                points_array = cell.find("./mxGeometry/Array[@as='points']")
                if points_array is None:
                    raise ValueError(
                        f"{path.name}: routed edge {cell.get('id')} has no explicit waypoints"
                    )

                def style_number(key: str) -> float:
                    match = re.search(rf"(?:^|;){key}=([^;]+)", style)
                    assert match is not None
                    return float(match.group(1))

                source_bounds = vertex_bounds[cell.get("source", "")]
                target_bounds = vertex_bounds[cell.get("target", "")]
                route_points = [
                    (
                        source_bounds[0] + source_bounds[2] * style_number("exitX"),
                        source_bounds[1] + source_bounds[3] * style_number("exitY"),
                    )
                ]
                route_points.extend(
                    (float(point.get("x", "0")), float(point.get("y", "0")))
                    for point in points_array.findall("mxPoint")
                )
                route_points.append(
                    (
                        target_bounds[0] + target_bounds[2] * style_number("entryX"),
                        target_bounds[1] + target_bounds[3] * style_number("entryY"),
                    )
                )
                for first, second in zip(route_points, route_points[1:]):
                    if abs(first[0] - second[0]) > 0.01 and abs(first[1] - second[1]) > 0.01:
                        raise ValueError(
                            f"{path.name}: edge {cell.get('id')} contains a diagonal segment"
                        )
            geometry = cell.find("mxGeometry")
            if cell.get("vertex") == "1" and geometry is not None:
                x = float(geometry.get("x", "0"))
                y = float(geometry.get("y", "0"))
                width = float(geometry.get("width", "0"))
                height = float(geometry.get("height", "0"))
                if x < 0 or y < 0 or x + width > page_width or y + height > page_height:
                    raise ValueError(
                        f"{path.name}: vertex {cell.get('id')} exceeds page bounds "
                        f"({x}, {y}, {width}, {height})"
                    )
                if (
                    x < CONTENT_LEFT
                    or y < CONTENT_TOP
                    or x + width > CONTENT_RIGHT
                    or y + height > CONTENT_BOTTOM
                ):
                    raise ValueError(
                        f"{path.name}: diagram vertex {cell.get('id')} overlaps the A3 frame "
                        f"or title block ({x}, {y}, {width}, {height})"
                    )

    return len(diagrams), total_cells


def main() -> None:
    files = sorted(DIAGRAMS.glob("*.drawio"))
    if len(files) != 14:
        raise ValueError(f"Expected 14 draw.io files, found {len(files)}")

    individual_names = [ET.parse(p).getroot().find("diagram").get("name")
                        for p in files if p.name != "productpulse-all-diagrams.drawio"]
    combined = ET.parse(DIAGRAMS / "productpulse-all-diagrams.drawio").getroot()
    if [p.get("name") for p in combined.findall("diagram")] != individual_names:
        raise ValueError("Combined pages do not match the individual drawings")

    for path in files:
        pages, cells = validate(path)
        print(f"OK {path.name}: pages={pages}, cells={cells}")


if __name__ == "__main__":
    main()
