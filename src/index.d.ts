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
export type RecordRequest = { record_id: string; recordId?: never } | { recordId: string; record_id?: never };
export type RecordDetail = Record<string, unknown>;
export type RecordsBatchRequest = Record<string, unknown>;
export type RecordsBatchResult = Record<string, unknown>;
export type TableRequest = Record<string, unknown>;
export type TableResult = Record<string, unknown>;
export type LassoRequest = Record<string, unknown>;
export type LassoResult = Record<string, unknown>;
export type ExportRequest = Record<string, unknown>;
export type ExportStatusRequest = { export_id: string; exportId?: never } | { exportId: string; export_id?: never };
export type ExportResult = Record<string, unknown>;
export type CountSource = "exact" | "aggregate" | "sampled" | "estimated" | "loaded_tile";
export type Point2D = { x: number; y: number };
export type LabelHitTarget = {
  clusterIndex: number;
  groupId?: string;
  labelId?: string;
  label?: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
};
export type CanvasActivation =
  | { type: "cluster-label"; clusterIndex: number; groupId?: string; labelId?: string; label?: string }
  | { type: "pin-record" | "select-record"; record: Record<string, unknown>; point: Point2D | null }
  | { type: "empty" };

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

export type AtlasUiPreset = "workbench" | "map-only" | "headless";
export type AtlasInitialView = { lens?: string; colorMode?: string; viewMode?: string };
export type AtlasEvent =
  | { type: "manifest-loaded"; manifest: AtlasManifest }
  | { type: "manifest-error"; error: unknown }
  | { type: "session-loaded"; sessionAccess: AtlasSessionAccess }
  | { type: "session-error"; error: unknown }
  | { type: "search"; query: string }
  | { type: "selection"; target: SelectionTarget };
export type AtlasBranding = {
  name?: string;
  tagline?: string;
  searchHint?: string;
  searchPlaceholder?: string;
};
export type OntologyAtlasProps = {
  adapter?: AtlasAdapter | null;
  sessionAccess?: AtlasSessionAccess | null;
  uiPreset?: AtlasUiPreset;
  initialView?: AtlasInitialView | null;
  branding?: AtlasBranding | null;
  onEvent?: (event: AtlasEvent) => void;
  children?: ReactNode;
};
export function OntologyAtlas(props: OntologyAtlasProps): ReactElement;
export function AtlasProvider(props: {
  adapter?: AtlasAdapter | null;
  sessionAccess?: AtlasSessionAccess | null;
  branding?: AtlasBranding | null;
  onEvent?: (event: AtlasEvent) => void;
  children?: ReactNode;
}): ReactElement;
export function useAtlasAdapter(): AtlasAdapter | null;
export function useAtlasController(): {
  search(query: string): Promise<SearchResult>;
  clearSelection(): void;
  emit(event: AtlasEvent): void;
} | null;
export function useAtlasManifest(): AtlasManifest | null;
export function useAtlasSessionAccess(): AtlasSessionAccess | null;
export function useAtlasBranding(): AtlasBranding;
export function useAtlasSelection(): { target: SelectionTarget };
export function createSyntheticDemoAdapter(options?: Record<string, unknown>): AtlasAdapter;
export function createHttpAtlasAdapter(options: { baseUrl: string; atlasVersion: string; fetchImpl?: typeof fetch }): AtlasAdapter;
export function buildAtlasManifest(options?: Record<string, unknown>): AtlasManifest;
export function validateAtlasCountResponse(response: unknown, manifest: AtlasManifest): { ok: boolean; errors: string[] };
export function assertAtlasCountResponse<T>(response: T, manifest: AtlasManifest): T;
export function validatePublicTilePayload(payload: unknown, manifest: AtlasManifest): { ok: boolean; errors: string[] };
export function assertPublicTilePayload<T>(payload: T, manifest: AtlasManifest): T;
export function resolveAtlasLookup(rawQuery: string, manifest?: AtlasManifest): SearchResult;
export function resolveCanvasActivation(options: {
  point: Point2D;
  labelTargets?: LabelHitTarget[];
  getPointHit?: () => { record?: Record<string, unknown>; point?: Point2D } | null;
  selectionTool?: "explore" | "pin" | string;
  preferPointHit?: boolean;
}): CanvasActivation;
export function clamp(value: number, min: number, max: number): number;
export function hitTestLabelTargets(point: Point2D, targets: LabelHitTarget[]): LabelHitTarget | null;
export function labelFontSize(cameraZoom: number): number;
export function makeLabelHitTarget(options: {
  clusterIndex: number;
  groupId?: string;
  labelId?: string;
  label?: string;
  screen: Point2D;
  cameraZoom: number;
  textWidth: number;
}): LabelHitTarget;
