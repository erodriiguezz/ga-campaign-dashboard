import { properties as seedProperties } from "@/lib/data/mock/properties";
import { makeDataSource } from "@/lib/sources";
import type { DataSourceId, Property, PropertyStatus } from "@/lib/types";

const STORAGE_KEY = "campaign-hub-properties-v1";

type Listener = () => void;

let memory: Property[] | null = null;
const listeners = new Set<Listener>();

function cloneSeed(): Property[] {
  return structuredClone(seedProperties);
}

function readStorage(): Property[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Property[];
  } catch {
    return null;
  }
}

function writeStorage(next: Property[]) {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function ensureMemory(): Property[] {
  if (memory) return memory;
  memory = readStorage() ?? cloneSeed();
  return memory;
}

function emit() {
  for (const listener of listeners) listener();
}

export function subscribeProperties(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPropertiesSnapshot(): Property[] {
  return ensureMemory();
}

const serverPropertiesSnapshot = cloneSeed();

export function getServerPropertiesSnapshot(): Property[] {
  return serverPropertiesSnapshot;
}

export function getPropertyFromStore(id: string): Property | null {
  return ensureMemory().find((p) => p.id === id) ?? null;
}

function commit(next: Property[]) {
  memory = next;
  writeStorage(next);
  emit();
}

function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return base || "property";
}

export interface CreatePropertyInput {
  name: string;
  url: string;
  industry: string;
  status: PropertyStatus;
  healthScore: number;
  summary: string;
  sourceIds: DataSourceId[];
}

export function createProperty(input: CreatePropertyInput): Property {
  const current = ensureMemory();
  let id = slugify(input.name);
  let n = 2;
  while (current.some((p) => p.id === id)) {
    id = `${slugify(input.name)}-${n}`;
    n += 1;
  }

  const property: Property = {
    id,
    name: input.name.trim(),
    url: input.url.trim(),
    industry: input.industry.trim(),
    status: input.status,
    healthScore: input.healthScore,
    summary: input.summary.trim(),
    sources: input.sourceIds.map((sourceId) => makeDataSource(sourceId, true)),
  };

  commit([property, ...current]);
  return property;
}

export function addSourceToProperty(
  propertyId: string,
  sourceId: DataSourceId,
): Property | null {
  const current = ensureMemory();
  const index = current.findIndex((p) => p.id === propertyId);
  if (index < 0) return null;

  const property = current[index];
  const existing = property.sources.find((s) => s.id === sourceId);
  let sources = property.sources;

  if (existing) {
    sources = property.sources.map((s) =>
      s.id === sourceId
        ? { ...s, connected: true, lastSyncedAt: new Date().toISOString() }
        : s,
    );
  } else {
    sources = [...property.sources, makeDataSource(sourceId, true)];
  }

  const nextProperty = { ...property, sources };
  const next = [...current];
  next[index] = nextProperty;
  commit(next);
  return nextProperty;
}

export function disconnectSourceFromProperty(
  propertyId: string,
  sourceId: DataSourceId,
): Property | null {
  const current = ensureMemory();
  const index = current.findIndex((p) => p.id === propertyId);
  if (index < 0) return null;

  const property = current[index];
  const nextProperty = {
    ...property,
    sources: property.sources.map((s) =>
      s.id === sourceId ? { ...s, connected: false } : s,
    ),
  };
  const next = [...current];
  next[index] = nextProperty;
  commit(next);
  return nextProperty;
}
