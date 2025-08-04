import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./Routes/ProtectedRoute";
import PublicRoute from "./Routes/PublicRoute";
import Login from "./Pages/Login/Login";
import Dashboard from "./Pages/Dashboard/Dashboard";
import Production from "./Pages/Production/Production";
import WorkOrders from "./Pages/Production/WorkOrders";
import QualityControl from "./Pages/Production/QualityControl";
import Inventory from "./Pages/Inventory/Inventory";
import Reports from "./Pages/Reports/Reports";
import Settings from "./Pages/Settings/Settings";
import { Layout } from "./Components/Layout";
import { useAuth } from "./Auth/AuthforJWT";
import CustomerManagement from "./Components/Customer";
import DepartmentManagement from "./Components/Department";

// Import Layout CSS
import "./Styles/Layout.css";

function App() {
  const { isAuthenticated } = useAuth();


  return (
    <Routes>
      {/* Default route → redirect based on authentication */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public login route */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Protected dashboard route with Layout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected production routes with Layout */}
      <Route
        path="/production"
        element={
          <ProtectedRoute>
            <Layout>
              <Production />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Nested production routes */}
      <Route
        path="/production/work-orders"
        element={
          <ProtectedRoute>
            <Layout>
              <WorkOrders />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer"
        element={
          <ProtectedRoute>
            <Layout>
              <CustomerManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/department"
        element={
          <ProtectedRoute>
            <Layout>
              <DepartmentManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/production/quality"
        element={
          <ProtectedRoute>
            <Layout>
              <QualityControl />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected inventory routes with Layout */}
      <Route
        path="/inventory"
        element={
          <ProtectedRoute>
            <Layout>
              <Inventory />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected reports routes with Layout */}
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <Layout>
              <Reports />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected settings routes with Layout */}
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Fallback route → redirect based on authentication */}
      <Route
        path="*"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
