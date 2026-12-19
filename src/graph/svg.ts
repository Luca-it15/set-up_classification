type Card = {
  position: { x: number; y: number };
  measured: { width: number; height: number };
  data: { label: string; subtitle: string; color: string };
};
type Route = {
  data: { path: string };
  style: { stroke: string; strokeDasharray?: string };
};
const escape = (s: string) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export function diagram(nodes: Card[], edges: Route[]) {
  const boxes = nodes.map((n) => ({ ...n.position, ...n.measured }));
  if (!boxes.length) throw Error("Empty graph");
  const left = Math.min(...boxes.map((b) => b.x)) - 180,
    top = Math.min(...boxes.map((b) => b.y)) - 100;
  const width = Math.max(...boxes.map((b) => b.x + b.width)) - left + 180;
  const height = Math.max(...boxes.map((b) => b.y + b.height)) - top + 100;
  function text(s: string, y: number, size: number) {
    const value = Array.from(s || "");
    const max = Math.floor(320 / size);
    return (
      '<text x="14" y="' +
      y +
      '" font-size="' +
      size +
      '">' +
      escape(value.length > max ? value.slice(0, max - 1).join("") + "…" : s) +
      "</text>"
    );
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    [left, top, width, height].join(" ") +
    '" font-family="Arial,sans-serif" fill="#eef6ff">' +
    '<defs><marker id="arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="#d0edff" d="M0 0L6 3L0 6Z"/></marker></defs>' +
    '<rect x="' +
    left +
    '" y="' +
    top +
    '" width="' +
    width +
    '" height="' +
    height +
    '" fill="#0b1528"/>' +
    edges
      .map(
        (e) =>
          '<path marker-end="url(#arrow)" fill="none" stroke="' +
          escape(
            e.style.stroke.startsWith("var(") ? "#67e8f9" : e.style.stroke,
          ) +
          '" stroke-width="2" stroke-dasharray="' +
          escape(e.style.strokeDasharray || "none") +
          '" d="' +
          escape(e.data.path) +
          '"/>',
      )
      .join("") +
    nodes
      .map(
        ({ position: p, measured: m, data: d }) =>
          '<g transform="translate(' +
          p.x +
          " " +
          p.y +
          ')"><title>' +
          escape(d.label + " · " + d.subtitle) +
          '</title><rect width="' +
          m.width +
          '" height="' +
          m.height +
          '" rx="14" fill="#17283c" stroke="' +
          escape(/^#[a-f0-9]{3,8}$/i.test(d.color) ? d.color : "#83c8ff") +
          '"/>' +
          text(d.label, 32, 16) +
          text(d.subtitle, 57, 12) +
          "</g>",
      )
      .join("") +
    "</svg>"
  );
}
export function saveSvg(svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "atlas.svg";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
