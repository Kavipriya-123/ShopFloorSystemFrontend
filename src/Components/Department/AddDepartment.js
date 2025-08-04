import React from "react";
import { FaPlus } from "react-icons/fa";

const AddDepartment = () => {
  return (
    <button
      type="button"
      className="btn btn-primary"
      style={{
        position: "absolute",
        right: "32px",
        top: "37px",
        zIndex: 10,
      }}
    >
      <FaPlus className="me-2" />
      Add
    </button>
  );
};

export default AddDepartment;
