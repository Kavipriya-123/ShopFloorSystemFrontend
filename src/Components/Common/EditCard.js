import React from "react";
import { Pen, Pencil } from "lucide-react";

const EditCard = ({ children, ...props }) => {
  return (
    <div
      className="card"
      style={{
        height: props.height,
        width: props.width,
        gridRow: props.gridRow,
        gridColumn: props.gridColumn,
        gridColumnStart: props.gridColumnStart,
        gridColumnEnd: props.gridColumnEnd,
      }}
    >
      <div
        className="card-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "rgba(236, 243, 255, 1)",
          fontWeight: "bold",
        }}
      >
        {props.header}
        <button
          style={{
            marginLeft: "auto",
            borderRadius: "50%",
            border: "none",
            backgroundColor: "transparent",
            padding: "8px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={props.onEditClick}
        >
          <Pen size={15} />
        </button>
      </div>
      <div className="card-body">{children}</div>
    </div>
  );
};

export default EditCard;
