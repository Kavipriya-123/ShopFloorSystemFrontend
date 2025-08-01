import React from "react";

const SubmitButton = ({ isLoading, children, onClick, ...props }) => {
  return (
    <button
      type="submit"
      className={`submit-button ${isLoading ? "loading" : ""}`}
      disabled={isLoading}
      onClick={onClick}
      {...props}
    >
      {isLoading ? <div className="spinner"></div> : children}
    </button>
  );
};

export default SubmitButton;
