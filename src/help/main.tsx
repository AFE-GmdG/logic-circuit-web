import React from "react";
import { createRoot } from "react-dom/client";

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";

import HelpApp from "./helpApp";

// Emotion-Cache ohne Stylis-Plugins erstellen (analog Hauptanwendung)
const emotionCache = createCache({
  key: "css",
  stylisPlugins: [],
});

const rootElement = document.getElementById("help-root");
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <CacheProvider value={emotionCache}>
      <HelpApp />
    </CacheProvider>,
  );
}
