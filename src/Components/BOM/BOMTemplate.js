
import logo from "../../Assets/logo.png";

const BOMTemplate = ({
  selectedBOM,
  parts = [],
  formatDate,
  calculateTotalParts,
  calculateTotalCost,
  preparedBy,
  checkedBy,
  approvedBy,
  comments
}) => {
  // Default format function if not provided
  const defaultFormatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatFn = formatDate || defaultFormatDate;

  return (
    <div
    id = "abcd"
      style={{
        fontFamily: "Arial, sans-serif",
        padding: "20px",
        backgroundColor: "#ffffff",
        color: "#000000",
        fontSize: "12px",
        lineHeight: "1.4",
      }}
    >
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: "2px solid #162c53ff",
          paddingBottom: "15px",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <img
            src={logo}
            alt="Company Logo"
            style={{ height: "100px", marginRight: "15px" }}
          />
          <div>
            <div
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                color: "#162c53ff",
                marginBottom: "5px",
              }}
            >
              Velankani Information Systems
            </div>
            <div style={{ fontSize: "14px", fontWeight: "600" }}>
              Private Limited - Projects
            </div>
            <div style={{ fontSize: "11px", marginTop: "5px" }}>
              #43, Electronics City, Phase 1, Hosur Main Road,
              <br />
              Bengaluru, Karnataka 560100, India
              <br />
              GSTIN: 29AABCV0552G1ZF
            </div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <h1
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0",
              marginBottom: "10px",
            }}
          >
            ASSEMBLY BILL OF MATERIALS
          </h1>
          <div style={{ fontSize: "11px", color: "#666" }}>
            Generated on: {new Date().toLocaleDateString("en-IN")}
          </div>
        </div>
      </div>

      {/* BOM Details Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "25px",
        }}
      >
        {/* BOM Information */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            backgroundColor: "#f8f9fa",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 10px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "5px",
            }}
          >
            BOM Details
          </h3>
          <div style={{ marginBottom: "8px" }}>
            <strong>BOM ID:</strong> {selectedBOM?.bomId || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Document No:</strong> {selectedBOM?.docNo || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Revision No:</strong> {selectedBOM?.revNo || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Revision Date:</strong> {formatFn(selectedBOM?.revDate)}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Product Code:</strong> {selectedBOM?.productCode || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Model:</strong> {selectedBOM?.model || "N/A"}
          </div>
        </div>

        {/* Approval Information */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 10px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "5px",
            }}
          >
            Approval Details
          </h3>
          <div style={{ marginBottom: "8px" }}>
            <strong>Prepared By:</strong> {preparedBy || selectedBOM?.preparedBy || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Checked By:</strong> {checkedBy || selectedBOM?.checkedBy || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Approved By:</strong> {approvedBy || selectedBOM?.approvedBy || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Created Date:</strong> {formatFn(selectedBOM?.createdAt)}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Last Updated:</strong> {formatFn(selectedBOM?.updatedAt)}
          </div>
        </div>
      </div>

      {/* Parts List Table */}
      <div style={{ marginBottom: "25px" }}>
        <h3
          style={{
            fontSize: "16px",
            fontWeight: "bold",
            color: "#162c53ff",
            margin: "0 0 15px 0",
            borderBottom: "2px solid #162c53ff",
            paddingBottom: "8px",
          }}
        >
          Parts List ({parts.length} items)
        </h3>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            border: "1px solid #ddd",
          }}
        >
          <thead>
            <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "center",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                S.No
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Part Number
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Description
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "center",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Qty
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "center",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                UOM
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Type
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Product Code
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                CAT Code
              </th>
              <th
                style={{
                  border: "1px solid #ddd",
                  padding: "10px 8px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                Remarks
              </th>
            </tr>
          </thead>
          <tbody>
            {parts.length > 0 ? (
              parts.map((part, index) => (
                <tr
                  key={index}
                  style={{
                    backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                  }}
                >
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "center",
                      fontSize: "11px",
                    }}
                  >
                    {index + 1}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontSize: "11px",
                      fontWeight: "500",
                    }}
                  >
                    {part.drawingPartNo || part.partNumber || "-"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontSize: "11px",
                    }}
                  >
                    {part.description || "-"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "center",
                      fontSize: "11px",
                      fontWeight: "500",
                    }}
                  >
                    {part.qtyAsly || part.quantity || "0"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      textAlign: "center",
                      fontSize: "11px",
                    }}
                  >
                    {part.uom || part.units || "pcs"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontSize: "11px",
                    }}
                  >
                    {part.type || "-"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontSize: "11px",
                    }}
                  >
                    {part.productCode || "-"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontSize: "11px",
                    }}
                  >
                    {part.catCode || part.categoryCode || "-"}
                  </td>
                  <td
                    style={{
                      border: "1px solid #ddd",
                      padding: "8px",
                      fontSize: "11px",
                      color: "#666",
                    }}
                  >
                    {part.remarks || "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="9"
                  style={{
                    border: "1px solid #ddd",
                    padding: "20px",
                    textAlign: "center",
                    fontSize: "12px",
                    color: "#999",
                    fontStyle: "italic",
                  }}
                >
                  No parts added to this BOM
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "25px",
          marginBottom: "25px",
        }}
      >
        {/* Comments Section */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 10px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "5px",
            }}
          >
            Comments & Notes
          </h3>
          <div style={{ fontSize: "11px", lineHeight: "1.5", minHeight: "60px" }}>
            {comments || selectedBOM?.comments || "No comments provided."}
          </div>
        </div>

        {/* Summary Stats */}
        <div
          style={{
            border: "2px solid #162c53ff",
            borderRadius: "8px",
            padding: "15px",
            backgroundColor: "#f8f9fa",
          }}
        >
          <h3
            style={{
              fontSize: "14px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 12px 0",
              textAlign: "center",
              borderBottom: "1px solid #162c53ff",
              paddingBottom: "5px",
            }}
          >
            BOM Summary
          </h3>

          <div style={{ marginBottom: "10px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 0",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <span style={{ fontSize: "11px", fontWeight: "500" }}>
                Total Parts:
              </span>
              <span style={{ fontSize: "11px", fontWeight: "600" }}>
                {calculateTotalParts ? calculateTotalParts() : parts.length}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 0",
                borderBottom: "1px solid #e0e0e0",
              }}
            >
              <span style={{ fontSize: "11px", fontWeight: "500" }}>
                Total Quantity:
              </span>
              <span style={{ fontSize: "11px", fontWeight: "600" }}>
                {parts.reduce((sum, part) => sum + (parseFloat(part.qtyAsly || part.quantity) || 0), 0)}
              </span>
            </div>

            {calculateTotalCost && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px 0",
                  borderTop: "2px solid #162c53ff",
                  marginTop: "8px",
                }}
              >
                <span style={{ fontSize: "12px", fontWeight: "bold" }}>
                  Estimated Cost:
                </span>
                <span style={{ fontSize: "12px", fontWeight: "bold" }}>
                  ₹ {calculateTotalCost()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Terms and Conditions */}
      <div
        style={{
          border: "1px solid #e0e0e0",
          borderRadius: "6px",
          padding: "15px",
          marginBottom: "20px",
        }}
      >
        <h3
          style={{
            fontSize: "14px",
            fontWeight: "bold",
            color: "#162c53ff",
            margin: "0 0 10px 0",
            borderBottom: "1px solid #ddd",
            paddingBottom: "5px",
          }}
        >
          BOM Terms & Conditions
        </h3>
        <div style={{ fontSize: "10px", lineHeight: "1.6", color: "#444" }}>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>1.</strong> This Bill of Materials is for reference only and subject to change without notice.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>2.</strong> All dimensions and specifications are approximate.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>3.</strong> Alternative components may be used if specified parts are unavailable.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>4.</strong> Quantities shown are estimated for production purposes.
          </p>
          <p style={{ margin: "0 0 5px 0" }}>
            <strong>5.</strong> This BOM must be verified before production begins.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          borderTop: "2px solid #162c53ff",
          paddingTop: "15px",
          textAlign: "center",
          fontSize: "10px",
          color: "#666",
        }}
      >
        <div style={{ marginBottom: "5px" }}>
          <strong>Assembly Bill of Materials - Confidential Document</strong>
        </div>
        <div>
          This is a computer generated BOM and does not require a signature.
        </div>
        <div style={{ marginTop: "10px", fontSize: "9px" }}>
          For any queries regarding this BOM, please contact the engineering department.
        </div>
      </div>
    </div>
  );
};

export default BOMTemplate;