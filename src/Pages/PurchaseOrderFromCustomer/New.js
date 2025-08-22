import EditCard from "../../Components/Common/EditCard";
import { ShoppingCart, Users, Truck, MapPin, Download } from "lucide-react";
import Table from "../../Components/Common/DynamicTable";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import Card from "../../Components/Common/Card";
import TabButton from "../../Components/Common/TabButton";
import { useAuth } from "../../Auth/AuthforJWT";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
const html2canvas = require("html2canvas");

// Customer List Component for the modal
const CustomerList = ({ customers, onSelectCustomer }) => {
  return (
    <div style={{ maxHeight: "300px", overflowY: "auto" }}>
      {customers.length > 0 ? (
        customers.map((customer) => (
          <div
            key={customer.CustomerId}
            style={{
              padding: "12px",
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              marginBottom: "8px",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onClick={() => onSelectCustomer(customer)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "white";
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
              {customer.CustomerName}
            </div>
            <div
              style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
            >
              {customer.Email && customer.Email !== ""
                ? customer.Email
                : "Email not provided"}
            </div>
            <div style={{ fontSize: "14px", color: "#666" }}>
              {customer.ContactNumber} • {customer.CustomerLocation}
            </div>
          </div>
        ))
      ) : (
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
          No customers found
        </div>
      )}
    </div>
  );
};

// Supplier List Component for the modal
const SupplierList = ({ suppliers, onSelectSupplier }) => {
  return (
    <div style={{ maxHeight: "300px", overflowY: "auto" }}>
      {suppliers.length > 0 ? (
        suppliers.map((supplier) => (
          <div
            key={supplier.SupplierId}
            style={{
              padding: "12px",
              border: "1px solid #e0e0e0",
              borderRadius: "6px",
              marginBottom: "8px",
              cursor: "pointer",
              transition: "background-color 0.2s",
            }}
            onClick={() => onSelectSupplier(supplier)}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#f5f5f5";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "white";
            }}
          >
            <div style={{ fontWeight: "bold", marginBottom: "4px" }}>
              {supplier.SupplierName}
            </div>
            <div
              style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
            >
              {supplier.SupplierCompanyName && (
                <span style={{ fontStyle: "italic" }}>
                  {supplier.SupplierCompanyName}
                </span>
              )}
            </div>
            <div
              style={{ fontSize: "14px", color: "#666", marginBottom: "2px" }}
            >
              {supplier.Email && supplier.Email !== ""
                ? supplier.Email
                : "Email not provided"}
            </div>
            <div style={{ fontSize: "14px", color: "#666" }}>
              {supplier.ContactNumber} • {supplier.SupplierLocation}
            </div>
          </div>
        ))
      ) : (
        <div style={{ textAlign: "center", padding: "20px", color: "#666" }}>
          No suppliers found
        </div>
      )}
    </div>
  );
};

const NewPurchaseOrder = () => {
  const api = "http://localhost:8090";
  const location = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Add CSS for loading spinner
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Toast helper function
  const showToast = (message, type = "success") => {
    toast[type](message, {
      position: "bottom-right",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [quotationItems, setQuotationItems] = useState([]);
  const [isCustomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [isSupplierModalVisible, setIsSupplierModalVisible] = useState(false);
  const [attachmentsIsVisible, setAttachmentVisiblity] = useState(true);
  const [commentsIsVisible, setCommentsVisibility] = useState(true);
  const [signatureIsVisible, setSignatureVisibility] = useState(true);
  const [termsIsVisible, setTermsVisibility] = useState(true);
  const [tableData, setTableData] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [isQuotationReadOnly, setIsQuotationReadOnly] = useState(false);
  const [purchaseOrderId, setPurchaseOrderId] = useState("");
  const [purchaseOrderDate, setPurchaseOrderDate] = useState("");

  // Additional form fields for purchase order
  const [comments, setComments] = useState("");
  const [emailRecipients, setEmailRecipients] = useState("");
  const [attachments, setAttachments] = useState("");
  const [signature, setSignature] = useState("");
  const [termsAndConditions, setTermsAndConditions] = useState("");

  // Function to calculate total before tax from table data
  const calculateTotalBeforeTax = () => {
    return tableData
      .reduce((total, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        return total + qty * price;
      }, 0)
      .toFixed(2);
  };

  // Function to calculate total CGST from table data
  const calculateTotalCGST = () => {
    return tableData
      .reduce((totalCGST, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        const taxPercentage = parseFloat(row.tax?.replace("%", "")) || 0;
        const rowTotal = qty * price;
        // Split tax equally between CGST and SGST for display purposes
        const rowCGST = (rowTotal * (taxPercentage / 2)) / 100;
        return totalCGST + rowCGST;
      }, 0)
      .toFixed(2);
  };

  // Function to calculate total SGST from table data
  const calculateTotalSGST = () => {
    return tableData
      .reduce((totalSGST, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        const taxPercentage = parseFloat(row.tax?.replace("%", "")) || 0;
        const rowTotal = qty * price;
        // Split tax equally between CGST and SGST for display purposes
        const rowSGST = (rowTotal * (taxPercentage / 2)) / 100;
        return totalSGST + rowSGST;
      }, 0)
      .toFixed(2);
  };

  // Function to calculate total tax (using single tax field)
  const calculateTotalTax = () => {
    return tableData
      .reduce((totalTax, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        const taxPercentage = parseFloat(row.tax?.replace("%", "")) || 0;
        const rowTotal = qty * price;
        const rowTax = (rowTotal * taxPercentage) / 100;
        return totalTax + rowTax;
      }, 0)
      .toFixed(2);
  };

  // Function to calculate total after tax
  const calculateTotalAfterTax = () => {
    const beforeTax = parseFloat(calculateTotalBeforeTax());
    const tax = parseFloat(calculateTotalTax());
    return (beforeTax + tax).toFixed(2);
  };

  // Function to fetch quotation details and items
  const fetchQuotationDetails = async (quotationId) => {
    setIsLoadingItems(true);
    try {
      // Fetch quotation items
      const itemsResponse = await axios.get(
        `${api}/items/quotation/${quotationId}`
      );
      const items = itemsResponse.data.data || itemsResponse.data || [];

      console.log("Raw items from API:", items); // Debug log to see actual structure

      // Transform items to table format
      const transformedItems = items.map((item) => {
        // Handle tax data - use the tax value exactly as stored in database
        let taxValue = "18%"; // default tax value with percentage

        if (item.TaxAmount !== undefined && item.TaxAmount !== null) {
          taxValue = item.TaxAmount; // Use as-is from database (already a string)
        } else if (item.Tax !== undefined && item.Tax !== null) {
          // Fallback to Tax field if TaxAmount doesn't exist
          taxValue = item.Tax; // Use as-is from database (already a string)
        }

        return {
          itemName: item.ItemName || "",
          itemDescription: item.ItemDescription || "",
          code: item.Code?.toString() || "",
          qty: item.Quantity?.toString() || "",
          units: item.Units || "pcs",
          price: item.Price?.toString() || "",
          tax: taxValue, // Use tax value exactly as stored in database
          ItemId: item.ItemId || null, // Store the original item ID
        };
      });

      console.log("Transformed items for table:", transformedItems); // Debug log

      setQuotationItems(items);
      setTableData(transformedItems);

      showToast(
        `Loaded ${items.length} items from quotation ${quotationId}`,
        "success"
      );
    } catch (error) {
      console.error("Error fetching quotation details:", error);

      // Handle specific database schema errors
      if (error.response?.data?.error?.code === "ER_BAD_FIELD_ERROR") {
        showToast(
          "Database schema issue detected. Items may not load correctly. Please contact support.",
          "warning"
        );
        console.warn(
          "Backend trying to access non-existent field in Items table"
        );
      } else {
        showToast("Failed to fetch quotation details", "error");
      }

      // Set empty table data on error
      setTableData([]);
      setQuotationItems([]);
    } finally {
      setIsLoadingItems(false);
    }
  };

  // Function to save purchase order to database
  const savePurchaseOrderToDatabase = async () => {
    try {
      setIsSaving(true);

      // Validation checks
      if (!selectedCustomer) {
        showToast(
          "Please select a customer before saving the purchase order.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!selectedSupplier) {
        showToast(
          "Please select a supplier before saving the purchase order.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!selectedQuotation) {
        showToast(
          "Please select a quotation before saving the purchase order.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!purchaseOrderId.trim()) {
        showToast("Please enter a purchase order ID.", "error");
        setIsSaving(false);
        return;
      }

      // Filter valid table data
      const validItems = tableData.filter(
        (row) => row.itemName && row.qty && row.price
      );

      if (validItems.length === 0) {
        showToast(
          "Please add at least one item with name, quantity, and price.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      // Calculate totals
      const grandTotal = parseFloat(calculateTotalAfterTax());
      const taxAmount = parseFloat(calculateTotalTax());

      // Prepare purchase order data according to database schema
      const purchaseOrderData = {
        PoId: purchaseOrderId.trim(),
        CustomerId: selectedCustomer.CustomerId,
        SupplierId: selectedSupplier.SupplierId,
        QuotationId: selectedQuotation.QuotationId || selectedQuotation.QId,
        Comments: comments || null,
        Attachments: attachments || null,
        EmailRecipient: emailRecipients || null,
        Signature: signature || null,
        TermsAndConditions:
          termsAndConditions || "Default terms and conditions",
        GrandTotal: Math.round(grandTotal * 100), // Convert to cents/paise
        TaxAmount: Math.round(taxAmount * 100), // Convert to cents/paise
        OrderConfirmation: "Pending",
        DealStatus: "Pending",
        DealOwner: user?.EmployeeId || 1,
        CreatedBy: user?.EmployeeId || 1,
      };

      console.log("Creating purchase order:", purchaseOrderData);

      // Step 1: Create the purchase order
      const purchaseOrderResponse = await axios.post(
        `${api}/purchaseordersfromcustomer/create`,
        purchaseOrderData
      );

      if (!purchaseOrderResponse.data || !purchaseOrderResponse.data.success) {
        throw new Error("Failed to create purchase order");
      }

      console.log(
        "Purchase order created successfully:",
        purchaseOrderResponse.data
      );

      // Step 2: Update all items from the selected quotation with the POId
      if (selectedQuotation && quotationItems.length > 0) {
        try {
          console.log(
            `Updating ${quotationItems.length} items with POId: ${purchaseOrderId}`
          );
          console.log(
            "Items to update:",
            quotationItems.map((item) => ({
              ItemId: item.ItemId,
              ItemName: item.ItemName,
            }))
          );

          // Update each item with the POId
          const updatePromises = quotationItems.map(async (item) => {
            console.log(
              `Updating item ${item.ItemId} with POId: ${purchaseOrderId}`
            );
            console.log("Item data:", item);
            console.log("API URL:", `${api}/items/${item.ItemId}`);
            console.log("Request body:", { POId: purchaseOrderId });

            try {
              const response = await axios.put(
                `${api}/items/${item.ItemId}`,
                {
                  POId: purchaseOrderId,
                  ItemName: item.ItemName, // Include existing fields to satisfy validation
                  ItemDescription: item.ItemDescription,
                  Code: item.Code,
                  Quantity: item.Quantity,
                  Units: item.Units,
                  Price: item.Price,
                  Tax: item.Tax,
                  PriceBeforeTax: item.PriceBeforeTax,
                  QuotationId: item.QuotationId,
                },
                {
                  headers: {
                    "Content-Type": "application/json",
                  },
                }
              );
              console.log(
                `Successfully updated item ${item.ItemId}:`,
                response.data
              );
              return response;
            } catch (error) {
              console.error(
                `Failed to update item ${item.ItemId}:`,
                error.response?.data || error.message
              );
              console.error("Full error object:", error);
              throw error;
            }
          });

          // Wait for all updates to complete
          const updateResults = await Promise.all(updatePromises);
          console.log(
            "All update results:",
            updateResults.map((result) => result.data)
          );

          console.log("All items updated successfully with POId");
          showToast(
            `Purchase order created and ${quotationItems.length} items linked successfully!`,
            "success"
          );
        } catch (itemUpdateError) {
          console.error("Error updating items with POId:", itemUpdateError);
          console.error("Full error details:", {
            message: itemUpdateError.message,
            response: itemUpdateError.response?.data,
            status: itemUpdateError.response?.status,
          });
          showToast(
            "Purchase order created but failed to link some items. Please check manually.",
            "warning"
          );
        }
      } else {
        showToast(
          `Purchase order created successfully! ID: ${purchaseOrderId}, Items: ${validItems.length}, Total: ₹${grandTotal}`,
          "success"
        );
      }

      // Navigate back to overview
      navigate("/purchase-from-customer/overview");
    } catch (error) {
      console.error("Error saving purchase order:", error);

      let errorMessage =
        "Error saving purchase order to database. Please try again.";

      if (error.response?.data?.message) {
        errorMessage = `Error: ${error.response.data.message}`;
      } else if (error.message) {
        errorMessage = `Error: ${error.message}`;
      }

      showToast(errorMessage, "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Fetch customers from API
  const fetchCustomers = async () => {
    try {
      const res = await axios.get(api + "/customers/all");
      setCustomers(res.data.data || []);
    } catch (e) {
      console.log("Error fetching customers:", e);
    }
  };

  // Fetch suppliers from API
  const fetchSuppliers = async () => {
    try {
      const res = await axios.get(api + "/supplier/all");
      const suppliersData = res.data.data || [];
      setSuppliers(suppliersData);

      // Set default supplier with ID 1
      const defaultSupplier = suppliersData.find(
        (supplier) => supplier.SupplierId === 1
      );
      if (defaultSupplier) {
        setSelectedSupplier(defaultSupplier);
      }
    } catch (e) {
      console.log("Error fetching suppliers:", e);
    }
  };

  // Fetch quotations from API
  const fetchQuotations = async () => {
    try {
      const res = await axios.get(api + "/quotations/all");
      setQuotations(res.data.data || []);
    } catch (e) {
      console.log("Error fetching quotations:", e);
    }
  };

  // Handle customer selection and close modal
  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer);
    setIsCustomerModalVisible(false);
  };

  // Handle supplier selection and close modal
  const handleSupplierSelect = (supplier) => {
    setSelectedSupplier(supplier);
    setIsSupplierModalVisible(false);
  };

  // Handle quotation selection
  const handleQuotationSelect = (quotationId) => {
    const quotation = quotations.find(
      (q) => q.QuotationId === quotationId || q.QId === quotationId
    );
    setSelectedQuotation(quotation || null);

    if (quotation) {
      // Auto-select customer and supplier from quotation
      if (quotation.Customer) {
        setSelectedCustomer(quotation.Customer);
      }
      if (quotation.Supplier) {
        setSelectedSupplier(quotation.Supplier);
      }

      // Clear existing table data first, then fetch new quotation items
      setTableData([]);
      setTimeout(() => {
        fetchQuotationDetails(quotationId);
      }, 100); // Small delay to ensure table resets
    } else {
      // Clear table data if no quotation selected
      setTableData([]);
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchSuppliers();
    fetchQuotations();
  }, []);

  // Separate useEffect to handle location state after quotations are loaded
  useEffect(() => {
    // Check if data was passed from overview and quotations are loaded
    if (location.state && quotations.length > 0) {
      if (location.state.customerData) {
        console.log(
          "Received customer data from overview:",
          location.state.customerData
        );
        setSelectedCustomer(location.state.customerData);
      }
      if (location.state.quotationId) {
        console.log(
          "Received quotation ID from overview:",
          location.state.quotationId
        );
        // Mark quotation as read-only since it was pre-selected from overview
        setIsQuotationReadOnly(true);
        handleQuotationSelect(location.state.quotationId);
      }
    }
  }, [location.state, quotations]);

  // Function to generate next purchase order ID
  const generateNextPurchaseOrderId = async () => {
    try {
      const response = await axios.get(`${api}/purchaseordersfromcustomer/all`);
      const purchaseOrders = response.data.data || [];

      const date = new Date();
      const currentYear = date.getFullYear().toString().slice(-2);
      const currentMonth = (date.getMonth() + 1).toString().padStart(2, "0");
      const currentYearMonth = `${currentYear}${currentMonth}`;

      const currentPeriodPOs = purchaseOrders.filter((po) => {
        const poId = po.PoId;
        if (!poId || !poId.startsWith("PO")) return false;
        const yearMonth = poId.substring(2, 6);
        return yearMonth === currentYearMonth;
      });

      let nextNumber = 1;

      if (currentPeriodPOs.length > 0) {
        const numbers = currentPeriodPOs.map((po) => {
          const poId = po.PoId;
          const numberPart = poId.substring(6);
          return parseInt(numberPart, 10) || 0;
        });

        const maxNumber = Math.max(...numbers);
        nextNumber = maxNumber + 1;
      }

      const formattedNumber = nextNumber.toString().padStart(3, "0");
      return `PO${currentYearMonth}${formattedNumber}`;
    } catch (error) {
      console.error("Error fetching purchase orders for ID generation:", error);
      const date = new Date();
      const year = date.getFullYear().toString().slice(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      return `PO${year}${month}001`;
    }
  };

  // Initialize purchase order details with default values
  useEffect(() => {
    const getCurrentDate = () => {
      const date = new Date();
      return date.toISOString().split("T")[0];
    };

    const initializePurchaseOrderId = async () => {
      const newPurchaseOrderId = await generateNextPurchaseOrderId();
      setPurchaseOrderId(newPurchaseOrderId);
    };

    initializePurchaseOrderId();
    setPurchaseOrderDate(getCurrentDate());
  }, []);

  return (
    <div
      style={{
        paddingTop: "15px",
        paddingBottom: "2px",
        paddingLeft: "15px",
        paddingRight: "15px",
        backgroundColor: "rgba(238, 238, 238, 1)",
      }}
    >
      <ToastContainer />
      <div
        style={{
          paddingLeft: "15px",
          display: "flex",
          justifyContent: "start",
          alignItems: "center",
          backgroundColor: "#162c53ff", // Green color for purchase orders
          height: "50px",
        }}
      >
        <ShoppingCart size={"30px"} color="white"></ShoppingCart>
        <h4 style={{ color: "white" }}>Purchase Order From Customer</h4>
      </div>
      <div
        style={{
          paddingTop: "10px",
          paddingBottom: "2px",
          display: "grid",
          gridTemplateColumns: "auto auto auto",
          gridTemplateRows: "210px 210px",
          columnGap: 15,
          gridRowStart: 1,
          gridRowEnd: 3,
        }}
      >
        <EditCard
          height={200}
          header="Customer Details"
          gridColumn="1 / 1"
          gridRow="1 / 1"
          onEditClick={() => setIsCustomerModalVisible(true)}
        >
          <div style={{ padding: "1px" }}>
            {selectedCustomer ? (
              <div>
                <div style={{ marginBottom: "1px" }}>
                  <strong style={{ color: "#162c53ff" }}>
                    {selectedCustomer.CustomerName}
                  </strong>
                </div>
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Email: </span>
                  {selectedCustomer.Email && selectedCustomer.Email !== ""
                    ? selectedCustomer.Email
                    : "Not provided"}
                </div>
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Phone: </span>
                  {selectedCustomer.ContactNumber}
                </div>
                <div style={{ marginBottom: "12px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Location: </span>
                  {selectedCustomer.CustomerLocation}
                </div>
                {selectedCustomer.CustomerWindow && (
                  <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                    <span style={{ color: "#666" }}>Window: </span>
                    {selectedCustomer.CustomerWindow}
                  </div>
                )}
                {selectedCustomer.Remarks && (
                  <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                    <span style={{ color: "#666" }}>Remarks: </span>
                    {selectedCustomer.Remarks}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <Users
                  size={32}
                  color="#d9d9d9"
                  style={{ marginBottom: "12px" }}
                />
                <div style={{ marginBottom: "16px", color: "#666" }}>
                  No customer selected. Click the edit button above to select a
                  customer.
                </div>
              </div>
            )}
          </div>
        </EditCard>

        <EditCard
          height={410}
          header="Delivery Location"
          gridColumn="2 / 2"
          gridRow="1 / 1"
          onEditClick={() => setIsCustomerModalVisible(true)}
        >
          <div>
            {selectedCustomer ? (
              <div>
                <div style={{ marginBottom: "0px" }}></div>
                <div
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderRadius: "6px",
                    border: "1px solid #e9ecef",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      marginBottom: "8px",
                      fontSize: "15px",
                      color: "#162c53ff",
                    }}
                  >
                    <strong>{selectedCustomer.CustomerName}</strong>
                  </div>
                  <div
                    style={{
                      marginBottom: "6px",
                      fontSize: "14px",
                      color: "#495057",
                    }}
                  >
                    {selectedCustomer.CustomerLocation}
                  </div>
                  {selectedCustomer.ContactNumber && (
                    <div
                      style={{
                        marginBottom: "4px",
                        fontSize: "14px",
                        color: "#6c757d",
                      }}
                    >
                      📞 {selectedCustomer.ContactNumber}
                    </div>
                  )}
                  {selectedCustomer.Email && selectedCustomer.Email !== "" && (
                    <div style={{ fontSize: "14px", color: "#6c757d" }}>
                      ✉️ {selectedCustomer.Email}
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: "8px" }}>
                  <label
                    style={{
                      fontSize: "14px",
                      fontWeight: "500",
                      color: "#495057",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    Additional Delivery Instructions:
                  </label>
                  <textarea
                    placeholder="Enter any specific delivery instructions or notes..."
                    style={{
                      width: "100%",
                      padding: "8px",
                      border: "1px solid #ced4da",
                      borderRadius: "4px",
                      fontSize: "14px",
                      resize: "vertical",
                      minHeight: "80px",
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = "#162c53ff")}
                    onBlur={(e) => (e.target.style.borderColor = "#ced4da")}
                  />
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "40px 20px" }}>
                <MapPin
                  size={32}
                  color="#d9d9d9"
                  style={{ marginBottom: "12px" }}
                />
                <div
                  style={{
                    marginBottom: "8px",
                    color: "#666",
                    fontSize: "16px",
                  }}
                >
                  No Delivery Location
                </div>
                <div style={{ color: "#999", fontSize: "14px" }}>
                  Please select a customer first to set the delivery location
                </div>
              </div>
            )}
          </div>
        </EditCard>

        <Card
          height={410}
          header="Primary Document Details"
          gridColumn="3 / 3"
          gridRow="1 / 2"
        >
          <div style={{ padding: "12px 0" }}>
            {/* Purchase Order ID Field */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#495057",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Purchase Order ID <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <input
                type="text"
                value={purchaseOrderId}
                onChange={(e) => setPurchaseOrderId(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                  backgroundColor: "#f8f9fa",
                  color: "#495057",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#162c53ff";
                  e.target.style.backgroundColor = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#ced4da";
                  e.target.style.backgroundColor = "#f8f9fa";
                }}
                placeholder="Enter purchase order ID"
                readOnly={true}
              />
            </div>

            {/* Date Field */}
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#495057",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Purchase Order Date <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <input
                type="date"
                value={purchaseOrderDate}
                onChange={(e) => setPurchaseOrderDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                  backgroundColor: "#f8f9fa",
                  color: "#495057",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#162c53ff";
                  e.target.style.backgroundColor = "#ffffff";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#ced4da";
                  e.target.style.backgroundColor = "#f8f9fa";
                }}
              />
            </div>

            {/* Quotation Reference Dropdown */}
            <div style={{ marginBottom: "12px" }}>
              <label
                style={{
                  fontSize: "14px",
                  fontWeight: "500",
                  color: "#495057",
                  display: "block",
                  marginBottom: "6px",
                }}
              >
                Quotation Reference <span style={{ color: "#dc3545" }}>*</span>
                {isQuotationReadOnly && (
                  <>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "#6c757d",
                        fontWeight: "normal",
                        marginLeft: "8px",
                      }}
                    >
                      (Pre-selected from overview)
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsQuotationReadOnly(false)}
                      style={{
                        marginLeft: "8px",
                        padding: "2px 6px",
                        fontSize: "11px",
                        border: "1px solid #162c53ff",
                        borderRadius: "3px",
                        backgroundColor: "transparent",
                        color: "#162c53ff",
                        cursor: "pointer",
                        fontWeight: "500",
                      }}
                      title="Click to allow quotation change"
                    >
                      🔓 Unlock
                    </button>
                  </>
                )}
              </label>
              <select
                required={true}
                disabled={isQuotationReadOnly}
                value={
                  selectedQuotation
                    ? selectedQuotation.QuotationId || selectedQuotation.QId
                    : ""
                }
                onChange={(e) => {
                  if (!isQuotationReadOnly) {
                    const quotationId = e.target.value;
                    handleQuotationSelect(quotationId);
                  }
                }}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  fontSize: "14px",
                  outline: "none",
                  fontFamily: "inherit",
                  backgroundColor: isQuotationReadOnly ? "#e9ecef" : "#f8f9fa",
                  color: isQuotationReadOnly ? "#6c757d" : "#495057",
                  cursor: isQuotationReadOnly ? "not-allowed" : "pointer",
                }}
                onFocus={(e) => {
                  if (!isQuotationReadOnly) {
                    e.target.style.borderColor = "#162c53ff";
                    e.target.style.backgroundColor = "#ffffff";
                  }
                }}
                onBlur={(e) => {
                  if (!isQuotationReadOnly) {
                    e.target.style.borderColor = "#ced4da";
                    e.target.style.backgroundColor = "#f8f9fa";
                  }
                }}
              >
                <option value="">Select a quotation</option>
                {quotations.length > 0 ? (
                  quotations.map((quotation) => (
                    <option
                      key={quotation.QuotationId || quotation.QId}
                      value={quotation.QuotationId || quotation.QId}
                    >
                      {quotation.QuotationId || quotation.QId} -{" "}
                      {quotation.Customer?.CustomerName || quotation.CustomerId}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    No quotations available
                  </option>
                )}
              </select>
              {selectedQuotation && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#6c757d",
                    marginTop: "4px",
                    fontStyle: "italic",
                  }}
                >
                  Selected:{" "}
                  {selectedQuotation.QuotationId || selectedQuotation.QId}
                  {selectedQuotation.Customer &&
                    selectedQuotation.Customer.CustomerName &&
                    ` - ${selectedQuotation.Customer.CustomerName}`}
                  {isQuotationReadOnly && (
                    <span
                      style={{
                        color: "#162c53ff",
                        fontWeight: "500",
                        marginLeft: "8px",
                      }}
                    >
                      ✓ Locked
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </Card>

        <EditCard
          height={200}
          header="Supplier Details"
          gridColumn="1 / 2"
          gridRow="2 / 2"
          onEditClick={() => setIsSupplierModalVisible(true)}
        >
          <div style={{ padding: "1px" }}>
            {selectedSupplier ? (
              <div>
                <div style={{ marginBottom: "1px" }}>
                  <strong style={{ color: "#162c53ff" }}>
                    {selectedSupplier.SupplierName}
                  </strong>
                </div>
                {selectedSupplier.SupplierCompanyName && (
                  <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                    <span style={{ color: "#666" }}>Company: </span>
                    {selectedSupplier.SupplierCompanyName}
                  </div>
                )}
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Email: </span>
                  {selectedSupplier.Email && selectedSupplier.Email !== ""
                    ? selectedSupplier.Email
                    : "Not provided"}
                </div>
                <div style={{ marginBottom: "6px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Phone: </span>
                  {selectedSupplier.ContactNumber}
                </div>
                <div style={{ marginBottom: "12px", fontSize: "14px" }}>
                  <span style={{ color: "#666" }}>Location: </span>
                  {selectedSupplier.SupplierLocation}
                </div>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <Truck
                  size={32}
                  color="#d9d9d9"
                  style={{ marginBottom: "12px" }}
                />
                <div style={{ marginBottom: "16px", color: "#666" }}>
                  No supplier selected.
                </div>
              </div>
            )}
          </div>
        </EditCard>
      </div>

      <div style={{}}>
        {isLoadingItems ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              backgroundColor: "white",
              borderRadius: "8px",
              border: "1px solid #e9ecef",
            }}
          >
            <div style={{ marginBottom: "16px", color: "#162c53ff" }}>
              Loading quotation items...
            </div>
            <div
              style={{
                width: "40px",
                height: "40px",
                border: "3px solid #f3f3f3",
                borderTop: "3px solid #162c53ff",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto",
              }}
            ></div>
          </div>
        ) : (
          <Table
            key={
              selectedQuotation
                ? `quotation-${
                    selectedQuotation.QuotationId || selectedQuotation.QId
                  }`
                : "no-quotation"
            }
            onDataChange={setTableData}
            initialData={tableData}
          ></Table>
        )}
      </div>
      <br></br>

      <div
        style={{
          boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
          padding: "10px",
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(226, 226, 226, 1)",
            height: "50px",
            width: "590px",
            alignItems: "center",
            display: "flex",
            justifyContent: "space-between",
            borderRadius: "20px",
            padding: "5px",
          }}
        >
          <TabButton
            title="Attachments"
            onClick={() => setAttachmentVisiblity(!attachmentsIsVisible)}
          />
          <TabButton
            title="Terms & Conditions"
            onClick={() => setTermsVisibility(!termsIsVisible)}
          />
          <TabButton
            title="Comments"
            onClick={() => setCommentsVisibility(!commentsIsVisible)}
          />
          <TabButton
            title="Attach Signature"
            onClick={() => setSignatureVisibility(!signatureIsVisible)}
          />
        </div>
        <br></br>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "50% 50%",
            columnGap: "20px",
            gridTemplateRows: "300px 475px",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto auto",
              gridTemplateRows: "150px 150px",
              columnGap: "10px",
              maxHeight: "300px",
            }}
          >
            {commentsIsVisible && (
              <Card header="Comments" style={{ padding: "0px" }}>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  style={{ resize: "none", height: "100%", width: "100%" }}
                  placeholder="Enter any comments or notes..."
                />
              </Card>
            )}
            {attachmentsIsVisible && (
              <Card header="Attachments">
                <input type="file"></input>
              </Card>
            )}

            <Card header="Email Recipients">
              <textarea
                value={emailRecipients}
                onChange={(e) => setEmailRecipients(e.target.value)}
                style={{ resize: "none", height: "100%", width: "100%" }}
                placeholder="Enter email addresses separated by commas..."
              />
            </Card>

            {signatureIsVisible && (
              <Card header="Manage Signature">
                <input type="file"></input>
              </Card>
            )}
          </div>

          <div
            style={{
              backgroundColor: "white",
              border: "1px solid #e9ecef",
              borderRadius: "8px",
              width: "95%",
              padding: "24px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
              minHeight: "300px",
            }}
          >
            <h4
              style={{
                margin: "0 0 20px 0",
                color: "#162c53ff",
                fontSize: "18px",
                fontWeight: "600",
                borderBottom: "2px solid #f8f9fa",
                paddingBottom: "10px",
              }}
            >
              Purchase Order Summary
            </h4>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid #f1f3f4",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Total (before tax):
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ {calculateTotalBeforeTax()}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid #f1f3f4",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Total Tax:
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ {calculateTotalTax()}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px 0 10px 0",
                  borderTop: "2px solid #162c53ff",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "20px",
                    color: "#162c53ff",
                    fontWeight: "700",
                  }}
                >
                  Grand Total:
                </span>
                <span
                  style={{
                    fontSize: "24px",
                    color: "#162c53ff",
                    fontWeight: "700",
                  }}
                >
                  ₹ {calculateTotalAfterTax()}
                </span>
              </div>
            </div>
          </div>

          <div>
            {termsIsVisible && (
              <Card header="Terms & Condition">
                <textarea
                  value={termsAndConditions}
                  onChange={(e) => setTermsAndConditions(e.target.value)}
                  style={{ resize: "none", height: "100%", width: "100%" }}
                  placeholder="Enter terms and conditions..."
                  defaultValue="a. Price basis: Ex-works VEAPL Bengaluru
b. Production lead time: 10 Working days from date of receipt of Purchase order along with material & necessary documents.
c. Payment terms:100% Against Delivery.
d. Taxes: GST @18% Extra
e. Purchase Order validity: 15 days
f. Process:
g. All materials for the assembly should be provided by
h. Any change in assembly procedure shall result into revision in purchase order.
i. Packaging: carton box, worthy for surface transport.
j. Above purchase order are based on current understanding of the processes and information available.
k. Order to be placed on Velankani information systems private limited 01, 138 And 144/2, Rajapura Village, Jigani Hobli, Anekal Taluk, Bengaluru Urban, Karnataka, 560105."
                />
              </Card>
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "end",
          padding: "10px",
        }}
      >
        <button
          type="button"
          className="btn btn-success"
          style={{
            padding: "10px",
            width: "75px",
            backgroundColor: "#162c53ff",
            borderColor: "#162c53ff",
          }}
          onClick={savePurchaseOrderToDatabase}
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : "Save"}
        </button>
        <div style={{ width: "20px" }}></div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: "10px" }}
          onClick={() => navigate("/purchase-from-customer/overview")}
        >
          Cancel
        </button>
      </div>

      {/* Customer Selection Modal */}
      {isCustomerModalVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
          onClick={() => setIsCustomerModalVisible(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              width: "600px",
              maxHeight: "80vh",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e0e0e0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Users
                  size={20}
                  style={{ marginRight: 8, color: "#162c53ff" }}
                />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  Select Customer
                </span>
              </div>
              <button
                onClick={() => setIsCustomerModalVisible(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: "16px 24px" }}>
              <CustomerList
                customers={customers}
                onSelectCustomer={handleCustomerSelect}
              />
            </div>
          </div>
        </div>
      )}

      {/* Supplier Selection Modal */}
      {isSupplierModalVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1050,
          }}
          onClick={() => setIsSupplierModalVisible(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              width: "600px",
              maxHeight: "80vh",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "16px 24px",
                borderBottom: "1px solid #e0e0e0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Truck
                  size={20}
                  style={{ marginRight: 8, color: "#162c53ff" }}
                />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  Select Supplier
                </span>
              </div>
              <button
                onClick={() => setIsSupplierModalVisible(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#666",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ padding: "16px 24px" }}>
              <SupplierList
                suppliers={suppliers}
                onSelectSupplier={handleSupplierSelect}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewPurchaseOrder;
