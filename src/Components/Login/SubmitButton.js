import React from "react";

const SubmitButton = ({ isLoading, children, ...props }) => {
  return (
    <button
      type="submit"
      className={`submit-button ${isLoading ? "loading" : ""}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? <div className="spinner"></div> : children}
    </button>
  );
};

export default SubmitButton;
