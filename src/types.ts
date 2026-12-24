export type WebStatus = 'active' | 'wip' | 'draft';
export type WebMode = 'react' | 'static' | 'placeholder';
export type ViewMode = 'grid' | 'table' | 'board';
export type SortField = 'number' | 'title' | 'category' | 'mode' | 'status' | 'updatedAt';
export type SortDirection = 'asc' | 'desc';

export interface WebMeta {
  id: string;
  number: number;
  code: string;
  title: string;
  category: string;
  status: WebStatus;
  mode: WebMode;
  description: string;
  tags: string[];
  updatedAt: string;
  staticUrl?: string;
  entryPath?: string;
}

export const STATUS_LABELS: Record<WebStatus, string> = {
  active: 'ACTIVO',
  wip: 'EN CURSO',
  draft: 'BORRADOR',
};

export const STATUS_ORDER: WebStatus[] = ['active', 'wip', 'draft'];

export const MODE_LABELS: Record<WebMode, string> = {
  react: 'REACT',
  static: 'HTML',
  placeholder: 'BASE',
};
