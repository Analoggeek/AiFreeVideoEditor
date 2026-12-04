import React from "react";
import ReactDOM from "react-dom/client";
import { Website } from "./Website.jsx";
import "./website.css";

ReactDOM.createRoot(document.getElementById("website-root")).render(
  <React.StrictMode>
    <Website />
  </React.StrictMode>
);
