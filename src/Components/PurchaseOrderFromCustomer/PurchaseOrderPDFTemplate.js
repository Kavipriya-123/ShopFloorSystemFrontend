import logo from "../../Assets/logo.png";

const PurchaseOrderPDFTemplate = ({ purchaseOrder, items = [] }) => {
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
            PURCHASE ORDER
          </h1>
          <div style={{ fontSize: "11px", color: "#666" }}>
            Generated on: {new Date().toLocaleDateString("en-IN")}
          </div>
        </div>
      </div>

      {/* Purchase Order Details Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "20px",
          marginBottom: "25px",
        }}
      >
        {/* Purchase Order Details */}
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
            Purchase Order Details
          </h3>
          <div style={{ marginBottom: "8px" }}>
            <strong>PO ID:</strong> {purchaseOrder?.PoId || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Date:</strong> {formatDate(purchaseOrder?.CreatedAt)}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Quotation Reference:</strong>{" "}
            {purchaseOrder?.QuotationRef || "N/A"}
          </div>
          <div style={{ marginBottom: "8px" }}>
            <strong>Deal Status:</strong> {purchaseOrder?.DealStatus || "N/A"}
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
          {purchaseOrder?.Customer ? (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                {purchaseOrder.Customer.CustomerName}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Email:</strong>{" "}
                {purchaseOrder.Customer.Email || "Not provided"}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Phone:</strong> {purchaseOrder.Customer.ContactNumber}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Location:</strong>{" "}
                {purchaseOrder.Customer.CustomerLocation}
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
          {purchaseOrder?.Supplier ? (
            <div>
              <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
                {purchaseOrder.Supplier.SupplierName}
              </div>
              {purchaseOrder.Supplier.SupplierCompanyName && (
                <div style={{ marginBottom: "3px" }}>
                  <strong>Company:</strong>{" "}
                  {purchaseOrder.Supplier.SupplierCompanyName}
                </div>
              )}
              <div style={{ marginBottom: "3px" }}>
                <strong>Email:</strong>{" "}
                {purchaseOrder.Supplier.Email || "Not provided"}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Phone:</strong> {purchaseOrder.Supplier.ContactNumber}
              </div>
              <div style={{ marginBottom: "3px" }}>
                <strong>Location:</strong>{" "}
                {purchaseOrder.Supplier.SupplierLocation}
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
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "left",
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
                  Item Name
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
                  Code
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
                  Units
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "right",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Price (₹)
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
                  Tax
                </th>
                <th
                  style={{
                    border: "1px solid #ddd",
                    padding: "10px 8px",
                    textAlign: "right",
                    fontSize: "11px",
                    fontWeight: "bold",
                  }}
                >
                  Total (₹)
                </th>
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
                      {item.ItemName || ""}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        fontSize: "10px",
                        color: "#666",
                      }}
                    >
                      {item.Description || "-"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.Code || "-"}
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
                      {qty}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.Units || "pcs"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "right",
                        fontSize: "11px",
                        fontWeight: "500",
                      }}
                    >
                      {price.toFixed(2)}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "center",
                        fontSize: "11px",
                      }}
                    >
                      {item.Tax || "0%"}
                    </td>
                    <td
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        textAlign: "right",
                        fontSize: "11px",
                        fontWeight: "600",
                        color: "#162c53ff",
                      }}
                    >
                      {total}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* No Items Message */}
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
            No items found for this purchase order.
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
            Purchase Summary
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
      {(purchaseOrder?.OrderConfirmation || purchaseOrder?.Comments) && (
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
          {purchaseOrder?.OrderConfirmation && (
            <div style={{ marginBottom: "10px" }}>
              <strong>Order Confirmation:</strong>
              <div style={{ marginTop: "5px", fontSize: "11px" }}>
                {purchaseOrder.OrderConfirmation}
              </div>
            </div>
          )}
          {purchaseOrder?.Comments && (
            <div style={{ marginBottom: "10px" }}>
              <strong>Comments:</strong>
              <div style={{ marginTop: "5px", fontSize: "11px" }}>
                {purchaseOrder.Comments}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Terms and Conditions */}
      {purchaseOrder?.TermsAndConditions && (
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
            {purchaseOrder.TermsAndConditions}
          </div>
        </div>
      )}

      {/* Deal Owner Information */}
      {purchaseOrder?.DealOwnerEmployee && (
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
            Deal Owner
          </h3>
          <div style={{ fontWeight: "bold", marginBottom: "5px" }}>
            {purchaseOrder.DealOwnerEmployee.EmployeeName}
          </div>
          <div style={{ fontSize: "11px", color: "#666" }}>
            Employee ID: {purchaseOrder.DealOwner}
          </div>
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

export default PurchaseOrderPDFTemplate;
