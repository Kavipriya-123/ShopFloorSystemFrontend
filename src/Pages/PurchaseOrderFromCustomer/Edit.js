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

const EditPurchaseOrder = () => {
  const api = "http://localhost:8090";
  const location = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Get purchase order data from navigation state
  const purchaseOrderData = location.state?.purchaseOrderData;
  const editMode = location.state?.editMode;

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
  const [purchaseOrderId, setPurchaseOrderId] = useState("");
  const [purchaseOrderDate, setPurchaseOrderDate] = useState("");

  // Function to handle table data changes with debugging
  const handleTableDataChange = (newData) => {
    console.log("=== TABLE DATA CHANGE DEBUG ===");
    console.log("Table data changed - New data received:", newData);
    console.log("Number of items in new data:", newData?.length || 0);

    // Log each item with its ItemId to ensure it's preserved
    if (newData && newData.length > 0) {
      newData.forEach((item, index) => {
        console.log(`Item ${index + 1}:`, {
          ItemId: item.ItemId,
          itemName: item.itemName,
          qty: item.qty,
          price: item.price,
          units: item.units,
          tax: item.tax,
          itemDescription: item.itemDescription,
          code: item.code,
        });

        // Check if ItemId is missing
        if (!item.ItemId) {
          console.warn(
            `⚠️ WARNING: Item ${index + 1} (${
              item.itemName
            }) is missing ItemId!`
          );
        }
      });
    }

    console.log("=== END TABLE DATA CHANGE DEBUG ===");
    setTableData(newData);
  };

  // Additional form fields for purchase order
  const [comments, setComments] = useState("");
  const [emailRecipients, setEmailRecipients] = useState("");
  const [attachments, setAttachments] = useState("");
  const [signature, setSignature] = useState("");
  const [termsAndConditions, setTermsAndConditions] = useState("");

  // Redirect to overview if no purchase order data is provided
  useEffect(() => {
    if (!purchaseOrderData || !editMode) {
      showToast("Invalid access. Redirecting to overview.", "error");
      navigate("/purchase-order-to-supplier/overview");
      return;
    }

    // Initialize form with existing purchase order data
    initializeFormWithExistingData();
  }, [purchaseOrderData, editMode]);

  // Initialize form with existing purchase order data
  const initializeFormWithExistingData = async () => {
    if (!purchaseOrderData) return;

    try {
      // Set basic purchase order fields
      setPurchaseOrderId(purchaseOrderData.PoId || "");
      setPurchaseOrderDate(
        purchaseOrderData.CreatedAt
          ? new Date(purchaseOrderData.CreatedAt).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0]
      );
      setComments(purchaseOrderData.Comments || "");
      setEmailRecipients(purchaseOrderData.EmailRecipient || "");
      setAttachments(purchaseOrderData.Attachments || "");
      setSignature(purchaseOrderData.Signature || "");
      setTermsAndConditions(purchaseOrderData.TermsAndConditions || "");

      // Fetch related data
      await Promise.all([
        fetchCustomers(),
        fetchSuppliers(),
        fetchQuotations(),
      ]);

      // Set selected customer, supplier, and quotation after data is loaded
      setTimeout(() => {
        setSelectedCustomerFromData();
        setSelectedSupplierFromData();
        setSelectedQuotationFromData();
        fetchExistingItems();
      }, 500);
    } catch (error) {
      console.error("Error initializing form:", error);
      showToast("Error loading purchase order data", "error");
    }
  };

  // Set selected customer from existing data
  const setSelectedCustomerFromData = () => {
    if (purchaseOrderData?.Customer) {
      setSelectedCustomer(purchaseOrderData.Customer);
    } else if (purchaseOrderData?.CustomerId && customers.length > 0) {
      const customer = customers.find(
        (c) => c.CustomerId === purchaseOrderData.CustomerId
      );
      if (customer) {
        setSelectedCustomer(customer);
      }
    }
  };

  // Set selected supplier from existing data
  const setSelectedSupplierFromData = () => {
    if (purchaseOrderData?.Supplier) {
      setSelectedSupplier(purchaseOrderData.Supplier);
    } else if (purchaseOrderData?.SupplierId && suppliers.length > 0) {
      const supplier = suppliers.find(
        (s) => s.SupplierId === purchaseOrderData.SupplierId
      );
      if (supplier) {
        setSelectedSupplier(supplier);
      }
    }
  };

  // Set selected quotation from existing data
  const setSelectedQuotationFromData = () => {
    if (purchaseOrderData?.QuotationId && quotations.length > 0) {
      const quotation = quotations.find(
        (q) =>
          q.QuotationId === purchaseOrderData.QuotationId ||
          q.QId === purchaseOrderData.QuotationId
      );
      if (quotation) {
        setSelectedQuotation(quotation);
      }
    }
  };

  // Fetch existing items for this purchase order
  const fetchExistingItems = async () => {
    if (!purchaseOrderData?.PoId) return;

    setIsLoadingItems(true);
    try {
      const itemsResponse = await axios.get(
        `${api}/items/purchaseorder/${purchaseOrderData.PoId}`
      );

      let items = [];
      if (Array.isArray(itemsResponse.data)) {
        items = itemsResponse.data;
      } else if (
        itemsResponse.data?.data &&
        Array.isArray(itemsResponse.data.data)
      ) {
        items = itemsResponse.data.data;
      } else if (
        itemsResponse.data?.items &&
        Array.isArray(itemsResponse.data.items)
      ) {
        items = itemsResponse.data.items;
      }

      // Transform items to table format
      // This corrected logic should be used in both NewPurchaseOrder.js and EditPurchaseOrder.js

const transformedItems = items.map((item) => {
  const sgst = parseFloat(item.Tax?.SGST) || 0;
  const cgst = parseFloat(item.Tax?.CGST) || 0;
  
  // FIX #1: Correctly calculate total tax percentage (do NOT multiply by 100)
  const totalTaxPercentage = sgst + cgst; 
  const taxValue = `${totalTaxPercentage}%`;

  // FIX #2: Add individual sgst and cgst fields to the object for the table to display
  return {
    itemName: item.ItemId || "",
    itemDescription: item.ItemDescription || "",
    code: item.Code?.toString() || "",
    qty: item.PurchaseOrderFromCustomerQty?.toString() || item.QuotationQty?.toString() || "0",
    units: item.Units || "pcs",
    price: item.UnitRate?.toString() || "0",
    tax: taxValue,
    sgst: sgst.toString(), // Added for the table column
    cgst: cgst.toString(), // Added for the table column
    ItemId: item.ItemId,
  };
});

      setQuotationItems(items);
      setTableData(transformedItems);

      console.log(
        "Loaded items with IDs:",
        items.map((item) => ({ ItemId: item.ItemId, ItemName: item.ItemName }))
      );
      showToast(`Loaded ${items.length} items from purchase order`, "success");
    } catch (error) {
      console.error("Error fetching purchase order items:", error);
      showToast("Failed to load purchase order items", "error");
      setTableData([]);
      setQuotationItems([]);
    } finally {
      setIsLoadingItems(false);
    }
  };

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

  // Function to calculate total tax (using single tax field)
  const calculateTotalTax = () => {
  return tableData
    .reduce((totalTax, row) => {
      const qty = parseFloat(row.qty) || 0;
      const price = parseFloat(row.price) || 0;
      const rowTotal = qty * price;

      // Parse SGST and CGST as percentages
      const sgst = parseFloat(row.sgst) || 0;
      const cgst = parseFloat(row.cgst) || 0;

      // Each is already a percentage (e.g., 9 for 9%)
      const sgstAmount = (rowTotal * sgst) / 100;
      const cgstAmount = (rowTotal * cgst) / 100;

      return totalTax + sgstAmount + cgstAmount;
    }, 0)
    .toFixed(2);
};
  // Function to calculate total after tax
  const calculateTotalAfterTax = () => {
    const beforeTax = parseFloat(calculateTotalBeforeTax());
    const tax = parseFloat(calculateTotalTax());
    return (beforeTax + tax).toFixed(2);
  };

  // Function to update purchase order in database
  const updatePurchaseOrderInDatabase = async () => {
    console.log("Data to be saved:", {  
      selectedCustomer, 
      selectedSupplier,
      selectedQuotation,
      comments,

      attachments,

      emailRecipients,
      signature,

      termsAndConditions,

      tableData,
      purchaseOrderId,
      purchaseOrderDate
    }
    )
    try {
      setIsSaving(true);

      // Validation checks
      if (!selectedCustomer) {
        showToast(
          "Please select a customer before updating the purchase order.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!selectedSupplier) {
        showToast(
          "Please select a supplier before updating the purchase order.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!selectedQuotation) {
        showToast(
          "Please select a quotation before updating the purchase order.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!purchaseOrderId.trim()) {
        showToast("Purchase order ID is required.", "error");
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

      // Prepare purchase order update data
      const updateData = {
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
        DealOwner: user?.employeeId || purchaseOrderData.DealOwner,
      };

      console.log("Updating purchase order:", updateData);

      // Update the purchase order
      const updateResponse = await axios.put(
        `${api}/purchaseordersfromcustomer/${purchaseOrderData.PoId}`,
        updateData
      );

      if (!updateResponse.data || !updateResponse.data.success) {
        throw new Error("Failed to update purchase order");
      }

      console.log("Purchase order updated successfully:", updateResponse.data);

      // Step 2: Update all items in the table
      if (tableData && tableData.length > 0) {
        try {
          console.log("=== ITEM UPDATE DEBUG START ===");
          console.log(
            `Updating ${tableData.length} items for PO: ${purchaseOrderData.PoId}`
          );
          console.log(
            "Current table data with changes:",
            JSON.stringify(tableData, null, 2)
          );
          console.log(
            "Original quotation items:",
            JSON.stringify(quotationItems, null, 2)
          );

          // Filter out items that have valid data and can be updated
          const validTableItems = tableData.filter(
            (row) =>
              row.itemName &&
              (row.qty || row.qty === 0) &&
              (row.price || row.price === 0)
          );

          console.log(`Found ${validTableItems.length} valid items to update:`);
          validTableItems.forEach((item, index) => {
            console.log(`Valid Item ${index + 1}:`, {
              ItemId: item.ItemId,
              itemName: item.itemName,
              qty: item.qty,
              price: item.price,
              units: item.units,
              tax: item.tax,
              itemDescription: item.itemDescription,
              code: item.code,
            });
          });
          console.log("=== ITEM UPDATE DEBUG END ===");

          if (validTableItems.length === 0) {
            console.log("No valid items to update");
            showToast("Purchase order updated successfully!", "success");
            // Delay redirect to allow user to see the success message
            setTimeout(() => {
              navigate("/purchase-order-to-supplier/overview");
            }, 2000);
            return;
          }

          // Update each valid item in the table
          const itemUpdatePromises = validTableItems.map(async (tableRow) => {
            console.log(`Processing table row:`, tableRow);

            // Find the corresponding original item by ItemId stored in tableRow
            const originalItem = quotationItems.find(
              (item) => item.ItemId === tableRow.ItemId
            );

            console.log(`Looking for ItemId: ${tableRow.ItemId}`);
            console.log(`Found original item:`, originalItem);

            if (!originalItem || !originalItem.ItemId) {
              console.error(
                `❌ CRITICAL: No matching original item found for table row:`,
                {
                  tableRowItemId: tableRow.ItemId,
                  tableRowItemName: tableRow.itemName,
                  availableOriginalItems: quotationItems.map((item) => ({
                    ItemId: item.ItemId,
                    ItemName: item.ItemName,
                  })),
                }
              );
              return null; // Return null instead of undefined for better tracking
            }

            // Validate required fields
            const quantity = parseFloat(tableRow.qty);
            const price = parseFloat(tableRow.price);

            if (isNaN(quantity) || isNaN(price)) {
              console.warn(
                `Skipping item ${tableRow.itemName} - invalid quantity or price`
              );
              return null;
            }

            // Prepare item update data - ensure all fields are properly handled
            const itemUpdateData = {
              ItemName: tableRow.itemName?.trim() || originalItem.ItemName,
              ItemDescription:
                tableRow.itemDescription?.trim() ||
                originalItem.ItemDescription ||
                "",
              Code: tableRow.code?.toString().trim() || originalItem.Code || "",
              Quantity: quantity,
              Units: tableRow.units?.trim() || originalItem.Units || "pcs",
              Price: price,
              CGST: tableRow.cgst || originalItem.CGST || "9%",
              SGST: tableRow.sgst || originalItem.SGST || "9%",
              Tax: tableRow.tax || originalItem.Tax || "18%",
              PriceBeforeTax: price, // Price before tax matches the price
              QuotationId: originalItem.QuotationId,
              POId: purchaseOrderData.PoId, // Keep the POId association
            };

            console.log(
              `Updating item ${originalItem.ItemId} with data:`,
              itemUpdateData
            );
            console.log(`Original item ${originalItem.ItemId} had:`, {
              ItemName: originalItem.ItemName,
              Quantity: originalItem.Quantity,
              Price: originalItem.Price,
              Units: originalItem.Units,
              Tax: originalItem.Tax,
            });

            try {
              const response = await axios.put(
                `${api}/items/${originalItem.ItemId}`,
                itemUpdateData,
                {
                  headers: {
                    "Content-Type": "application/json",
                  },
                }
              );

              if (response.data && response.data.success) {
                console.log(
                  `Successfully updated item ${originalItem.ItemId}:`,
                  response.data
                );
                return response;
              } else {
                throw new Error(response.data?.message || "Update failed");
              }
            } catch (error) {
              console.error(
                `Failed to update item ${originalItem.ItemId}:`,
                error.response?.data || error.message
              );
              throw error;
            }
          });

          // Wait for all item updates to complete
          const itemUpdateResults = await Promise.allSettled(
            itemUpdatePromises.filter((promise) => promise !== null)
          );

          // Filter out successful updates
          const successfulUpdates = itemUpdateResults.filter(
            (result) => result.status === "fulfilled" && result.value !== null
          );

          // Check for any failed updates
          const failedUpdates = itemUpdateResults.filter(
            (result) => result.status === "rejected"
          );

          if (failedUpdates.length > 0) {
            console.error(`${failedUpdates.length} items failed to update`);
            console.error("Failed updates:", failedUpdates);
            showToast(
              `Purchase order updated, but ${failedUpdates.length} items failed to update. Please check manually.`,
              "warning"
            );
            // Delay redirect to allow user to see the warning message
            setTimeout(() => {
              navigate("/purchase-order-to-supplier/overview");
            }, 3000);
          } else {
            console.log(
              `All ${successfulUpdates.length} items updated successfully`
            );
            showToast(
              `Purchase order and ${successfulUpdates.length} items updated successfully!`,
              "success"
            );
            // Delay redirect to allow user to see the success message
            setTimeout(() => {
              navigate("/purchase-order-to-supplier/overview");
            }, 2000);
          }
        } catch (itemUpdateError) {
          console.error("Error updating items:", itemUpdateError);
          showToast(
            "Purchase order updated but failed to update some items. Please check manually.",
            "warning"
          );
          // Delay redirect to allow user to see the warning message
          setTimeout(() => {
            navigate("/purchase-order-to-supplier/overview");
          }, 3000);
        }
      } else {
        showToast("Purchase order updated successfully!", "success");
        // Delay redirect to allow user to see the success message
        setTimeout(() => {
          navigate("/purchase-order-to-supplier/overview");
        }, 2000);
      }

      // Note: Navigation is now handled in the setTimeout callbacks above
    } catch (error) {
      console.error("Error updating purchase order:", error);

      let errorMessage = "Error updating purchase order. Please try again.";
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
  };

  if (!purchaseOrderData || !editMode) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Loading...</p>
      </div>
    );
  }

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
          backgroundColor: "#162c53ff",
          height: "50px",
        }}
      >
        <ShoppingCart size={"30px"} color="white"></ShoppingCart>
        <h4 style={{ color: "white" }}>Edit Purchase Order From Customer</h4>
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
                placeholder="Purchase order ID"
                readOnly={true}
              />
              <small style={{ color: "#6c757d", fontSize: "12px" }}>
                Purchase Order ID cannot be changed
              </small>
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
              </label>
              <input
                type="text"
                value={purchaseOrderData?.QuotationId}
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
                placeholder="Quotation ID"
                readOnly={true}
              />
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
              Loading purchase order items...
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
            key={`edit-po-${purchaseOrderData.PoId}`}
            onDataChange={handleTableDataChange}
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
            width: "100px",
            backgroundColor: "#162c53ff",
            borderColor: "#162c53ff",
          }}
          onClick={updatePurchaseOrderInDatabase}
          disabled={isSaving}
        >
          {isSaving ? "Updating..." : "Update"}
        </button>
        <div style={{ width: "20px" }}></div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: "10px" }}
          onClick={() => navigate("/purchase-order-to-supplier/overview")}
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

export default EditPurchaseOrder;
