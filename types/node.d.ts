import type { Provider, Registry, RegistryData } from './index.js';

export type ProvidersData = RegistryData;
export type ProviderRegistry = Registry;

export interface ValidationResult {
  ok: boolean;
  providers: { errors: string[]; warnings: string[]; [key: string]: unknown };
  schema: { errors: { path: string; message: string }[] };
  stats: { providers: number };
}

export const REPO_ROOT: string;

export function readJson(filePath: string): Promise<any>;
export function loadRegistry(rootDir?: string): Promise<{ registry: ProviderRegistry; providersData: ProvidersData }>;
export function validateAll(rootDir?: string): Promise<ValidationResult>;
export function toTypeScriptModule(providersData: ProvidersData): string;