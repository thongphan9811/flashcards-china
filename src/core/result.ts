/** Outcome of an operation a learner can get wrong. Screens translate `error` codes. */
export type Result<T, E extends string> = { ok: true; value: T } | { ok: false; error: E };
