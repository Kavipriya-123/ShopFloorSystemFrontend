import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaUser, FaLock } from "react-icons/fa";
import { useAuth } from "../../Auth/AuthforJWT";
import axios from "axios";

// Import Components
import {
  LoginBackground,
  LoginHeader,
  WelcomeSection,
  InputField,
  SubmitButton,
  LoginFooter,
} from "../../Components/Login";

// Import Styles
import "../../Styles/Login.css";

const Login = () => {
  const [formData, setFormData] = useState({ employeeId: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Make API call to backend
      const response = await axios.post(
        "http://localhost:8090/auth/login",
        {
          employeeId: parseInt(formData.employeeId), // Convert to number
          password: formData.password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      // If login successful
      if (response.data && response.data.success && response.data.data?.token) {
        // Store token and user data
        const { token, employee } = response.data.data;

        // Store token and user data using auth context
        login(token, employee);

        console.log("Login successful:", response.data.message);
        console.log("User:", employee.name, "| Role:", employee.role.Name);

        // Navigate to dashboard
        navigate("/dashboard");
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Login failed:", error);

      // Handle different error types
      if (error.response) {
        // Server responded with error status
        const errorMessage =
          error.response.data?.message ||
          error.response.data?.error ||
          error.response.data?.data?.message ||
          "Invalid credentials. Please check your Employee ID and password.";
        setError(errorMessage);
      } else if (error.request) {
        // Network error
        setError(
          "Unable to connect to server. Please check your connection and ensure the backend is running on localhost:8090."
        );
      } else {
        // Other error
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <LoginBackground />

      <div className="login-content">
        <div className="login-card">
          <LoginHeader />
          <WelcomeSection />

          {/* Error Display */}
          {error && (
            <div className="alert alert-danger text-center mb-3" role="alert">
              <i className="fas fa-exclamation-triangle me-2"></i>
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-form">
            <InputField
              label="Employee ID"
              type="text"
              name="employeeId"
              placeholder="Enter your employee ID"
              value={formData.employeeId}
              onChange={handleChange}
              required
              icon={FaUser}
            />

            <InputField
              label="Password"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
              icon={FaLock}
              rightIcon={showPassword ? FaEyeSlash : FaEye}
              onRightIconClick={() => setShowPassword(!showPassword)}
            />

            <SubmitButton
              type="submit"
              isLoading={isLoading}
              disabled={isLoading}
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </SubmitButton>
          </form>

          <LoginFooter />
        </div>
      </div>
    </div>
  );
};

export default Login;
