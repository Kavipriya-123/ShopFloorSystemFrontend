import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaUser, FaLock } from "react-icons/fa";
import { useAuth } from "../../Auth/AuthforJWT";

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
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      login("dummy-token");
      navigate("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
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

            <SubmitButton isLoading={isLoading}>Sign In</SubmitButton>
          </form>

          <LoginFooter />
        </div>
      </div>
    </div>
  );
};

export default Login;
