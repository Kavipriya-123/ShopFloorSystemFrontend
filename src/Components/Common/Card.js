import React from "react";
import { Pen, Pencil } from "lucide-react";

const Card = ({ children, ...props }) => {
  return (
    <div
      id={props.id}
      className="card"
      style={{
        height: props.height,
        width: props.width,
        gridRow: props.gridRow,
        gridColumn: props.gridColumn,
        gridColumnStart: props.gridColumnStart,
        gridColumnEnd: props.gridColumnEnd,
        visibility: props.visibility,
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
      </div>
      <div className="card-body">{children}</div>
    </div>
  );
};

export default Card;
