import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { App } from "./main.jsx";
import {
  AtlasContext,
  useAtlasAdapter,
  useAtlasBranding,
  useAtlasController,
  useAtlasManifest,
  useAtlasSelection,
  useAtlasSessionAccess
} from "./atlasContext.js";

export { useAtlasAdapter, useAtlasBranding, useAtlasController, useAtlasManifest, useAtlasSelection, useAtlasSessionAccess };

export function OntologyAtlas({
  adapter = null,
  sessionAccess = null,
  uiPreset = "workbench",
  initialView = null,
  branding = null,
  onEvent = null,
  children = null
}) {
  return (
    <AtlasProvider adapter={adapter} sessionAccess={sessionAccess} branding={branding} onEvent={onEvent}>
      {uiPreset === "headless" ? children : <App initialView={initialView} />}
    </AtlasProvider>
  );
}

export function AtlasProvider({ adapter = null, sessionAccess = null, branding = null, onEvent = null, children }) {
  // Memoize branding on its primitive fields so a consumer can pass an inline
  // object literal (branding={{ name: "Acme" }}) without creating a new
  // reference every render — which would recompute the context value and
  // re-render every AtlasContext consumer. Null stays null so useAtlasBranding
  // falls back to DEFAULT_ATLAS_BRANDING.
  const memoizedBranding = useMemo(
    () =>
      branding
        ? {
            name: branding.name,
            searchHint: branding.searchHint,
            searchPlaceholder: branding.searchPlaceholder
          }
        : null,
    [branding?.name, branding?.searchHint, branding?.searchPlaceholder]
  );
  const [selection, setSelection] = useState({ target: null });
  const [manifest, setManifest] = useState(null);
  const [resolvedSessionAccess, setResolvedSessionAccess] = useState(sessionAccess);

  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const emit = useCallback((event) => {
    onEventRef.current?.(event);
  }, []);

  // Keep an explicitly supplied sessionAccess prop authoritative.
  useEffect(() => {
    if (sessionAccess != null) {
      setResolvedSessionAccess(sessionAccess);
    }
  }, [sessionAccess]);

  // When the adapter identity changes, drop the previous adapter's manifest so a
  // new adapter is never paired with the prior adapter's manifest while its own
  // is still loading (downstream gates wait for a fresh manifest before mapping
  // the new adapter's tiles). No-op on first mount (manifest already null).
  useEffect(() => {
    setManifest(null);
  }, [adapter]);

  // Consume the adapter: load the manifest and (unless the caller supplied one)
  // the live session access, so the default UI is actually driven by the adapter
  // instead of silently ignoring it.
  useEffect(() => {
    if (!adapter) {
      return undefined;
    }
    let cancelled = false;
    if (typeof adapter.loadManifest === "function") {
      Promise.resolve(adapter.loadManifest())
        .then((value) => {
          if (!cancelled) {
            setManifest(value);
            emit({ type: "manifest-loaded", manifest: value });
          }
        })
        .catch((error) => {
          if (!cancelled) {
            emit({ type: "manifest-error", error });
          }
        });
    }
    if (sessionAccess == null && typeof adapter.getSessionAccess === "function") {
      Promise.resolve(adapter.getSessionAccess())
        .then((value) => {
          if (!cancelled) {
            setResolvedSessionAccess(value);
            emit({ type: "session-loaded", sessionAccess: value });
          }
        })
        .catch((error) => {
          if (!cancelled) {
            emit({ type: "session-error", error });
          }
        });
    }
    return () => {
      cancelled = true;
    };
  }, [adapter, sessionAccess, emit]);

  const controller = useMemo(
    () => ({
      async search(query) {
        emit({ type: "search", query });
        if (!adapter?.search) {
          const target = { type: "none", query, reason: "adapter-missing" };
          setSelection({ target });
          emit({ type: "selection", target });
          return target;
        }
        const target = await adapter.search({ query });
        setSelection({ target });
        emit({ type: "selection", target });
        return target;
      },
      clearSelection() {
        setSelection({ target: null });
        emit({ type: "selection", target: null });
      },
      emit
    }),
    [adapter, emit]
  );

  const value = useMemo(
    () => ({
      adapter,
      sessionAccess: resolvedSessionAccess,
      manifest,
      selection,
      controller,
      branding: memoizedBranding
    }),
    [adapter, resolvedSessionAccess, manifest, selection, controller, memoizedBranding]
  );

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}
