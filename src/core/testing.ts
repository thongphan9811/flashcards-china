import type { Clock } from "./clock";
import type { Result } from "./result";

/** A clock that only moves when a test moves it. */
export function fakeClock(start = "2026-03-01T09:00:00") {
  let current = new Date(start);
  return {
    now: () => new Date(current),
    set: (iso: string) => {
      current = new Date(iso);
    },
    advance: (ms: number) => {
      current = new Date(current.getTime() + ms);
    },
  } satisfies Clock & Record<string, unknown>;
}

export function expectOk<T, E extends string>(result: Result<T, E>): T {
  if (!result.ok) throw new Error(`Expected success, got "${result.error}"`);
  return result.value;
}
