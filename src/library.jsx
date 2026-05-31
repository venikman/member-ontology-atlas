import React, { createContext, useContext, useMemo, useState } from "react";
import { App } from "./main.jsx";

const AtlasContext = createContext(null);

export function OntologyAtlas({ adapter = null, sessionAccess = null }) {
  return (
    <AtlasProvider adapter={adapter} sessionAccess={sessionAccess}>
      <App />
    </AtlasProvider>
  );
}

export function AtlasProvider({ adapter = null, sessionAccess = null, children }) {
  const [selection, setSelection] = useState({ target: null });
  const value = useMemo(
    () => ({
      adapter,
      sessionAccess,
      selection,
      controller: {
        async search(query) {
          if (!adapter?.search) {
            const target = { type: "none", query, reason: "adapter-missing" };
            setSelection({ target });
            return target;
          }
          const target = await adapter.search({ query });
          setSelection({ target });
          return target;
        },
        clearSelection() {
          setSelection({ target: null });
        }
      }
    }),
    [adapter, selection, sessionAccess]
  );

  return <AtlasContext.Provider value={value}>{children}</AtlasContext.Provider>;
}

export function useAtlasController() {
  return useContext(AtlasContext)?.controller ?? null;
}

export function useAtlasSelection() {
  return useContext(AtlasContext)?.selection ?? { target: null };
}

export function useAtlasAdapter() {
  return useContext(AtlasContext)?.adapter ?? null;
}
