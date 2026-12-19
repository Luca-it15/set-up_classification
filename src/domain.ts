import type { AIWorkspaceDescriptionFormat as Schema } from "./awdf-schema.ts";

// Extensible records from JSON documents. Required fields are defined separately
// for each processing stage. Schema validation remains at the import boundary.
export type Fields = Record<string, any>;
export interface ScanFile extends Fields {
  relative: string;
  absolute: string;
  localRelative: string;
  workspaceRoot: string;
}
export interface Binding extends Fields {
  tool: string;
  surface: string;
}
export interface Artifact extends Fields {
  artifactPath: string;
  recognizedBy: Binding[];
  conflictsWith: string[];
  file: ScanFile;
  format: string;
  activation: string;
  path: string;
}
export interface ComponentRow extends Fields {
  id: string;
  name: string;
  kind: string;
  properties: Fields;
}
export interface LinkRow extends Fields {
  id: string;
  type: string;
  source_id: string;
  target_id: string;
  properties?: Fields;
}
export interface SnapshotData extends Fields {
  id: string;
  files: (Fields & { path: string; content: string })[];
  static_contracts: {
    unassociated_component_ids?: string[];
    records: (Fields & {
      id: string;
      status: string;
      target_id: string;
      tool_id: string;
    })[];
  };
}
export interface Report extends Fields {
  format_version: Schema["format_version"];
  metadata: Pick<Schema["metadata"], "report_id" | "created_at"> & Fields;
  workspace: Schema["workspace"];
  components: ComponentRow[];
  relationships: LinkRow[];
  evidence: Fields[];
  extensions: Fields & {
    "org.awdf.description": Fields & {
      snapshot: SnapshotData;
      instruction_sources: Fields[];
    };
  };
}
export type ReadSource = (file: ScanFile) => string;
