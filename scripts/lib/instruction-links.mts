import type { Fields, ScanFile, Binding } from "../../src/domain.ts";
import path from 'node:path';
import crypto from 'node:crypto';
const normalize = (value: string) => String(value || '').replaceAll('\\', '/').replace(/^\.\//, '').replace(/\/$/, '');
const within = (parent: string, target: string) => parent === '.' || !parent || target === parent || target.startsWith(parent + '/');
const wildcard = (pattern: string, target: string) => {
  const escaped = normalize(pattern).replace(/[.+^$()|[\]\\{}]/g, '\\$&').replaceAll('**/', '§').replaceAll('**', '¶').replaceAll('*', '[^/]*').replaceAll('§', '(?:.*/)?').replaceAll('¶', '.*');
  return new RegExp('^' + escaped + '$').test(target);
};
export function bindingDirective(line: string) { return directive(line) !== null; }
// Extraction grammar only. Quality, contradictions and arbitrary prose require review.
function directive(line: string) {
  let value = line.trim().replace(/^(?:[-*]|\d+\.)\s+/, '');
  if (/\b(?:not|never|don't|unless|except|example|optional|may|could|should|non|mai|salvo|eccetto|esempio|facoltativo|puoi|potresti)\b/i.test(value)) return null;
  const conditions = [];
  const before = /^(?:before (?:modifying|editing) (?:the )?code|prima di modificare il codice),\s*/i;
  if (before.test(value)) { conditions.push({ type: 'task_kind', value: 'code_modification' }); value = value.replace(before, ''); }
  const subject = value.match(/^(?:documentation questions|domande sulla documentazione)\s+(?:must|devono)\s+(use|consult|read|search|usare|consultare|leggere|cercare)\s+/i);
  if (subject) {
    conditions.push({ type: 'task_kind', value: 'documentation_query' });
    value = value.slice(subject[0].length);
  }
  const match = subject || value.match(/^(?:(?:always|sempre)\s+|(?:you must|devi|è obbligatorio)\s+)?(read|consult|use|follow|search|leggi|consulta|usa|segui|cerca|leggere|consultare|usare|seguire|cercare)\s+/i);
  if (!match) return null;
  const tail = value.replace(/\x60[^\x60]+\x60|\]\([^)]+\)/g, '');
  if (/\b(?:before answering documentation questions|prima di rispondere a domande sulla documentazione)[.!?]?\s*$/i.test(tail)) conditions.push({ type: 'task_kind', value: 'documentation_query' });
  else if (/\b(?:before answering|prima di rispondere)[.!?]?\s*$/i.test(tail)) conditions.push({ type: 'task_kind', value: 'answer' });
  else if (/\bfor project questions[.!?]?\s*$/i.test(tail)) conditions.push({ type: 'task_kind', value: 'project_question' });
  else if (/\bwhen you need domain information[.!?]?\s*$/i.test(tail)) conditions.push({ type: 'task_kind', value: 'domain_information' });
  else if (/\b(?:before|after|prima|dopo|only|solo|if|se|when|quando)\b/i.test(tail)) conditions.push({ type: 'unresolved', value: tail });
  return { action: match[1], conditions };
}
function linesOf(content: string) {
  let fenced = false, exampleDepth: number|null = null, comment = false;
  return content.split(/\r?\n/).flatMap((line, index) => {
    if (comment) { if (line.includes('-->')) comment = false; return []; }
    if (line.includes('<!--')) { if (!line.includes('-->')) comment = true; return []; }
    if (/^\s*(\x60\x60\x60|~~~)/.test(line)) { fenced = !fenced; return []; }
    const heading = line.match(/^\s*(#+)\s/);
    if (heading) {
      if (exampleDepth && heading[1].length <= exampleDepth) exampleDepth = null;
      if (/example|esempio|esempi/i.test(line)) exampleDepth = heading[1].length;
    }
    // A later prohibition applies to its own references, not to every path on
    // the physical line. Keep the original line for verifiable citations.
    return fenced || exampleDepth || /^\s*(?:>|#)/.test(line) ? []
      : line.split(/(?<=[.!?])\s+(?=(?:Do not|Don't|Never|Non|Mai)\b)/i)
        .map(clause => ({ line: clause, original: line, number: index + 1 }));
  });
}
// Built once per inventory/analysis. Lookups depend only on path depth.
export function pathPrefixes(value: string) {
  const result = [];
  let current = normalize(path.posix.normalize(value));
  while (current && current !== '.') {
    result.push(current);
    const parent = path.posix.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return result;
}
export const compactExcerpt = (value: string) => String(value || '').replace(/\s+/g, ' ').trim().slice(0, 240);
export function filesystemPath(value: string) {
  if (!value || /^[a-z][a-z0-9+.-]*:\/\//i.test(value)) return false;
  if (/[|;&<>\x60\r\n"'={}()[\]]/.test(value) || /(?:^|\s)-{1,2}\w|\$|\s[+*/-]\s/.test(value)) return false;
  // A path with spaces needs a recognizable file suffix or explicit path syntax.
  if (/\s/.test(value) && !/(?:^\.{1,2}[\/\\]|[\/\\]|\.[a-z0-9]{1,12}$)/i.test(value)) return false;
  if (/\s/.test(value) && /^(?:rtk|git|npm|npx|node|python|bash|sh|cd|echo|curl|pnpm|yarn)\s/i.test(value)) return false;
  if (/^[\w.-]+\s+(?:run|exec|install|add|commit|checkout|push|pull|test|build)\s+|^\S+\s+\.{1,2}[\/\\]/i.test(value)) return false;
  return value !== '.' && value !== '..';
}
function pathsOf(line: string, targets = new Set(), source = '.') {
  const marked = [...line.matchAll(/\x60([^\x60\n]+)\x60|\]\(([^)\s]+)\)|(?:^|\s)@([^\s]+\.md)(?=\s|$)/g)].map(match => {
    let value = match[1] || match[2] || match[3];
    // Decode Markdown URL paths only; literal filesystem paths stay literal.
    if (match[2] && !/^[a-z]+:\/\//i.test(value)) {
      const [pathname, ...fragment] = value.split('#');
      try { value = decodeURIComponent(pathname) + (fragment.length ? '#' + fragment.join('#') : ''); } catch { /* Keep malformed escapes as an unresolved reference. */ }
    }
    return { value, imported: !!match[3] };
  });
  const explicit = marked.filter(ref => filesystemPath(ref.value));
  if (!targets.size) return explicit;
  const bareLine = line.replace(/\x60[^\x60\n]+\x60|\]\([^)]+\)/g, ' ');
  const bare = [...bareLine.matchAll(/(?:^|[\s("'\x60])((?:\.{1,2}\/)?[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*\/?)(?=$|[\s),:;.!?\x60])/g)]
    .map(match => match[1].replace(/[.,;:!?]+$/, ''))
    .filter(value => pathPrefixes(value).filter(prefix => !/^(?:\.\.\/)*\.\.$/.test(prefix)).some(prefix => targets.has(normalize(path.posix.join(source, prefix)))))
    .map(value => ({ value, imported: false }));
  return [...new Map([...explicit, ...bare].map(ref => [ref.value, ref])).values()];
}
function resolve(source: string, value: string) {
  const local = value.split('#')[0].replaceAll('\\', '/');
  if (/^[a-z]+:\/\//i.test(local)) return null;
  if (!local || path.posix.isAbsolute(local) || /^[A-Z]:/i.test(local)) return { path: local, outside: true };
  const target = normalize(path.posix.join(path.posix.dirname(source), local));
  return { path: target, outside: target === '..' || target.startsWith('../') };
}
// Discovery keeps optional availability separate from contractual obligations.
export function setupResourceReferences(content: string, targets: string[] | Set<string> = [], { claudeImports = false, sourceDirectory = '.' } = {}) {
  const targetIndex = targets instanceof Set ? targets : new Set(targets.map(normalize));
  let requiredContextTable = false;
  return linesOf(content).flatMap(({ line, original, number }) => {
    if (!line.trim().startsWith('|')) requiredContextTable = false;
    if (/^\s*\|\s*Trigger\s*\|\s*Required context\s*\|/i.test(line)) requiredContextTable = true;
    const routing = requiredContextTable && !/^\s*\|\s*(?:Trigger\b|[-:])/i.test(line);
    const command = directive(line);
    const optional = /\b(?:may|can|optional|optionally|puoi|facoltativ[oaie])\b/i.test(line);
    const optionalAction = optional && /\b(?:read|consult|use|follow|search|leggi|consulta|usa|segui|cerca|leggere|consultare|usare)\b/i.test(line);
    const negated = /\b(?:not|never|don't|non|mai)\b/i.test(line);
    const operational = !negated && (!!command || routing || optionalAction);
    return pathsOf(line, operational ? targetIndex : new Set(), sourceDirectory).map(ref => ({
      value: ref.value, line: number, excerpt: compactExcerpt(original),
      action: command?.action || null,
      operational: !negated && (!!command || routing || optionalAction || (ref.imported && claudeImports)),
      optional: !!optional, conditions: command?.conditions || (routing ? [{ type: 'unresolved', value: line.split('|')[1].trim() }] : []), imported: ref.imported
    }));
  });
}
export function instructionScope(artifact: Fields) {
  const name = normalize(artifact.path);
  const special = name.match(/^(.*?)(?:\.claude\/|\.github\/)/);
  return special ? special[1].replace(/\/$/, '') || '.' : path.posix.dirname(name);
}
export function applicableInstructions(artifacts: Fields[], toolId: string, taskPath = '.', toolModes:Record<string,string> = {}, aggregateRepositoryScopes = false) {
  return artifacts.filter(artifact => {
    if (artifact.category !== 'behavior_contract' || !artifact.readable || artifact.syntaxStatus === 'invalid' || artifact.activation === 'shadowed_by_override' || !artifact.recognizedToolIds.includes(toolId)) return false;
    const modes = (artifact.recognizedBy || []).filter((binding: Binding) => binding.tool === toolId);
    if (toolModes[toolId] && modes.length && !modes.some((binding: Binding) => binding.surface.replaceAll('-', '_') === toolModes[toolId].replaceAll('-', '_') && binding.validity?.applicability !== 'not_applicable')) return false;
    if (toolId === 'github_copilot' && !toolModes[toolId]) return false;
    const aggregate = aggregateRepositoryScopes && artifact.file.repositoryRoot !== artifact.file.workspaceRoot && /^(?:AGENTS(?:\.override)?\.md|CLAUDE\.md|\.claude\/CLAUDE\.md|\.github\/(?:copilot-instructions\.md|instructions\/.+\.instructions\.md))$/.test(artifact.file.repositoryRelative || '');
    if (!aggregate && !within(instructionScope(artifact), normalize(taskPath) || '.')) return false;
    if (artifact.selector && artifact.selectorMode !== 'global' && !aggregate) {
      const selectors = Array.isArray(artifact.selector) ? artifact.selector : String(artifact.selector).split(',');
      const scope = instructionScope(artifact);
      const localTask = scope === '.' ? taskPath : normalize(taskPath).slice(scope.length + 1);
      if (taskPath === '.' || !selectors.some(selector => wildcard(selector.trim(), localTask))) return false;
    }
    return true;
  });
}
export function inspectInstructionReferences<F extends {relative:string}>({ artifacts, files, readText, referenceStatus = (target: string, file: Fields|undefined): 'present' | 'missing' | 'excluded' | 'unreadable' => file ? 'present' : 'missing' }: { artifacts: Fields[]; files: F[]; readText: (file:F)=>string; referenceStatus?: (target:string,file?:F)=>string }) {
  const byPath = new Map(files.map(file => [normalize(file.relative), file]));
  const references: Fields[] = [], issues: Fields[] = [], visitedPaths = new Set(), completed = new Set();
  const visit = (file: F, chain: string[] = [], toolIds: string[] = []) => {
    const source = normalize(file.relative);
    if (chain.includes(source)) { issues.push({ code: 'instruction_reference_cycle', path: source, chain: [...chain, source] }); return; }
    if (chain.length > 16) { issues.push({ code: 'instruction_reference_depth', path: source }); return; }
    const visitKey = JSON.stringify([source, [...toolIds].sort()]);
    if (completed.has(visitKey)) return;
    visitedPaths.add(source);
    let content;
    try { content = readText(file); } catch { issues.push({ code: 'instruction_reference_unreadable', path: source }); return; }
    for (const { line, original, number } of linesOf(content)) for (const ref of pathsOf(line).filter(ref => /\.md(?:#.*)?$/i.test(ref.value))) {
      const resolved = resolve(source, ref.value);
      if (!resolved) continue;
      if (resolved.outside) { issues.push({ code: 'instruction_reference_outside_scope', path: source, line: number }); continue; }
      const targetFile = byPath.get(resolved.path);
      const effectiveStatus = referenceStatus(resolved.path, targetFile);
      references.push({ source_path: source, target_path: resolved.path, line: number, excerpt: compactExcerpt(original), status: effectiveStatus });
      if (effectiveStatus !== 'present') issues.push({ code: 'instruction_reference_' + effectiveStatus, path: source, target_path: resolved.path, line: number });
      // Navigation links do not load instructions. Only recognized directives/imports do.
      const command = directive(line);
      const loadsInstructions = (command && !command.conditions.length) || (ref.imported && toolIds.includes('claude_code'));
      if (targetFile && effectiveStatus === 'present' && loadsInstructions) visit(targetFile, [...chain, source], toolIds);
    }
    completed.add(visitKey);
  };
  for (const artifact of artifacts.filter(item => item.category === 'behavior_contract' && item.activation !== 'shadowed_by_override')) visit(artifact.file, [], artifact.recognizedToolIds || []);
  return { references, issues, visited_paths: [...visitedPaths] };
}
export function analyzeInstructionLinks({ artifacts, targets, toolIds, readText, files = undefined, taskPath = '.', toolModes = {}, incomplete = false, intended = [], aggregateRepositoryScopes = false }: { artifacts: Fields[]; targets: Fields[]; toolIds: string[]; readText: (file:ScanFile)=>string; files?: ScanFile[]; taskPath?: string; toolModes?: Record<string,string>; incomplete?: boolean; intended?: Fields; aggregateRepositoryScopes?: boolean }) {
  const bindings: Fields[] = [], gaps: Fields[] = [], references: Fields[] = [], records: Fields[] = [];
  if (!targets.length) return { bindings, gaps, references, records, task_path: taskPath, limitations: [] };
  const byPath = new Map((files || artifacts.map(item => item.file)).map(file => [normalize(file.relative), file]));
  const existingPaths = new Set([...byPath.keys()].flatMap(pathPrefixes));
  const exists = (target: string) => existingPaths.has(target);
  const targetPaths = new Set(targets.map((item: Fields) => normalize(item.path)).filter(Boolean));
  const targetIds = new Map();
  for (const target of targets) {
    const key = normalize(target.path);
    if (!targetIds.has(key)) targetIds.set(key, []);
    targetIds.get(key).push(target.id);
  }
  for (const toolId of toolIds) {
    const applicable = applicableInstructions(artifacts, toolId, taskPath, toolModes, aggregateRepositoryScopes);
    const instructions: Fields[] = [];
    const budgetByRepository = new Map();
    if (toolId === 'codex') for (const root of applicable) {
      const scope = root.file.repositoryRoot || root.file.workspaceRoot || '.';
      let content; try { content = readText(root.file); } catch { continue; }
      budgetByRepository.set(scope, (budgetByRepository.get(scope) || 0) + Buffer.byteLength(content));
    }
    const walk = (file: ScanFile, root: Fields, chain: string[] = [], citations: Fields[] = []) => {
      const source = normalize(file.relative);
      if (chain.includes(source) || chain.length > (toolId === 'claude_code' ? 4 : 16)) return;
      let content; try { content = readText(file); } catch { return; }
      let listCondition = null;
      for (const { line, original, number } of linesOf(content)) {
        if (/^\s*Per richieste del tipo\b/i.test(line) && /:\s*$/.test(line)) {
          listCondition = { type: 'task_kind', value: 'documentation_query' };
          continue;
        }
        if (!line.trim() || (listCondition && !/^\s*[-*]\s+/.test(line))) listCondition = null;
        const command = directive(line);
        if (command && listCondition) command.conditions.push(listCondition);
        const citation = { path: source, start_line: number, end_line: number, excerpt: original };
        for (const ref of pathsOf(line, command ? targetPaths : new Set(), path.posix.dirname(source))) {
          const resolved = resolve(source, ref.value); if (!resolved) continue;
          instructions.push({ source, line: number, excerpt: original, negated: /\b(?:not|never|don't|non|mai)\b/i.test(line), resolved, command, root, chain: [...chain, source], evidence: [...citations, citation] });
          const targetFile = byPath.get(resolved.path);
          if (!resolved.outside && targetFile && /\.md$/i.test(resolved.path) && ((command && !command.conditions.length) || (ref.imported && toolId === 'claude_code'))) walk(targetFile, root, [...chain, source], [...citations, citation]);
        }
      }
    };
    for (const root of applicable) walk(root.file, root);
    const referencesByTarget = new Map();
    for (const instruction of instructions) {
      const key = pathPrefixes(instruction.resolved.path).find(prefix => targetIds.has(prefix));
      for (const id of targetIds.get(key) || []) {
        if (!referencesByTarget.has(id)) referencesByTarget.set(id, []);
        referencesByTarget.get(id).push(instruction);
      }
    }
    for (const target of targets) {
      const targetPath = normalize(target.path), candidates: Fields[] = [];
      const workflow = intended.find((item: Fields) => item.tool_id === toolId && normalize(item.path) === targetPath && within(item.scope || '.', taskPath));
      const related = referencesByTarget.get(target.id) || [];
      const operational = related.filter((item: Fields) => item.command);
      const conflict = related.some((item: Fields) => item.negated);
      for (const item of related) references.push({ tool_id: toolId, target_id: target.id, source_path: item.source, line: item.line, excerpt: compactExcerpt(item.excerpt), binding: !!item.command });
      for (const item of operational) {
        if (item.resolved.outside || (files && !exists(item.resolved.path)) || conflict || item.command.conditions.some((condition: Fields) => condition.type === 'unresolved') || incomplete || (budgetByRepository.get(item.root.file.repositoryRoot || item.root.file.workspaceRoot || '.') || 0) > 32768) continue;
        // Several entry points on the same instruction line may resolve to one
        // collection. They express one contract, whose identity is line-based.
        if (candidates.some(candidate => candidate.source_path === item.source && candidate.line === item.line
          && JSON.stringify(candidate.reference_chain) === JSON.stringify(item.chain))) continue;
        candidates.push({ tool_id: toolId, target_id: target.id, source_path: item.source, line: item.line, excerpt: item.excerpt, method: 'explicit_imperative_v1',
          scope: instructionScope(item.root), conditions: [...item.command.conditions, ...(item.root.selector && item.root.selectorMode !== 'global' ? [{type:'path_glob',values:Array.isArray(item.root.selector)?item.root.selector:String(item.root.selector).split(',').map(value=>value.trim())}] : [])], exceptions: [], action: item.command.action,
          reference_chain: item.chain, evidence: item.evidence, resolved_path: item.resolved.path, applicability: 'applicable',
          limitations: ['Static grammar extraction; semantic consistency not reviewed. Prescribed behavior is not runtime execution.'] });
      }
      bindings.push(...candidates);
      if (!candidates.length) gaps.push({ tool_id: toolId, target_id: target.id, status: incomplete ? 'insufficient_evidence' : 'not_evaluated', reason: 'no_demonstrated_binding', suggested_action: 'Nel file di istruzioni applicabile, specificare quando e come consultare la risorsa se necessaria; far revisionare condizioni ed eccezioni.' });
      if (!candidates.length && !workflow && !operational.length) continue;
      const base = { tool_id: toolId, target_id: target.id, scope: workflow?.scope || '.', conditions: [], exceptions: [], action: null, evidence: [], reference_chain: [], applicability: 'uncertain', required: workflow?.required ?? null, conflicts: conflict ? ['Possible negation requires semantic review'] : [], limitations: ['Absence from a limited grammar is not proof of contract absence.'] };
      const status = candidates.length ? 'contract_present' : incomplete || conflict ? 'contract_uncertain' : operational.some((item: Fields) => item.resolved.outside || (files && !exists(item.resolved.path))) ? 'contract_invalid' : workflow?.required === false ? 'contract_not_required' : 'contract_uncertain';
      for (const candidate of candidates.length ? candidates : [null]) {
        const record: Fields = { ...base, ...candidate, status };
        record.id = 'contract_' + crypto.createHash('sha256').update(JSON.stringify([toolId, target.id, record.scope, record.reference_chain, record.line])).digest('hex').slice(0, 16);
        if (!records.some(item => item.id === record.id)) records.push(record);
      }
    }
  }
  return { bindings, gaps, references, records, task_path: taskPath, limitations: ['Static grammar recognizes a subset of explicit imperatives. Arbitrary conditions, exceptions, conflicts and missing contracts require semantic review.', 'Availability and observed use do not establish contractual obligation.'] };
}
