"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { disablePush, enablePush, pushState, type PushState } from "@/lib/push";

/** This device's push state, with on/off switches (enable must come from a tap). */
export function usePush() {
  const { user } = useAuth();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void pushState().then((s) => alive && setState(s));
    return () => {
      alive = false;
    };
  }, []);

  const enable = useCallback(async () => {
    if (!user) return;
    setBusy(true);
    try {
      setState(await enablePush(user.uid));
    } catch {
      setState(await pushState());
    } finally {
      setBusy(false);
    }
  }, [user]);

  const disable = useCallback(async () => {
    if (!user) return;
    setBusy(true);
    try {
      setState(await disablePush(user.uid));
    } finally {
      setBusy(false);
    }
  }, [user]);

  return { state, busy, enable, disable };
}
