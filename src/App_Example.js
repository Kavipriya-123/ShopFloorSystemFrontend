// Alternative approach using nested routes with Outlet
// This file demonstrates how to create a more complex routing structure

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

// Import Layout CSS
import "./Styles/Layout.css";

/*
 * MULTIPLE PROTECTED ROUTES IMPLEMENTATION GUIDE
 *
 * Method 1: Individual Protected Routes (Current Implementation)
 * - Each route is wrapped in ProtectedRoute component
 * - Easy to understand and implement
 * - Good for simple routing needs
 *
 * Method 2: Role-Based Protected Routes
 * - Check user roles/permissions for specific routes
 * - More secure for enterprise applications
 *
 * Method 3: Nested Routes with Outlet
 * - Use React Router's Outlet for complex nesting
 * - Better for large applications with many sub-routes
 */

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

      {/* 
        PROTECTED ROUTES - All routes below require authentication
        Each route is wrapped with ProtectedRoute component
      */}

      {/* Dashboard Route */}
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

      {/* Production Module Routes */}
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

      {/* Production Sub-routes */}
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
        path="/production/quality"
        element={
          <ProtectedRoute>
            <Layout>
              <QualityControl />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Inventory Module Routes */}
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

      {/* You can add inventory sub-routes like: */}
      {/* 
      <Route
        path="/inventory/stock"
        element={
          <ProtectedRoute>
            <Layout>
              <StockManagement />
            </Layout>
          </ProtectedRoute>
        }
      />
      */}

      {/* Reports Module Routes */}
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

      {/* Settings Module Routes */}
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

      {/* 
        ROLE-BASED ROUTES EXAMPLE:
        You can create role-specific protected routes like this:
        
        <Route
          path="/admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <Layout>
                <AdminPanel />
              </Layout>
            </ProtectedRoute>
          }
        />
      */}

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

/*
 * USAGE EXAMPLES:
 *
 * 1. Add a new protected route:
 *    <Route path="/new-module" element={<ProtectedRoute><Layout><NewModule /></Layout></ProtectedRoute>} />
 *
 * 2. Add a nested route:
 *    <Route path="/module/sub-page" element={<ProtectedRoute><Layout><SubPage /></Layout></ProtectedRoute>} />
 *
 * 3. Navigate programmatically:
 *    const navigate = useNavigate();
 *    navigate('/production/work-orders');
 *
 * 4. Use Link component:
 *    <Link to="/production/quality">Quality Control</Link>
 *
 * 5. Check current route:
 *    const location = useLocation();
 *    const isActive = location.pathname === '/production';
 */
