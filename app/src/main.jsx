// Punto de entrada de la app.
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { CuadernoProvider } from "./domain/contexto.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(<React.StrictMode><CuadernoProvider><App /></CuadernoProvider></React.StrictMode>);
