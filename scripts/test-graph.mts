import test from "node:test";
import assert from "node:assert/strict";
import { trace, upstream } from "../src/graph/paths.ts";
import { diagram } from "../src/graph/svg.ts";
import { dependencyReview } from "../src/graph/dependencies.ts";
const links = [
  ["a", "doc"],
  ["b", "doc"],
  ["doc", "ref"],
  ["ref", "doc"],
].map(([source_id, target_id], i) => ({
  source_id,
  target_id,
  id: String(i),
  type: "uses",
}));
test("directed paths stop on cycles and honor owners", () => {
  const tools = new Set(["a", "b"]);
  assert.deepEqual(
    trace(links, { ...links[2], properties: { consumer_id: "b" } }, tools),
    ["b", "doc", "ref"],
  );
  assert.deepEqual(upstream(links.slice(2), "ref", tools), []);
  assert.deepEqual(
    upstream(
      [{ ...links[0], properties: { conditional: true } }],
      "doc",
      tools,
    ),
    [],
  );
});
test("dependency review uses stable semantic endpoints and explicit conflicts", () => {
  const model = {
    components: ["a", "b", "doc", "ref"].map((id) => ({
      id,
      name: id,
      properties: { conflictsWith: id === "doc" ? ["ref"] : [] },
    })),
    relations: links,
    availableRelations: [],
    referenceRelations: [],
  };
  assert.deepEqual(dependencyReview(model).added, []);
  assert.deepEqual(
    dependencyReview(model, { ...model, relations: links.slice(1) }),
    { added: ["a → doc"], removed: [], conflicts: ["doc ↔ ref"] },
  );
});
test("SVG escapes scanned labels", () => {
  const svg = diagram(
    [
      {
        position: { x: 1, y: 2 },
        measured: { width: 230, height: 80 },
        data: { label: "<script>", subtitle: "A&B", color: "#abcdef" },
      },
    ],
    [],
  );
  assert.ok(!svg.includes("<script>") && svg.includes("A&amp;B"));
});
