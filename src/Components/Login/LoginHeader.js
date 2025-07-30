import React from "react";
import companyLogo from "../../Assets/logo.png";

const LoginHeader = () => {
  return (
    <div className="login-header">
      <div className="logo-container">
        <img src={companyLogo} alt="Company Logo" className="company-logo" />
      </div>
      <h1 className="system-title">Shop Floor Control System</h1>
      <p className="system-subtitle">Secure access to your dashboard</p>
    </div>
  );
};

export default LoginHeader;
