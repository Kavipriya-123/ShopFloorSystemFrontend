import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../../Assets/logo.png";

const Sidebar = () => {
  const location = useLocation();

  // Check if current path matches the route
  const isActiveRoute = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="main-sidebar sidebar-dark-primary elevation-4">
      {/* Brand Logo */}
      <Link to="/dashboard" className="brand-link">
        <img
          src={logo}
          alt="SFCS Logo"
          className="brand-image img-circle elevation-3"
          style={{ opacity: 1, width: "50px", height: "50px" }}
        />
        <span className="brand-text font-weight-bold">SFCS Jigani</span>
      </Link>

      {/* Sidebar */}
      <div className="sidebar">
        {/* Sidebar Menu */}
        <nav className="mt-2">
          <ul
            className="nav nav-pills nav-sidebar flex-column"
            data-widget="treeview"
            role="menu"
            data-accordion="false"
          >
            {/* Dashboard */}
            <li className="nav-item">
              <Link
                to="/dashboard"
                className={`nav-link ${
                  isActiveRoute("/dashboard") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-tachometer-alt"></i>
                <p>Dashboard</p>
              </Link>
            </li>

            {/* Production */}
            <li className="nav-item">
              <Link
                to="/production"
                className={`nav-link ${
                  isActiveRoute("/production") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-industry"></i>
                <p>Production</p>
              </Link>
            </li>

            {/* Inventory */}
            <li className="nav-item">
              <Link
                to="/inventory"
                className={`nav-link ${
                  isActiveRoute("/inventory") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-boxes"></i>
                <p>Inventory</p>
              </Link>
            </li>

            {/* Reports */}
            <li className="nav-item">
              <Link
                to="/reports"
                className={`nav-link ${
                  isActiveRoute("/reports") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-chart-bar"></i>
                <p>Reports</p>
              </Link>
            </li>

            {/* Settings */}
            <li className="nav-item">
              <Link
                to="/settings"
                className={`nav-link ${
                  isActiveRoute("/settings") ? "active" : ""
                }`}
              >
                <i className="nav-icon fas fa-cog"></i>
                <p>Settings</p>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
