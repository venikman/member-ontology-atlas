import { createContext, useContext } from "react";

// Shared atlas context. Defined in its own module so both the library wrapper
// (library.jsx) and the demo shell (main.jsx) can read it without a circular
// import. Hooks fail closed to null/defaults when used outside an AtlasProvider,
// so the standalone demo entry keeps working unchanged.
export const AtlasContext = createContext(null);

export function useAtlasController() {
  return useContext(AtlasContext)?.controller ?? null;
}

export function useAtlasSelection() {
  return useContext(AtlasContext)?.selection ?? { target: null };
}

export function useAtlasAdapter() {
  return useContext(AtlasContext)?.adapter ?? null;
}

export function useAtlasManifest() {
  return useContext(AtlasContext)?.manifest ?? null;
}

export function useAtlasSessionAccess() {
  return useContext(AtlasContext)?.sessionAccess ?? null;
}

// Default brand surface for the standalone demo and any consumer that does not
// pass a branding prop. Consumers white-label by passing `branding` to
// <OntologyAtlas> / <AtlasProvider>; this hook fails closed to the default.
export const DEFAULT_ATLAS_BRANDING = { name: "OntoTwin" };

export function useAtlasBranding() {
  return useContext(AtlasContext)?.branding ?? DEFAULT_ATLAS_BRANDING;
}
