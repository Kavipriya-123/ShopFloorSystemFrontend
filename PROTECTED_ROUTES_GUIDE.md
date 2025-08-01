# Multiple Protected Routes Implementation Guide

## Overview

This guide explains how to implement multiple protected routes in your React application that can only be accessed after successful authentication.

## Current Implementation

### 1. Basic Structure

Your application currently uses the following structure:

- **PublicRoute**: For routes accessible without authentication (like login)
- **ProtectedRoute**: For routes requiring authentication
- **Layout**: Wrapper component with navbar and sidebar

### 2. Current Protected Routes

```javascript
// Dashboard (main landing page)
/dashboard

// Production Module
/production
/production/work-orders
/production/quality

// Inventory Module
/inventory

// Reports Module
/reports

// Settings Module
/settings
```

## How to Add New Protected Routes

### Method 1: Simple Protected Route

To add a new protected route, follow this pattern in `App.js`:

```javascript
// 1. Import your component
import NewModule from "./Pages/NewModule/NewModule";

// 2. Add the route in the Routes section
<Route
  path="/new-module"
  element={
    <ProtectedRoute>
      <Layout>
        <NewModule />
      </Layout>
    </ProtectedRoute>
  }
/>;
```

### Method 2: Nested/Sub Routes

For routes with sub-pages (like production module):

```javascript
// Main module route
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

// Sub-routes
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

<Route
  path="/inventory/materials"
  element={
    <ProtectedRoute>
      <Layout>
        <RawMaterials />
      </Layout>
    </ProtectedRoute>
  }
/>
```

### Method 3: Role-Based Protected Routes

For routes that require specific user roles:

```javascript
// Using the enhanced ProtectedRoute component
<Route
  path="/admin"
  element={
    <ProtectedRoute requiredRole="Admin">
      <Layout>
        <AdminPanel />
      </Layout>
    </ProtectedRoute>
  }
/>

<Route
  path="/manager"
  element={
    <ProtectedRoute requiredRole="Manager">
      <Layout>
        <ManagerDashboard />
      </Layout>
    </ProtectedRoute>
  }
/>
```

## Step-by-Step Guide to Add a New Module

### Step 1: Create the Component

Create a new file for your module:

```javascript
// src/Pages/Quality/Quality.js
import React from "react";

const Quality = () => {
  return (
    <div className="row">
      <div className="col-12">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <i className="fas fa-star mr-2"></i>
              Quality Management
            </h3>
          </div>
          <div className="card-body">
            <h4>Quality Management System</h4>
            <p>Monitor and manage quality processes.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Quality;
```

### Step 2: Import in App.js

Add the import statement at the top of `App.js`:

```javascript
import Quality from "./Pages/Quality/Quality";
```

### Step 3: Add the Route

Add the route in the Routes section:

```javascript
<Route
  path="/quality"
  element={
    <ProtectedRoute>
      <Layout>
        <Quality />
      </Layout>
    </ProtectedRoute>
  }
/>
```

### Step 4: Update Sidebar Navigation

Add the navigation link in `Sidebar.js`:

```javascript
<li className="nav-item">
  <Link
    to="/quality"
    className={`nav-link ${isActiveRoute("/quality") ? "active" : ""}`}
  >
    <i className="nav-icon fas fa-star"></i>
    <p>Quality</p>
  </Link>
</li>
```

## Navigation Between Routes

### Using Link Component

```javascript
import { Link } from "react-router-dom";

<Link to="/production/work-orders" className="btn btn-primary">
  View Work Orders
</Link>;
```

### Programmatic Navigation

```javascript
import { useNavigate } from "react-router-dom";

const Component = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/dashboard");
  };

  return <button onClick={handleClick}>Go to Dashboard</button>;
};
```

## Authentication Flow

### How Protection Works

1. User tries to access a protected route
2. `ProtectedRoute` component checks `isAuthenticated` from auth context
3. If authenticated: renders the requested component
4. If not authenticated: redirects to `/login`

### After Login

1. User successfully logs in
2. Auth context updates `isAuthenticated` to `true`
3. User is redirected to `/dashboard`
4. All protected routes become accessible

## Route Security Features

### Current Security

- ✅ Authentication required for all protected routes
- ✅ Automatic redirect to login if not authenticated
- ✅ Persistent authentication across page reloads
- ✅ Automatic logout and redirect when token expires

### Enhanced Security (Optional)

You can implement additional security features:

```javascript
// Role-based access
<ProtectedRoute requiredRole="Admin">
  <AdminPanel />
</ProtectedRoute>

// Permission-based access
<ProtectedRoute requiredPermission="view_reports">
  <Reports />
</ProtectedRoute>

// Department-based access
<ProtectedRoute requiredDepartment="Production">
  <ProductionTools />
</ProtectedRoute>
```

## Common Patterns

### Module with Sub-pages

```javascript
// Main module page with links to sub-pages
const Production = () => (
  <div>
    <h1>Production Overview</h1>
    <Link to="/production/work-orders">Work Orders</Link>
    <Link to="/production/quality">Quality Control</Link>
  </div>
);

// Sub-pages with specific functionality
const WorkOrders = () => <div>Work Orders Management</div>;
const QualityControl = () => <div>Quality Control Dashboard</div>;
```

### Breadcrumb Navigation

```javascript
const Component = () => {
  const location = useLocation();

  return (
    <div>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/dashboard">Dashboard</Link>
          </li>
          <li className="breadcrumb-item active">
            {location.pathname.split("/").pop()}
          </li>
        </ol>
      </nav>
      {/* Your component content */}
    </div>
  );
};
```

## Troubleshooting

### Common Issues

1. **Route not accessible**: Check if route is wrapped in `ProtectedRoute`
2. **Navigation not working**: Ensure correct path and Link/navigate usage
3. **Authentication issues**: Verify auth context and token management
4. **Sidebar not updating**: Check `isActiveRoute` function and route paths

### Testing Routes

```javascript
// Test if user can access protected route when logged out
// Should redirect to /login

// Test if user can access protected route when logged in
// Should show the requested page

// Test navigation between protected routes
// Should work seamlessly without re-authentication
```

## Examples in Your Current Code

Your application already demonstrates these concepts:

1. **Login Flow**: `/login` → successful authentication → `/dashboard`
2. **Protected Navigation**: All routes require authentication
3. **Nested Routes**: `/production` has sub-routes for work orders and quality
4. **Sidebar Integration**: Navigation links with active state management

This structure provides a solid foundation for adding any number of protected routes to your SFCS application.
