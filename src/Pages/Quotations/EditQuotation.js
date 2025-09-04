import EditCard from "../../Components/Common/EditCard";
import { Files, Users, Truck, MapPin, Download } from "lucide-react";
import Table from "../../Components/Common/DynamicTable";
import axios from "axios";
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import jsPDF from "jspdf";
import Card from "../../Components/Common/Card";
import TabButton from "../../Components/Common/TabButton";
import PDFTemplate from "../../Components/Quotations/PdfTemplate";
import { useAuth } from "../../Auth/AuthforJWT";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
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

const EditQuotation = () => {
  const api = "http://localhost:8090";
  const location = useLocation();
  const { user } = useAuth(); // Get authenticated user
  const nav = useNavigate();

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
  const [enquiries, setEnquiries] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [isCustomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [isSupplierModalVisible, setIsSupplierModalVisible] = useState(false);
  const [attachmentsIsVisible, setAttachmentVisiblity] = useState(true);
  const [commentsIsVisible, setCommentsVisibility] = useState(true);
  const [signatureIsVisible, setSignatureVisibility] = useState(true);
  const [termsIsVisible, setTermsVisibility] = useState(true);
  const [tableData, setTableData] = useState([]);
  const [tableChanges, setTableChanges] = useState({
    new: [],
    modified: [],
    deleted: [],
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingItems, setIsLoadingItems] = useState(false);
  const [isLoadingQuotation, setIsLoadingQuotation] = useState(false);
  const [itemsLoaded, setItemsLoaded] = useState(false);
  const [isPDFModalVisible, setIsPDFModalVisible] = useState(false);
  const [quotationId, setQuotationId] = useState("");
  const [quotationDate, setQuotationDate] = useState("");
  const [originalQuotationId, setOriginalQuotationId] = useState("");
  // Additional form fields for quotation
  const [comments, setComments] = useState("");
  const [emailRecipients, setEmailRecipients] = useState("");
  const [attachments, setAttachments] = useState("");
  const [signature, setSignature] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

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

  // Function to calculate total tax from table data (CGST + SGST)
  const calculateTotalTax = () => {
    return tableData
      .reduce((totalTax, row) => {
        const qty = parseFloat(row.qty) || 0;
        const price = parseFloat(row.price) || 0;
        const cgst =
          parseFloat((row.cgst || row.CGST || "").replace("%", "")) || 0;
        const sgst =
          parseFloat((row.sgst || row.SGST || "").replace("%", "")) || 0;
        const rowTotal = qty * price;
        const rowTax = (rowTotal * (cgst + sgst)) / 100;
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

  // Handle table data changes with change tracking
  const handleTableDataChange = (rows, changeData) => {
    setTableData(rows);
    if (changeData) {
      setTableChanges(changeData.changes);
      console.log("Table changes detected:", changeData.changes);
    }
  };

  // Function to save quotation and items to database (UPDATE mode)
  const saveQuotationToDatabase = async () => {
    try {
      setIsSaving(true);

      // Validation checks
      if (!selectedCustomer) {
        showToast(
          "Please select a customer before saving the quotation.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!selectedSupplier) {
        showToast(
          "Please select a supplier before saving the quotation.",
          "error"
        );
        setIsSaving(false);
        return;
      }

      if (!quotationId.trim()) {
        showToast("Please enter a quotation ID.", "error");
        setIsSaving(false);
        return;
      }

      if (!quotationDate) {
        showToast("Please select a quotation date.", "error");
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

      // Prepare quotation data according to database schema
      const quotationData = {
        QId: quotationId.trim(),
        CustomerId: selectedCustomer.CustomerId,
        SupplierId: selectedSupplier.SupplierId,
        EnquiryId: selectedEnquiry ? selectedEnquiry.EnquiryNumber : 1, // Use selected enquiry number or default to 1
        Comments: comments || null,
        Attachments: attachments || null,
        EmailRecipient: emailRecipients || null,
        Signature: signature || null,
        ShippingAddress: shippingAddress || null,
        TermsAndConditions: "Default terms and conditions", // You can make this dynamic
        GrandTotal: Math.round(grandTotal * 100), // Convert to cents/paise
        TaxAmount: Math.round(taxAmount * 100), // Convert to cents/paise
        OrderConfirmation: "Pending",
        DealStatus: "Pending",
        DealOwner: user?.employeeId || 1, // Use logged-in user or default to 1
        CreatedBy: user?.employeeId || 1, // Use logged-in user or default to 1
      };

      console.log("Updating quotation:", quotationData);

      // Step 1: Update the existing quotation
      const quotationResponse = await axios.put(
        `${api}/quotations/${originalQuotationId}`,
        quotationData
      );

      if (!quotationResponse.data || !quotationResponse.data.success) {
        throw new Error("Failed to update quotation");
      }

      console.log("Quotation updated successfully:", quotationResponse.data);

      // Step 2: Handle item changes individually instead of delete-all-recreate
      console.log("Processing item changes:", tableChanges);

      // Delete removed items
      if (tableChanges.deleted && tableChanges.deleted.length > 0) {
        console.log("Deleting items:", tableChanges.deleted);
        for (const deletedItem of tableChanges.deleted) {
          try {
            if (deletedItem.dbId) {
              await axios.delete(`${api}/items/${deletedItem.dbId}`);
              console.log(`Deleted item with ID: ${deletedItem.dbId}`);
            }
          } catch (deleteError) {
            console.error(
              `Failed to delete item ${deletedItem.dbId}:`,
              deleteError
            );
          }
        }
      }

      // Update modified items
      if (tableChanges.modified && tableChanges.modified.length > 0) {
        console.log("Updating modified items:", tableChanges.modified);
        for (const modifiedItem of tableChanges.modified) {
          try {
            // First, create or update the tax record
            const taxData = {
              CGST: (modifiedItem.cgst || "0").replace("%", ""),
              SGST: (modifiedItem.sgst || "0").replace("%", ""),
            };

            let taxId = modifiedItem.taxId;
            if (taxId) {
              // Update existing tax record
              await axios.put(`${api}/tax/${taxId}`, taxData);
              console.log(`Updated tax with ID: ${taxId}`);
            } else {
              // Create new tax record
              const taxResponse = await axios.post(
                `${api}/tax/create`,
                taxData
              );
              taxId = taxResponse.data.data.Id;
              console.log(`Created new tax with ID: ${taxId}`);
            }

            // Now update the item with new schema
            const updateData = {
              ItemId:
                modifiedItem.itemName ||
                `ITEM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Generate unique ItemId if itemName is empty
              ItemDescription: modifiedItem.itemDescription || "",
              Code: parseInt(modifiedItem.code) || 0,
              Units: modifiedItem.units || "pcs",
              UnitRate: parseInt(modifiedItem.price) || 0,
              QuotationQty: parseInt(modifiedItem.qty) || 0,
              Amount: parseInt(
                (parseFloat(modifiedItem.qty) || 0) *
                  (parseFloat(modifiedItem.price) || 0)
              ),
              QuotationId: quotationId.trim(),
              DepartmentId: 1, // Default department ID, you may want to make this dynamic
              Type: "Service", // Default type, you may want to make this dynamic
              TaxId: taxId,
            };

            if (modifiedItem.dbId) {
              await axios.put(`${api}/items/${modifiedItem.dbId}`, updateData);
              console.log(`Updated item with ID: ${modifiedItem.dbId}`);
            }
          } catch (updateError) {
            console.error(
              `Failed to update item ${modifiedItem.dbId}:`,
              updateError
            );
          }
        }
      }

      // Create new items
      if (tableChanges.new && tableChanges.new.length > 0) {
        console.log("Creating new items:", tableChanges.new);

        for (const row of tableChanges.new) {
          try {
            // First, create a tax record
            const taxData = {
              CGST: (row.cgst || "0").replace("%", ""),
              SGST: (row.sgst || "0").replace("%", ""),
            };

            const taxResponse = await axios.post(`${api}/tax/create`, taxData);
            const taxId = taxResponse.data.data.Id;
            console.log(`Created tax with ID: ${taxId}`);

            // Now create the item with new schema
            const itemData = {
              ItemId:
                row.itemName ||
                `ITEM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, // Generate unique ItemId if itemName is empty
              ItemDescription: row.itemDescription || "",
              Code: parseInt(row.code) || 0,
              Units: row.units || "pcs",
              UnitRate: parseInt(row.price) || 0,
              QuotationQty: parseInt(row.qty) || 0,
              Amount: parseInt(
                (parseFloat(row.qty) || 0) * (parseFloat(row.price) || 0)
              ),
              QuotationId: quotationId.trim(),
              DepartmentId: 1, // Default department ID, you may want to make this dynamic
              Type: "Service", // Default type, you may want to make this dynamic
              TaxId: taxId,
            };

            const itemResponse = await axios.post(
              `${api}/items/create`,
              itemData
            );
            console.log("Created new item:", itemResponse.data);
          } catch (createError) {
            console.error("Failed to create new item:", createError);
          }
        }
      }

      // Success message with toast
      const totalChanges =
        (tableChanges.new?.length || 0) +
        (tableChanges.modified?.length || 0) +
        (tableChanges.deleted?.length || 0);
      showToast(
        `Quotation updated successfully! ID: ${quotationId}, Changes: ${totalChanges} items, Total: ₹${grandTotal}`,
        "success"
      );

      // Navigate back to overview
      nav("/quotation/overview");
    } catch (error) {
      console.error("Error updating quotation:", error);

      let errorMessage =
        "Error updating quotation in database. Please try again.";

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

  // Fetch quotation data by ID
  const fetchQuotationData = async (quotationId) => {
    try {
      setIsLoadingQuotation(true);
      console.log("Fetching quotation data for ID:", quotationId);

      const response = await axios.get(`${api}/quotations/${quotationId}`);
      const quotationData = response.data.data || response.data;

      console.log("Fetched quotation data:", quotationData);

      if (!quotationData) {
        throw new Error("Quotation not found");
      }

      // Populate form with quotation data
      setQuotationId(quotationData.QId);
      setOriginalQuotationId(quotationData.QId);
      setQuotationDate(
        quotationData.CreatedAt
          ? new Date(quotationData.CreatedAt).toISOString().split("T")[0]
          : ""
      );
      setComments(quotationData.Comments || "");
      setEmailRecipients(quotationData.EmailRecipient || "");
      setAttachments(quotationData.Attachments || "");
      setSignature(quotationData.Signature || "");
      setShippingAddress(quotationData.ShippingAddress || "");

      // Set selected customer, supplier, and enquiry based on IDs
      if (quotationData.CustomerId) {
        const customer = customers.find(
          (c) => c.CustomerId === quotationData.CustomerId
        );
        if (customer) {
          setSelectedCustomer(customer);
        }
      }

      if (quotationData.SupplierId) {
        const supplier = suppliers.find(
          (s) => s.SupplierId === quotationData.SupplierId
        );
        if (supplier) {
          setSelectedSupplier(supplier);
        }
      }

      if (quotationData.EnquiryId) {
        const enquiry = enquiries.find(
          (e) => e.EnquiryNumber === quotationData.EnquiryId
        );
        if (enquiry) {
          setSelectedEnquiry(enquiry);
        }
      }

      showToast("Quotation data loaded successfully", "success");
    } catch (error) {
      console.error("Error fetching quotation data:", error);
      showToast(`Failed to load quotation: ${error.message}`, "error");
    } finally {
      setIsLoadingQuotation(false);
    }
  };

  // Fetch quotation items for edit mode
  const fetchQuotationItems = async (quotationId) => {
    // Prevent duplicate calls
    if (isLoadingItems || itemsLoaded) {
      console.log("Items already loading or loaded, skipping...");
      return;
    }

    try {
      setIsLoadingItems(true);
      console.log("Fetching items for quotation ID:", quotationId);
      const response = await axios.get(`${api}/items/quotation/${quotationId}`);
      console.log("Items API response:", response.data);

      const items = response.data.data || response.data || [];
      console.log("Extracted items array:", items);

      // If items array is not valid, handle as before
      if (!Array.isArray(items)) {
        console.warn("Items is not an array:", items);
        setTableData([]);
        setItemsLoaded(true);
        return;
      }

      // If items are present and the first item has a Quotation object with ShippingAddress, set it
      if (
        items.length > 0 &&
        items[0].Quotation &&
        items[0].Quotation.ShippingAddress
      ) {
        setShippingAddress(items[0].Quotation.ShippingAddress);
      }

      // Transform items to match table data format with tracking properties
      const transformedItems = items.map((item, index) => {
        console.log(`Transforming item ${index}:`, item);
        return {
          itemName: item.ItemId || "", // In new schema, ItemId serves as the item name/identifier
          itemDescription: item.ItemDescription || "",
          code: item.Code || "",
          qty: item.QuotationQty || 0, // Use QuotationQty from new schema
          units: item.Units || "pcs",
          price: item.UnitRate || 0, // Use UnitRate from new schema
          cgst: item.Tax ? item.Tax.CGST + "%" : "0%", // Get CGST from associated Tax table and add %
          sgst: item.Tax ? item.Tax.SGST + "%" : "0%", // Get SGST from associated Tax table and add %
          isNew: false, // These are existing items from database
          originalIndex: index, // Track original position
          isModified: false,
          dbId: item.ItemId, // Store database ID
          taxId: item.TaxId, // Store the Tax ID for updates
        };
      });

      console.log("Transformed items for table:", transformedItems);
      setTableData(transformedItems);
      setItemsLoaded(true);

      if (transformedItems.length > 0) {
        showToast(
          `Loaded ${transformedItems.length} items for editing`,
          "success"
        );
      } else {
        showToast("No items found for this quotation", "info");
      }
    } catch (error) {
      console.error("Error fetching quotation items:", error);
      if (error.response) {
        console.error("Error response:", error.response.data);
        showToast(
          `Failed to load items: ${
            error.response.data.message || error.message
          }`,
          "error"
        );
      } else {
        console.error("Network or other error:", error.message);
        showToast("Failed to load quotation items", "error");
      }
      // Set empty table on error
      setTableData([]);
      setItemsLoaded(true);
    } finally {
      setIsLoadingItems(false);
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

  // Fetch enquiries from API
  const fetchEnquiries = async () => {
    try {
      const res = await axios.get(api + "/enquiries/all");
      setEnquiries(res.data.data || []);
    } catch (e) {
      console.log("Error fetching enquiries:", e);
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

  useEffect(() => {
    fetchCustomers();
    fetchSuppliers();
    fetchEnquiries();
  }, []);

  // Separate useEffect to handle quotation data loading after all reference data is loaded
  useEffect(() => {
    const loadQuotationData = async () => {
      // Check if quotation data was passed from QuotationsOverview for edit mode
      if (location.state && location.state.quotationData) {
        console.log(
          "Edit mode - received quotation data:",
          location.state.quotationData
        );
        const quotationData = location.state.quotationData;

        // Wait for reference data to be loaded before processing quotation data
        if (customers.length > 0 && suppliers.length > 0) {
          console.log("Reference data loaded, processing quotation data...");
          console.log("Available customers:", customers.length);
          console.log("Available suppliers:", suppliers.length);
          console.log("Available enquiries:", enquiries.length);

          // Only process if we haven't already set the quotation ID (prevent multiple loads)
          if (!quotationId || quotationId !== quotationData.QId) {
            // Populate form with quotation data
            setQuotationId(quotationData.QId);
            setOriginalQuotationId(quotationData.QId);
            setQuotationDate(
              quotationData.CreatedAt
                ? new Date(quotationData.CreatedAt).toISOString().split("T")[0]
                : ""
            );
            setComments(quotationData.Comments || "");
            setEmailRecipients(quotationData.EmailRecipient || "");
            setAttachments(quotationData.Attachments || "");
            setSignature(quotationData.Signature || "");

            // Set selected customer, supplier, and enquiry
            // Handle both scenarios: direct objects or IDs that need to be resolved
            if (quotationData.Customer) {
              // If customer object is already populated
              console.log(
                "Using populated customer object:",
                quotationData.Customer
              );
              setSelectedCustomer(quotationData.Customer);
            } else if (quotationData.CustomerId) {
              // If only customer ID is provided, find the customer object
              console.log(
                "Looking for customer with ID:",
                quotationData.CustomerId
              );
              const customer = customers.find(
                (c) => c.CustomerId === quotationData.CustomerId
              );
              if (customer) {
                console.log("Found customer:", customer);
                setSelectedCustomer(customer);
              } else {
                console.warn(
                  "Customer not found for ID:",
                  quotationData.CustomerId
                );
              }
            }

            if (quotationData.Supplier) {
              // If supplier object is already populated
              console.log(
                "Using populated supplier object:",
                quotationData.Supplier
              );
              setSelectedSupplier(quotationData.Supplier);
            } else if (quotationData.SupplierId) {
              // If only supplier ID is provided, find the supplier object
              console.log(
                "Looking for supplier with ID:",
                quotationData.SupplierId
              );
              const supplier = suppliers.find(
                (s) => s.SupplierId === quotationData.SupplierId
              );
              if (supplier) {
                console.log("Found supplier:", supplier);
                setSelectedSupplier(supplier);
              } else {
                console.warn(
                  "Supplier not found for ID:",
                  quotationData.SupplierId
                );
              }
            }

            if (quotationData.Enquiry) {
              // If enquiry object is already populated
              console.log(
                "Using populated enquiry object:",
                quotationData.Enquiry
              );
              setSelectedEnquiry(quotationData.Enquiry);
            } else if (quotationData.EnquiryId && enquiries.length > 0) {
              // If only enquiry ID is provided, find the enquiry object
              console.log(
                "Looking for enquiry with ID:",
                quotationData.EnquiryId
              );
              const enquiry = enquiries.find(
                (e) => e.EnquiryNumber === quotationData.EnquiryId
              );
              if (enquiry) {
                console.log("Found enquiry:", enquiry);
                setSelectedEnquiry(enquiry);
              } else {
                console.warn(
                  "Enquiry not found for ID:",
                  quotationData.EnquiryId
                );
              }
            }

            // Fetch and set table data (items) for this quotation - only once
            console.log(
              "About to fetch items for quotation:",
              quotationData.QId
            );
            if (quotationData.QId && !itemsLoaded && !isLoadingItems) {
              fetchQuotationItems(quotationData.QId);
            } else if (!quotationData.QId) {
              console.warn("No quotation ID found for fetching items");
              setTableData([]);
            } else {
              console.log("Items already loaded or loading, skipping fetch");
            }

            showToast("Quotation data loaded for editing", "success");
          } else {
            console.log("Quotation data already loaded, skipping...");
          }
        } else {
          console.log("Reference data not yet loaded, waiting...");
        }
      } else if (location.state && location.state.quotationId) {
        // Alternative: if only quotation ID is passed, fetch quotation data
        console.log("Fetching quotation by ID:", location.state.quotationId);
        if (customers.length > 0 && suppliers.length > 0 && !quotationId) {
          await fetchQuotationData(location.state.quotationId);
          if (!itemsLoaded && !isLoadingItems) {
            await fetchQuotationItems(location.state.quotationId);
          }
        }
      }
    };

    loadQuotationData();
  }, [location.state, customers, suppliers, enquiries]);

  const printRef = React.useRef(null);

  const handlePDF = () => {
    setIsPDFModalVisible(true);
  };

  // Function to download PDF from the PDFTemplate in the modal
  const handleDownloadPDF = async () => {
    const pdfElement = document.getElementById("pdf-template-content");
    if (!pdfElement) {
      alert("PDF template not found. Please try again.");
      return;
    }

    try {
      const canvas = await html2canvas(pdfElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // A4 dimensions in mm
      const pdfWidth = 210;
      const pdfHeight = 297;

      // Calculate the ratio to fit the image in A4
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const scaledWidth = imgWidth * ratio;
      const scaledHeight = imgHeight * ratio;

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      pdf.addImage(imgData, "PNG", 0, 0, scaledWidth, scaledHeight);
      pdf.save("quotation.pdf");
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Error generating PDF. Please try again.");
    }
  };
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
          backgroundColor: "rgb(12, 99, 127)",
          height: "50px",
        }}
      >
        <Files size={"30px"} color="white"></Files>
        <h4 style={{ color: "white" }}>Edit Quotation</h4>
      </div>
      <div
        style={{
          paddingTop: "10px",
          paddingBottom: "2px",
          //   paddingLeft: "20px",
          //   paddingRight: "20px",
          //   backgroundColor: "gray",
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
          height={200}
          header="Billing address"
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
                    // padding: "12px",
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

                <div style={{ marginBottom: "8px" }}></div>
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
            {/* Quotation ID Field */}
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
                Quotation ID <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <input
                type="text"
                value={quotationId}
                onChange={(e) => setQuotationId(e.target.value)}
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
                placeholder="Enter quotation ID"
                readOnly="true"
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
                Quotation Date <span style={{ color: "#dc3545" }}>*</span>
              </label>
              <input
                type="date"
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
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

            {/* Enquiry Reference Dropdown */}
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
                Enquiry Reference
              </label>
              <select
                value={selectedEnquiry ? selectedEnquiry.EnquiryNumber : ""}
                onChange={(e) => {
                  const enquiryNumber = e.target.value;
                  const enquiry = enquiries.find(
                    (enq) =>
                      enq.EnquiryNumber &&
                      enq.EnquiryNumber.toString() === enquiryNumber
                  );
                  setSelectedEnquiry(enquiry || null);
                }}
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
              >
                <option value="">Select an enquiry (optional)</option>
                {enquiries.length > 0 ? (
                  enquiries.map((enquiry) => (
                    <option
                      key={enquiry.EnquiryNumber}
                      value={enquiry.EnquiryNumber}
                    >
                      {enquiry.EnquiryNumber} -{" "}
                      {enquiry.ProductDescription || "No Description"}
                      {enquiry.Customer &&
                        enquiry.Customer.CustomerName &&
                        ` (${enquiry.Customer.CustomerName})`}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    No enquiries available
                  </option>
                )}
              </select>
              {selectedEnquiry && (
                <div
                  style={{
                    fontSize: "12px",
                    color: "#6c757d",
                    marginTop: "4px",
                    fontStyle: "italic",
                  }}
                >
                  Selected:{" "}
                  {selectedEnquiry.ProductDescription || "No Description"}
                  {selectedEnquiry.Customer &&
                    selectedEnquiry.Customer.CustomerName &&
                    ` - ${selectedEnquiry.Customer.CustomerName}`}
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
        <Card
          height={200}
          header="Shipping Address"
          gridColumn="2 / 2"
          gridRow="2 / 2"
        >
          <textarea
            value={shippingAddress}
            onChange={(e) => setShippingAddress(e.target.value)}
            style={{
              height: "100%",
              width: "100%",
              resize: "none",
            }}
          ></textarea>
        </Card>
      </div>
      <div style={{}}>
        {isLoadingItems ? (
          <div style={{ padding: "20px", textAlign: "center" }}>
            <div>Loading quotation items...</div>
          </div>
        ) : (
          <Table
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
          {/* <TabButton title="Extra Charges" /> */}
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
            // backgroundColor: "black",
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
              minHeight: "350px",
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
              Quotation Summary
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
                  Total (after tax):
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ {calculateTotalAfterTax()}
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

              {/* <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  marginTop: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "16px",
                    color: "#6c757d",
                    fontWeight: "500",
                  }}
                >
                  Advance To Pay:
                </span>
                <span
                  style={{
                    fontSize: "16px",
                    color: "#495057",
                    fontWeight: "600",
                  }}
                >
                  ₹ 0.00
                </span>
              </div> */}
            </div>
          </div>
          <div>
            {termsIsVisible && (
              <Card
                header="Terms & Condition"
                // gridColumnStart="1"
                // gridColumnEnd="3"
              >
                <p>
                  a. Price basis: Ex-works VEAPL Bengaluru
                  <br />
                  b. Production lead time: 10 Working days from date of receipt
                  of Purchase order along with material & necessary documents.{" "}
                  <br />
                  c. Payment terms:100% Against Delivery. <br />
                  d. Taxes: GST @18% Extra <br />
                  e. Quotation validity: 15 days <br />
                  f. Process:
                  <br />
                  g. All materials for the assembly should be provided by
                  <br />
                  h. Any change in assembly procedure shall result into revision
                  in quotation. i. Packaging: carton box, worthy for surface
                  transport.
                  <br />
                  j. Above quotations are based on current understanding of the
                  processes and information available. <br />
                  k. Order to be placed on Velankani information systems private
                  limited 01, 138 And 144/2, Rajapura Village, Jigani Hobli,
                  Anekal Taluk, Bengaluru Urban, Karnataka, 560105.
                </p>
              </Card>
            )}
          </div>
        </div>
      </div>
      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
          padding: "10px",
        }}
      >
        <button
          type="button"
          className="btn btn-primary"
          style={{ padding: "10px", width: "150px" }}
          onClick={saveQuotationToDatabase}
          disabled={isSaving}
        >
          {isSaving ? "Updating..." : "Update Quotation"}
        </button>
        {/* <div style={{ width: "20px" }}></div>
        <button
          type="button"
          className="btn btn-secondary"
          style={{ padding: "10px" }}
          onClick={handlePDF}
        >
          Test
        </button> */}
      </div>

      {/* Customer Selection Modal - Controlled by card's edit button */}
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
                <Users size={20} style={{ marginRight: 8, color: "#1890ff" }} />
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

      {/* Supplier Selection Modal - Controlled by card's edit button */}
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
                <Truck size={20} style={{ marginRight: 8, color: "#1890ff" }} />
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

      {/* PDF Template Modal */}
      {isPDFModalVisible && (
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
          onClick={() => setIsPDFModalVisible(false)}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "8px",
              width: "90vw",
              height: "90vh",
              overflow: "auto",
              position: "relative",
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
                position: "sticky",
                top: 0,
                backgroundColor: "white",
                zIndex: 1,
              }}
            >
              <div style={{ display: "flex", alignItems: "center" }}>
                <Files size={20} style={{ marginRight: 8, color: "#1890ff" }} />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  PDF Preview
                </span>
                <div style={{ paddingLeft: "10px" }}>
                  <button
                    onClick={handleDownloadPDF}
                    style={{
                      background: "#1890ff",
                      border: "none",
                      borderRadius: "4px",
                      padding: "8px 12px",
                      color: "white",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    <Download size={15} />
                    Download PDF
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsPDFModalVisible(false)}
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
            <div style={{ padding: "16px 24px" }} id="pdf-template-content">
              <div>
                <PDFTemplate
                  selectedCustomer={selectedCustomer}
                  selectedSupplier={selectedSupplier}
                  selectedEnquiry={selectedEnquiry}
                  quotationId={quotationId}
                  quotationDate={quotationDate}
                  tableData={tableData}
                  calculateTotalBeforeTax={calculateTotalBeforeTax}
                  calculateTotalTax={calculateTotalTax}
                  calculateTotalAfterTax={calculateTotalAfterTax}
                  comments={comments}
                  emailRecipients={emailRecipients}
                  attachments={attachments}
                  signature={signature}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditQuotation;
