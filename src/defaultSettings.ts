export type SetupSettings = {
  version: string;
  initialized: boolean;
  workspace: {
    name: string;
    folders: string[];
    excluded: string[];
    type: string;
    purpose: string;
    path_policy: string;
    analysis_level: string;
    reference_tool?: string;
    include_chat_history?: boolean;
    task_path?: string;
  };
  manual_components?: unknown[];
  viewer: { palette: string; language?: string; palettes?: Record<string, unknown> };
};

export const DEFAULT_SETTINGS: SetupSettings = {
  version: '1.0',
  initialized: false,
  workspace: {
    name: '',
    folders: [],
    excluded: ['node_modules', 'dist', '.git', 'coverage', '.cache'],
    type: 'project',
    purpose: '',
    path_policy: 'relative',
    analysis_level: 'deep',
    reference_tool: 'auto',
    include_chat_history: false
  },
  manual_components: [],
  viewer: { palette: 'dark', language: 'it' }
};
