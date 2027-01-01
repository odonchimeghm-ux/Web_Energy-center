import type { Board } from './sections';
declare const AL: {
  CATS: { id: string; name: string; color: string }[];
  uid(prefix?: string): string;
  norm(text: string): string;
  newState(): Board;
  migrate(state: unknown): Board;
};
export default AL;
