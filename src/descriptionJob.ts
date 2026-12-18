export interface DescriptionSummary {
  report_id: string;
  format_version: string;
  components: Record<string, Record<string, number>>;
  source_coverage: { instruction_sources: number };
  primary_tool_keys: string[];
  task_path: string;
}

export type DescriptionJob =
  | { status: 'idle'; id?: never; summary?: never; error?: never }
  | ({ id: string; started_at: string } & (
    | { status: 'running'; summary?: never; error?: never }
    | { status: 'succeeded'; completed_at: string; summary: DescriptionSummary; error?: never }
    | { status: 'failed'; completed_at: string; error: string; summary?: never }
  ));
