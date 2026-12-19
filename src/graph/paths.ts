export interface Link {
  id: string;
  source_id: string;
  target_id: string;
  properties?: { consumer_id?: string; conditional?: boolean };
}
// Never cross a different client on shared documents. Breadth first search
// returns a shortest directed path and terminates on cyclic references.
export function upstream(
  links: Link[],
  target: string,
  clients: Set<string>,
  owner?: string,
) {
  const incoming = new Map<string, string[]>();
  for (const e of links) {
    if (
      e.properties?.conditional ||
      (owner && e.properties?.consumer_id && e.properties.consumer_id !== owner)
    )
      continue;
    const list = incoming.get(e.target_id) ?? [];
    list.push(e.source_id);
    incoming.set(e.target_id, list);
  }
  const queue = [target],
    next = new Map<string, string>([[target, ""]]);
  for (const id of queue) {
    if (clients.has(id)) {
      if (owner && id !== owner) continue;
      const path = [id];
      for (let step = next.get(id); step; step = next.get(step))
        path.push(step);
      return path;
    }
    for (const source of incoming.get(id) ?? []) {
      if (!next.has(source)) {
        next.set(source, id);
        queue.push(source);
      }
    }
  }
  return [];
}
export function trace(links: Link[], edge: Link, clients: Set<string>) {
  const path = upstream(
    links,
    edge.source_id,
    clients,
    edge.properties?.consumer_id,
  );
  return [...(path.length ? path : [edge.source_id]), edge.target_id];
}
export function viewKey(id: string, layout: string) {
  let hash = 0;
  for (const c of layout) hash = (Math.imul(hash, 31) + c.charCodeAt(0)) | 0;
  return "atlas:view:" + id + ":" + hash;
}
export function recall(key: string) {
  try {
    const v = JSON.parse(sessionStorage.getItem(key) || "null");
    if (
      v &&
      [v.x, v.y, v.zoom].every(Number.isFinite) &&
      v.zoom >= 0.2 &&
      v.zoom <= 2
    )
      return { x: Number(v.x), y: Number(v.y), zoom: Number(v.zoom) };
  } catch {
    /* Local storage may be disabled. */
  }
  return null;
}
