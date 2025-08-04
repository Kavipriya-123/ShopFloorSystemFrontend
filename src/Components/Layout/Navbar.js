import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { useAuth } from "../../Auth/AuthforJWT";

const Navbar = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const [greeting, setGreeting] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [currentTimeWithSeconds, setCurrentTimeWithSeconds] = useState("");

  // Use actual user data from auth context
  const userDetails = {
    fullname: user?.name || "User",
    role_name: user?.role?.Name || "Employee",
    profile: null, // or URL to profile image when available
  };

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const hour = now.getHours();

      // Set greeting
      if (hour >= 5 && hour < 12) setGreeting("Good Morning");
      else if (hour >= 12 && hour < 17) setGreeting("Good Afternoon");
      else if (hour >= 17 && hour < 22) setGreeting("Good Evening");
      else setGreeting("Good Night");

      // Time with seconds
      setCurrentTimeWithSeconds(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );

      // Date
      setCurrentDate(
        now.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        })
      );
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000); // Update every second
    return () => clearInterval(interval);
  }, []);

  const getGreetingEmoji = (greetingText) => {
    switch (greetingText) {
      case "Good Morning":
        return "☀️";
      case "Good Afternoon":
        return "🌤️";
      case "Good Evening":
        return "🌙";
      case "Good Night":
        return "🌌";
      default:
        return "👋";
    }
  };

  // Get the first letter of user's name for the avatar
  const getInitial = () => {
    if (userDetails?.fullname) {
      return userDetails.fullname.trim().charAt(0).toUpperCase();
    }
    return "U"; // Default to "U" for User if no name is available
  };

  // Generate a consistent background color based on the name
  const getAvatarColor = () => {
    if (!userDetails?.fullname) return "#6c757d"; // Default gray

    // Simple hash function to generate a color from the name
    const name = userDetails.fullname;
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    // List of pleasant, accessible background colors
    const colors = [
      "#4CAF50", // Green
      "#2196F3", // Blue
      "#9C27B0", // Purple
      "#FF9800", // Orange
      "#E91E63", // Pink
      "#00BCD4", // Cyan
      "#3F51B5", // Indigo
      "#795548", // Brown
      "#607D8B", // Blue Grey
      "#F44336", // Red
    ];

    // Use the hash to select a color
    const colorIndex = Math.abs(hash) % colors.length;
    return colors[colorIndex];
  };

  const handleLogout = () => {
    // Use the logout function from AuthContext
    logout();

    // Show success message
    toast.success("Logout successful!");

    // Navigate to login page
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".user-menu")) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <>
      {/* Inline style for overriding dropdown-item active state */}
      <style>
        {`
          .dropdown-menu .dropdown-item:active {
            background-color: #f8f9fa !important;
            color: #212529 !important;
            outline: none;
          }
        `}
      </style>

      <nav
        className="main-header navbar navbar-expand navbar-white navbar-light shadow-sm"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1030,
          height: "60px",
        }}
      >
        {/* Left navbar links */}
        {/* <ul className="navbar-nav">
          <li className="nav-item">
            <button
              className="nav-link text-secondary btn btn-link p-0 border-0"
              data-widget="pushmenu"
              role="button"
              style={{ backgroundColor: "transparent", boxShadow: "none" }}
            >
              <i className="fas fa-bars"></i>
            </button>
          </li>
          <li className="nav-item d-none d-sm-inline-block">
            <Link to="/dashboard" className="nav-link text-secondary">
              <i className="fas fa-home"></i>
            </Link>
          </li>
        </ul> */}

        {/* Center content - hide on small screens */}
        <div className="flex-grow-1 d-none d-md-flex justify-content-center align-items-center">
          <div className="d-flex align-items-center">
            {/* Greeting with emoji */}
            <div className="d-flex align-items-center">
              <span className="text-secondary" style={{ opacity: 0.8 }}>
                {greeting} {getGreetingEmoji(greeting)}
              </span>
              <div>
                <span className="text-secondary font-weight-bold">
                  {userDetails?.fullname?.split(" ")[0]}
                </span>
              </div>
              <div
                className="mx-3"
                style={{
                  width: "1px",
                  height: "24px",
                  background: "rgba(0,0,0,0.1)",
                }}
              ></div>
            </div>

            {/* Time with seconds */}
            <h5
              className="mb-0 text-secondary font-weight-bold"
              style={{ fontSize: "1.3rem" }}
            >
              {currentTimeWithSeconds}
            </h5>
            <div
              className="mx-3"
              style={{
                width: "1px",
                height: "24px",
                background: "rgba(0,0,0,0.1)",
              }}
            ></div>

            {/* Date */}
            <div className="text-secondary d-flex align-items-center">
              <span style={{ opacity: 0.8 }}>{currentDate}</span>
              <div
                className="mx-3"
                style={{
                  width: "1px",
                  height: "24px",
                  background: "rgba(0,0,0,0.1)",
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Right navbar links - always visible */}
        <ul className="navbar-nav ml-auto">
          <li
            className={`nav-item user-menu dropdown ${
              isDropdownOpen ? "show" : ""
            }`}
          >
            <button
              className="nav-link d-flex align-items-center px-2 btn btn-link border-0"
              onClick={(e) => {
                e.preventDefault();
                setIsDropdownOpen(!isDropdownOpen);
              }}
              style={{ backgroundColor: "transparent", boxShadow: "none" }}
            >
              <div className="d-flex align-items-center">
                <div className="position-relative">
                  {userDetails?.profile ? (
                    <img
                      src={userDetails.profile}
                      className="img-circle elevation-1"
                      alt={userDetails.fullname || "User"}
                      style={{
                        width: "38px",
                        height: "38px",
                        objectFit: "cover",
                        border: "2px solid #fff",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "38px",
                        height: "38px",
                        backgroundColor: getAvatarColor(),
                        color: "#ffffff",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                        fontSize: "16px",
                        border: "2px solid #fff",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                      }}
                    >
                      {getInitial()}
                    </div>
                  )}
                </div>
                <i
                  className="fas fa-chevron-down fa-xs ml-2 text-secondary"
                  style={{ opacity: 0.8 }}
                ></i>
              </div>
            </button>
            <div
              className={`dropdown-menu dropdown-menu-right shadow-sm ${
                isDropdownOpen ? "show" : ""
              }`}
              style={{
                width: "280px",
                border: "none",
                borderRadius: "0.5rem",
                marginTop: "0.5rem",
                padding: "0.5rem 0",
                right: 0,
                left: "auto",
              }}
            >
              <div className="d-flex align-items-center px-3 py-2 border-bottom">
                {userDetails?.profile ? (
                  <img
                    src={userDetails.profile}
                    className="img-circle"
                    alt={userDetails.fullname || "User"}
                    style={{
                      width: "45px",
                      height: "45px",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "45px",
                      height: "45px",
                      backgroundColor: getAvatarColor(),
                      color: "#ffffff",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "bold",
                      fontSize: "18px",
                    }}
                  >
                    {getInitial()}
                  </div>
                )}
                <div className="ml-2">
                  <h6 className="mb-0 font-weight-bold text-gray-dark">
                    {userDetails?.fullname}
                  </h6>
                  <small className="text-muted">
                    {userDetails?.role_name || "User"}
                  </small>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <div className="px-3 py-2">
                <small
                  className="text-muted text-uppercase"
                  style={{ fontSize: "0.75rem", letterSpacing: "0.5px" }}
                >
                  System
                </small>
              </div>

              {/* Change Password Option */}
              <button
                className="dropdown-item py-2 px-3 text-primary"
                data-bs-toggle="modal"
                data-bs-target="#passwordUpdateModal"
                onClick={() => setIsDropdownOpen(false)}
              >
                <i className="fas fa-key mr-2"></i>
                Change Password
              </button>

              <button
                onClick={handleLogout}
                className="dropdown-item py-2 px-3 text-danger"
              >
                <i className="fas fa-sign-out-alt mr-2"></i>
                Sign out
              </button>
            </div>
          </li>
        </ul>
      </nav>

      {/* Password Update Modal */}
      <div
        className="modal fade"
        id="passwordUpdateModal"
        tabIndex="-1"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Change Password</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              <form>
                <div className="mb-3">
                  <label htmlFor="currentPassword" className="form-label">
                    Current Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="currentPassword"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="newPassword" className="form-label">
                    New Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="newPassword"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    className="form-control"
                    id="confirmPassword"
                  />
                </div>
              </form>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-bs-dismiss="modal"
              >
                Cancel
              </button>
              <button type="button" className="btn btn-primary">
                Update Password
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
