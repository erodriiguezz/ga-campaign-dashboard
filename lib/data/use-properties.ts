"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  getPropertiesSnapshot,
  getPropertyFromStore,
  getServerPropertiesSnapshot,
  subscribeProperties,
} from "@/lib/data/store";

export function useProperties() {
  return useSyncExternalStore(
    subscribeProperties,
    getPropertiesSnapshot,
    getServerPropertiesSnapshot,
  );
}

export function useProperty(id: string) {
  const properties = useProperties();
  return useMemo(
    () => properties.find((p) => p.id === id) ?? getPropertyFromStore(id),
    [properties, id],
  );
}
