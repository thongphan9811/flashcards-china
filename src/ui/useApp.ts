"use client";

import { useSyncExternalStore } from "react";
import { createApp, type App } from "@/core/app";
import { browserStorage } from "@/core/browserStorage";
import { systemClock } from "@/core/clock";

let app: App | undefined;
const browserApp = () =>
  (app ??= createApp({ storage: browserStorage(window.localStorage), clock: systemClock }));

const never = () => () => {};

/**
 * The app core, or `null` while rendering on the server and during hydration
 * (the data only exists in the browser). Re-renders after every write.
 */
export function useApp(): App | null {
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  const instance = inBrowser ? browserApp() : null;
  useSyncExternalStore(
    instance?.subscribe ?? never,
    () => instance?.version() ?? 0,
    () => 0,
  );
  return instance;
}
