import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./Auth/AuthforJWT";
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './index.css'
ModuleRegistry.registerModules([ AllCommunityModule ]);

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);
