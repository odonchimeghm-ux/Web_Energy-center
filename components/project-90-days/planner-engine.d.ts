import type { PlannerState } from './records';
export type PlannerHandle = { setState(next: PlannerState): void; resume(): void };
export function mountPlanner(
  root: HTMLElement,
  host: { state: PlannerState; onChange(state: PlannerState): void; sanitize(state: unknown): PlannerState }
): PlannerHandle;
