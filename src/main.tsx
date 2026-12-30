import React from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app/App";
import "./styles/apple-base.css";
import "./styles/app.css";

createRoot(document.getElementById("root")!).render(<React.StrictMode><App /></React.StrictMode>);

// Offline support: register the service worker when served over http(s), not inside previews.
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !location.hostname.endsWith("claudeusercontent.com")) {
  addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => { /* optional */ }));
}
