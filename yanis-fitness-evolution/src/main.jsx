import "./compat.js";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AppProvider } from "./store/AppContext.jsx";
import "./styles.css";
import "./training-jarvis.css";
import "./photo-jarvis.css";
import "./lisible.css";
import "./coach.css";
createRoot(document.getElementById("root")).render(
  <AppProvider>
    <App />
  </AppProvider>,
);
