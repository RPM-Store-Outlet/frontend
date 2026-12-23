"use client";

import { createContext, useContext } from "react";
import { siteConfig } from "@/lib/site-config";

// Gives client components the live store settings and category list
// (loaded on the server in app/layout.js).
const StoreContext = createContext({ settings: siteConfig, categories: [] });

export function StoreProvider({ settings, categories, children }) {
  return <StoreContext.Provider value={{ settings, categories }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
