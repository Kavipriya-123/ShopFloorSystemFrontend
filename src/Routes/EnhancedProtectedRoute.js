import { Navigate } from "react-router-dom";
import { useAuth } from "../Auth/AuthforJWT";

/*
 * Enhanced ProtectedRoute Component
 *
 * Features:
 * 1. Basic authentication check
 * 2. Optional role-based access control
 * 3. Optional permission-based access control
 * 4. Custom redirect paths
 */

const ProtectedRoute = ({
  children,
  requiredRole = null,
  requiredPermission = null,
  redirectTo = "/login",
  fallbackComponent = null,
}) => {
  const { isAuthenticated, user } = useAuth();

  // Check if user is authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Check role-based access (if required)
  if (requiredRole && user?.role?.Name !== requiredRole) {
    // You can customize this behavior:
    // - Redirect to unauthorized page
    // - Show error message
    // - Redirect to dashboard
    return fallbackComponent || <Navigate to="/dashboard" replace />;
  }

  // Check permission-based access (if required)
  if (requiredPermission && !user?.permissions?.includes(requiredPermission)) {
    return fallbackComponent || <Navigate to="/dashboard" replace />;
  }

  // If all checks pass, render the protected content
  return children;
};

export default ProtectedRoute;

/*
 * USAGE EXAMPLES:
 *
 * 1. Basic protection (authentication only):
 *    <ProtectedRoute>
 *      <Dashboard />
 *    </ProtectedRoute>
 *
 * 2. Role-based protection:
 *    <ProtectedRoute requiredRole="Admin">
 *      <AdminPanel />
 *    </ProtectedRoute>
 *
 * 3. Permission-based protection:
 *    <ProtectedRoute requiredPermission="view_reports">
 *      <Reports />
 *    </ProtectedRoute>
 *
 * 4. Custom redirect:
 *    <ProtectedRoute redirectTo="/unauthorized">
 *      <SensitiveData />
 *    </ProtectedRoute>
 *
 * 5. Custom fallback component:
 *    <ProtectedRoute
 *      requiredRole="Admin"
 *      fallbackComponent={<div>Access Denied</div>}
 *    >
 *      <AdminPanel />
 *    </ProtectedRoute>
 */
