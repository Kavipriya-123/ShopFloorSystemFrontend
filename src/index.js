import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./Auth/AuthforJWT";
import TestApp from "./TestApp";
import { Layout } from "./Components/Layout";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <BrowserRouter>
    <AuthProvider>
      <Layout>
        <TestApp></TestApp>
      </Layout>
    </AuthProvider>
  </BrowserRouter>
);
