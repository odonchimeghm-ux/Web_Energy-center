import type { Board } from './sections';
export type BoardHost = {
  state: Board;
  /** Зургийн id → blob: хаяг */
  images: Record<string, string>;
  email: string;
  readOnly: boolean;
  onChange(state: Board): void;
  addImage(id: string, blob: Blob): void;
  removeImage(id: string): void;
  exportJson(state: Board): Promise<Blob>;
  importFile(file: File): void;
  wipe(): Promise<boolean>;
  logout(): void;
};
export type BoardHandle = {
  setState(next: Board, images?: Record<string, string>): void;
  setReadOnly(value: boolean): void;
  setStatus(kind: 'ok' | 'saving' | 'bad', text: string): void;
  toast(text: string): void;
  destroy(): void;
};
export function mountBoard(root: HTMLElement, host: BoardHost): BoardHandle;
