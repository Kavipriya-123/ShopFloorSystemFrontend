const TabButton = ({ ...props }) => {
  return (
    <button
      type="button"
      style={{
        backgroundColor: "#0c637f",
        color: "white",
        border: "none",
        borderRadius: "20px",
        padding: "8px 20px",
        fontSize: "14px",
        fontWeight: "500",
        cursor: "pointer",
        transition: "all 0.3s ease",
        minWidth: "120px",
        height: "40px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
      onMouseEnter={(e) => {
        e.target.style.backgroundColor = "#094d5f";
        e.target.style.transform = "scale(1.02)";
      }}
      onMouseLeave={(e) => {
        e.target.style.backgroundColor = "#0c637f";
        e.target.style.transform = "scale(1)";
      }}
      onClick={props.onClick}
    >
      {props.title}
    </button>
  );
};
export default TabButton;
