import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./main.jsx";

const rootElement = document.getElementById("root");
if (rootElement) {
  createRoot(rootElement).render(<App />);
}
