"use client";

import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "./api";

export type FetchState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: T };

/**
 * Loads data on mount. `loader` must be a stable function (a module-level
 * import such as getRegions). `reload()` refetches while keeping the current
 * data on screen; `retry()` shows the loading state again first.
 */
export function useFetch<T>(loader: () => Promise<T>) {
  const [state, setState] = useState<FetchState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loader()
      .then((data) => active && setState({ status: "ready", data }))
      .catch((err) => active && setState({ status: "error", message: getErrorMessage(err) }));
    return () => {
      active = false;
    };
  }, [loader, attempt]);

  const reload = useCallback(() => setAttempt((a) => a + 1), []);
  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((a) => a + 1);
  }, []);

  return { state, reload, retry };
}
