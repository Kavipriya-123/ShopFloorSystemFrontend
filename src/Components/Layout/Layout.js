import React, { useEffect } from "react";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { Toaster } from "react-hot-toast";

const Layout = ({ children }) => {
  useEffect(() => {
    // Pushmenu toggle functionality
    const pushmenuToggles = document.querySelectorAll(
      '[data-widget="pushmenu"]'
    );

    const handleToggle = (e) => {
      e.preventDefault();

      const body = document.body;

      // Toggle sidebar collapse
      if (body.classList.contains("sidebar-collapse")) {
        body.classList.remove("sidebar-collapse");
        localStorage.setItem("sidebar-state", "expanded");
      } else {
        body.classList.add("sidebar-collapse");
        localStorage.setItem("sidebar-state", "collapsed");
      }
    };

    pushmenuToggles.forEach((toggle) => {
      toggle.addEventListener("click", handleToggle);
    });

    // Restore sidebar state from localStorage
    const sidebarState = localStorage.getItem("sidebar-state");
    if (sidebarState === "collapsed") {
      document.body.classList.add("sidebar-collapse");
    }

    // Mobile sidebar handling
    if (window.innerWidth <= 991.98) {
      document.body.classList.add("sidebar-collapse");
    }

    // Handle window resize
    const handleResize = () => {
      if (window.innerWidth <= 991.98) {
        document.body.classList.add("sidebar-collapse");
      } else {
        const sidebarState = localStorage.getItem("sidebar-state");
        if (sidebarState !== "collapsed") {
          document.body.classList.remove("sidebar-collapse");
        }
      }
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      pushmenuToggles.forEach((toggle) => {
        toggle.removeEventListener("click", handleToggle);
      });
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="wrapper">
      {/* Navbar */}
      <Navbar />

      {/* Main Sidebar Container */}
      <div
        style={{
          display: "inline",
          position: "fixed",
          left: 0,
          top: "60px", // Position below navbar
          bottom: 0,
          width: "64px",
          zIndex: 1000,
          background: "#ffffffff",
        }}
      >
        <Sidebar />
      </div>

      {/* Content Wrapper */}
      <div
        className="content-wrapper"
        style={{
          marginLeft: "70px", // Make space for sidebar
          marginTop: "60px", // Account for navbar height
        }}
      >
        {/* Content Header (Page header) */}
        <div className="content-header">
          <div className="container-fluid">
            {/* You can add breadcrumbs here if needed */}
          </div>
        </div>

        {/* Main content */}
        <section className="content">
          <div className="container-fluid">{children}</div>
        </section>
      </div>

      {/* Footer */}
      {/* <footer className="main-footer">
        <strong>
          Copyright &copy; {new Date().getFullYear()}{" "}
          <a href="#">Your Company</a>.
        </strong>
        All rights reserved.
        <div className="float-right d-none d-sm-inline-block">
          <b>Version</b> 1.0.0
        </div>
      </footer> */}

      {/* Toast Notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            theme: {
              primary: "green",
              secondary: "black",
            },
          },
        }}
      />
    </div>
  );
};

export default Layout;
