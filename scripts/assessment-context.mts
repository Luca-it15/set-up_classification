import type { Fields, Report } from "../src/domain.ts";
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validateAwdfDocument } from './validate-awdf.mts';

// Emit each applicable source once, with exact citations and no inventory payload.
export function assessmentContext(report: Report, toolId: string) {
  const errors = validateAwdfDocument(report);
  if (errors.length) throw Error(errors.join('; '));
  const description = report.extensions['org.awdf.description'];
  const snapshot = description.snapshot;
  if (!snapshot.tool_context.applicable_tool_ids.includes(toolId)) throw Error('Tool is not applicable: ' + toolId);
  return {
    report_id: report.metadata.report_id, snapshot_id: snapshot.id, tool_id: toolId,
    task_path: snapshot.context.task_path, tool_context: {
      declarations: snapshot.tool_context.declarations.filter((item: Fields) => item.id === toolId),
      mode: snapshot.tool_context.tool_modes[toolId], profile: snapshot.tool_context.profiles[toolId]
    },
    instruction_sources: description.instruction_sources.filter(source => source.applicable_tool_ids.includes(toolId)).map(({ blocks, ...source }) => ({
      ...source, blocks: blocks.map((block: Fields) => block.evidence)
    })),
    resource_contracts: snapshot.static_contracts.records.filter(record => record.tool_id === toolId),
    limitations: report.limitations
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) try {
  const [input, toolId] = process.argv.slice(2);
  if (!input || !toolId) throw Error('Usage: node scripts/assessment-context.mts <REPORT> <TOOL>');
  console.log(JSON.stringify(assessmentContext(JSON.parse(fs.readFileSync(input, 'utf8')), toolId)));
} catch (cause) { const error = cause instanceof Error ? cause : new Error(String(cause));  console.error(error.message); process.exitCode = 1; }
