import React from "react";
import logo from "../../Assets/logo.png";

const WorkOrderPDFTemplate = ({ workOrder, items = [] }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
    }).format(amount || 0);
  };

  const calculateItemTotal = (item) => {
    const quantity = parseFloat(item.Quantity || 0);
    const price = parseFloat(item.Price || 0);
    return quantity * price;
  };

  const getSubtotal = () => {
    if (!Array.isArray(items) || items.length === 0) {
      return 0;
    }
    return items.reduce((total, item) => {
      const qty = parseFloat(item.Quantity) || 0;
      const price = parseFloat(item.Price) || 0;
      return total + qty * price;
    }, 0);
  };

  const getTaxAmount = () => {
    if (!Array.isArray(items) || items.length === 0) {
      return 0;
    }
    return items.reduce((total, item) => {
      const qty = parseFloat(item.Quantity) || 0;
      const price = parseFloat(item.Price) || 0;
      const taxStr = (item.Tax || "0").toString().replace("%", "");
      const taxPercent = parseFloat(taxStr) || 0;
      const itemTotal = qty * price;
      return total + (itemTotal * taxPercent) / 100;
    }, 0);
  };

  const getGrandTotal = () => {
    return getSubtotal() + getTaxAmount();
  };

  const getPriorityText = (priority) => {
    switch(priority) {
      case 1: return "High (P1)";
      case 2: return "Medium (P2)";
      case 3: return "Low (P3)";
      default: return "Not Set";
    }
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 1: return "#f5222d";
      case 2: return "#fa8c16";
      case 3: return "#52c41a";
      default: return "#666";
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "Completed": return "#52c41a";
      case "Inactive": return "#fa8c16";
      case "Active": return "#1890ff";
      default: return "#666";
    }
  };

  return (
    <div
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
            WORK ORDER
          </h1>
          <div style={{ fontSize: "11px", color: "#666" }}>
            Generated on: {new Date().toLocaleDateString("en-IN")}
          </div>
        </div>
      </div>

      {/* Work Order Details Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "20px",
          marginBottom: "25px",
        }}
      >
        {/* Work Order Details */}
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
            Work Order Details
          </h3>
          <div style={{ marginBottom: "8px" }}>
            <strong>WO ID:</strong> {workOrder?.WorkOrderId || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Date:</strong> {formatDate(workOrder?.CreatedAt)}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Quotation Reference:</strong>{" "}
            {workOrder?.QuotationId || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Status:</strong>{" "}
            <span style={{ 
              color: getStatusColor(workOrder?.Status),
              fontWeight: "600"
            }}>
              {workOrder?.Status || "N/A"}
            </span>
          </div>
        </div>

        {/* Customer Details */}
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
            Customer Details
          </h3>
          {workOrder?.Customer ? (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                {workOrder.Customer.CustomerName}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Customer ID:</strong> {workOrder.CustomerId}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Location:</strong>{" "}
                {workOrder.Customer.CustomerLocation || "Not provided"}
              </div>
            </div>
          ) : (
            <div style={{ color: "#999", fontStyle: "italic" }}>
              No customer information available
            </div>
          )}
        </div>

        {/* Supplier Details */}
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
            Supplier Details
          </h3>
          {workOrder?.Supplier ? (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                {workOrder.Supplier.SupplierName}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Supplier ID:</strong> {workOrder.SupplierId}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Location:</strong>{" "}
                {workOrder.Supplier.SupplierLocation || "Not provided"}
              </div>
            </div>
          ) : (
            <div style={{ color: "#999", fontStyle: "italic" }}>
              No supplier information available
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      {Array.isArray(items) && items.length > 0 && (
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
            Items Details
          </h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              border: "1px solid #ddd",
              fontSize: "11px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
                <th style={thStyle}>S.No</th>
                <th style={thStyle}>Item Name</th>
                <th style={thStyle}>Description</th>
                <th style={thStyle}>Code</th>
                <th style={thStyle}>Qty</th>
                <th style={thStyle}>Units</th>
                <th style={thStyle}>Price (₹)</th>
                <th style={thStyle}>Tax</th>
                <th style={thStyle}>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const qty = parseFloat(item.Quantity) || 0;
                const price = parseFloat(item.Price) || 0;
                const total = (qty * price).toFixed(2);

                return (
                  <tr
                    key={index}
                    style={{
                      backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                    }}
                  >
                    <td style={tdCenter}>{index + 1}</td>
                    <td style={tdBold}>{item.ItemName || ""}</td>
                    <td style={tdDesc}>{item.Description || "-"}</td>
                    <td style={tdCenter}>{item.Code || "-"}</td>
                    <td style={tdCenter}>{qty}</td>
                    <td style={tdCenter}>{item.Units || "pcs"}</td>
                    <td style={tdRight}>{price.toFixed(2)}</td>
                    <td style={tdCenter}>{item.Tax || "0%"}</td>
                    <td style={tdRightHighlight}>{total}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {(!Array.isArray(items) || items.length === 0) && (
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
            Items Details
          </h3>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              padding: "20px",
              textAlign: "center",
              color: "#666",
              fontStyle: "italic",
            }}
          >
            No items found for this work order.
          </div>
        </div>
      )}

      {/* Financial Summary */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "25px",
        }}
      >
        <div
          style={{
            border: "2px solid #162c53ff",
            borderRadius: "8px",
            padding: "20px",
            backgroundColor: "#f8f9fa",
            minWidth: "300px",
          }}
        >
          <h3
            style={{
              fontSize: "16px",
              fontWeight: "bold",
              color: "#162c53ff",
              margin: "0 0 15px 0",
              textAlign: "center",
              borderBottom: "1px solid #162c53ff",
              paddingBottom: "8px",
            }}
          >
            Work Order Summary
          </h3>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
              padding: "4px 0",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: "500" }}>
              Subtotal:
            </span>
            <span style={{ fontSize: "12px", fontWeight: "600" }}>
              {formatCurrency(getSubtotal())}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "8px",
              padding: "4px 0",
              borderBottom: "1px solid #e0e0e0",
            }}
          >
            <span style={{ fontSize: "12px", fontWeight: "500" }}>
              Tax Amount:
            </span>
            <span style={{ fontSize: "12px", fontWeight: "600" }}>
              {formatCurrency(getTaxAmount())}
            </span>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "12px 0",
              borderTop: "2px solid #162c53ff",
              marginTop: "8px",
            }}
          >
            <span
              style={{
                fontSize: "16px",
                fontWeight: "bold",
                color: "#162c53ff",
              }}
            >
              Grand Total:
            </span>
            <span
              style={{
                fontSize: "18px",
                fontWeight: "bold",
                color: "#162c53ff",
              }}
            >
              {formatCurrency(getGrandTotal())}
            </span>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      {(workOrder?.Comments || workOrder?.EmailRecipients) && (
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            marginBottom: "25px",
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
            Additional Information
          </h3>
          {workOrder?.Comments && (
            <div style={{ marginBottom: "10px" }}>
              <strong>Comments:</strong>
              <div style={{ marginTop: "5px", fontSize: "11px" }}>
                {workOrder.Comments}
              </div>
            </div>
          )}
          {workOrder?.EmailRecipients && (
            <div style={{ marginBottom: "10px" }}>
              <strong>Email Recipients:</strong>
              <div style={{ marginTop: "5px", fontSize: "11px" }}>
                {workOrder.EmailRecipients}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Terms and Conditions */}
      {workOrder?.TermsAndConditions && (
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            marginBottom: "25px",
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
            Terms and Conditions
          </h3>
          <div style={{ fontSize: "11px", lineHeight: "1.6" }}>
            {workOrder.TermsAndConditions}
          </div>
        </div>
      )}

      {/* Personnel Details */}
      {(workOrder?.DealOwner || workOrder?.CreatedBy) && (
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "6px",
            padding: "15px",
            backgroundColor: "#f8f9fa",
            marginBottom: "25px",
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
            Personnel
          </h3>
          {workOrder?.DealOwner && (
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              Deal Owner: <span style={{ color: "#162c53ff" }}>{workOrder.DealOwner}</span>
            </div>
          )}
          {workOrder?.CreatedBy && (
            <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
              Created By: <span style={{ color: "#162c53ff" }}>{workOrder.CreatedBy}</span>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          borderTop: "2px solid #162c53ff",
          paddingTop: "15px",
          marginTop: "30px",
          textAlign: "center",
          fontSize: "10px",
          color: "#666",
        }}
      >
        <div style={{ marginBottom: "5px" }}>
          This is a computer-generated document. No signature is required.
        </div>
        <div>
          For any queries, please contact us at info@velankani.com | +91 80 4242
          5555
        </div>
      </div>
    </div>
  );
};

// Table styles
const thStyle = {
  border: "1px solid #ddd",
  padding: "10px 8px",
  textAlign: "left",
  fontSize: "11px",
  fontWeight: "bold",
};

const tdCenter = {
  border: "1px solid #ddd",
  padding: "8px",
  textAlign: "center",
  fontSize: "11px",
};

const tdBold = {
  border: "1px solid #ddd",
  padding: "8px",
  fontSize: "11px",
  fontWeight: "500",
};

const tdDesc = {
  border: "1px solid #ddd",
  padding: "8px",
  fontSize: "10px",
  color: "#666",
};

const tdRight = {
  border: "1px solid #ddd",
  padding: "8px",
  textAlign: "right",
  fontSize: "11px",
  fontWeight: "500",
};

const tdRightHighlight = {
  border: "1px solid #ddd",
  padding: "8px",
  textAlign: "right",
  fontSize: "11px",
  fontWeight: "600",
  color: "#162c53ff",
};

export default WorkOrderPDFTemplate;