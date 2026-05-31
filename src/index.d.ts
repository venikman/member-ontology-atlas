import type { ReactElement, ReactNode } from "react";

export type AtlasSessionAccess = {
  auth_state: "authenticated" | "none_synthetic_local_only" | string;
  authorization_state: "authorized" | "not_production" | string;
  detail_table_lasso_export_auth: "authorized" | "required_for_production" | string;
};

export type AtlasManifest = Record<string, unknown>;
export type TileRequest = { z: number; x: number; y: number };
export type DensityTile = Record<string, unknown>;
export type PointTile = Record<string, unknown>;
export type LabelTile = Record<string, unknown>;
export type SearchRequest = { query: string; mode?: string };
export type SelectionTarget = Record<string, unknown> | null;
export type SearchResult = Record<string, unknown>;
export type RecordRequest = { record_id?: string; recordId?: string };
export type RecordDetail = Record<string, unknown>;
export type RecordsBatchRequest = Record<string, unknown>;
export type RecordsBatchResult = Record<string, unknown>;
export type TableRequest = Record<string, unknown>;
export type TableResult = Record<string, unknown>;
export type LassoRequest = Record<string, unknown>;
export type LassoResult = Record<string, unknown>;
export type ExportRequest = Record<string, unknown>;
export type ExportStatusRequest = { export_id?: string; exportId?: string };
export type ExportResult = Record<string, unknown>;
export type CountSource = "exact" | "aggregate" | "sampled" | "estimated" | "loaded_tile";

export interface AtlasAdapter {
  loadManifest(): Promise<AtlasManifest>;
  getSessionAccess(): Promise<AtlasSessionAccess>;
  loadDensityTile(request: TileRequest): Promise<DensityTile>;
  loadPointTile(request: TileRequest): Promise<PointTile>;
  loadLabelTile(request: TileRequest): Promise<LabelTile>;
  search(request: SearchRequest): Promise<SearchResult>;
  getRecord(request: RecordRequest): Promise<RecordDetail>;
  getRecordsBatch(request: RecordsBatchRequest): Promise<RecordsBatchResult>;
  getTable(request: TableRequest): Promise<TableResult>;
  refineLasso(request: LassoRequest): Promise<LassoResult>;
  createExport(request: ExportRequest): Promise<ExportResult>;
  getExportStatus(request: ExportStatusRequest): Promise<ExportResult>;
}

export function OntologyAtlas(props: { adapter?: AtlasAdapter | null; sessionAccess?: AtlasSessionAccess | null }): ReactElement;
export function AtlasProvider(props: {
  adapter?: AtlasAdapter | null;
  sessionAccess?: AtlasSessionAccess | null;
  children?: ReactNode;
}): ReactElement;
export function useAtlasAdapter(): AtlasAdapter | null;
export function useAtlasController(): { search(query: string): Promise<SearchResult>; clearSelection(): void } | null;
export function useAtlasSelection(): { target: SelectionTarget };
export function createSyntheticDemoAdapter(options?: Record<string, unknown>): AtlasAdapter;
export function createHttpAtlasAdapter(options: { baseUrl: string; atlasVersion: string; fetchImpl?: typeof fetch }): AtlasAdapter;
export function buildAtlasManifest(options?: Record<string, unknown>): AtlasManifest;
export function validateAtlasCountResponse(response: unknown, manifest: AtlasManifest): { ok: boolean; errors: string[] };
export function assertAtlasCountResponse<T>(response: T, manifest: AtlasManifest): T;
export function validatePublicTilePayload(payload: unknown, manifest: AtlasManifest): { ok: boolean; errors: string[] };
export function assertPublicTilePayload<T>(payload: T, manifest: AtlasManifest): T;
export function resolveAtlasLookup(rawQuery: string, manifest?: AtlasManifest): SearchResult;
