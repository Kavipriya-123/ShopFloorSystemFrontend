import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Form,
  Button,
  Container,
  Card,
  Row,
  Col,
  Spinner,
} from "react-bootstrap";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as XLSX from "xlsx";

function NewAssemblyBOM() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    BOMId: "", // Auto generated
    ProductId: "",
    CustomerId: "",
    BOM: null, // File storage
  });
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [parsedBOMData, setParsedBOMData] = useState(null);

  // Excel cell mapping - you can modify these to specify exact cells
  const excelCellMapping = {
    DocNo: "N1", // Document Number from cell A1
    RevNo: "N2", // Revision Number from cell B1
    RevDate: "N3", // Revision Date from cell C1
    PreparedBy: "D23", // Prepared By from cell D1
    CheckedBy: "D24", // Checked By from cell E1
    ApprovedBy: "D25", // Approved By from cell F1
  };

  // Toast configuration - same as enquiry system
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

  useEffect(() => {
    // Fetch products from products table
    axios
      .get("http://localhost:8090/products/all")
      .then((res) => {
        const productsData = res.data?.data || res.data || [];
        console.log("Products fetched:", productsData); // Debug log
        setProducts(productsData);
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        setProducts([]);
        showToast("Failed to fetch products", "error");
      });

    // Fetch customers from customers table
    axios
      .get("http://localhost:8090/customers/all")
      .then((res) => {
        const customersData = res.data?.data || res.data || [];
        console.log("Customers fetched:", customersData); // Debug log
        setCustomers(customersData);
      })
      .catch((err) => {
        console.error("Error fetching customers:", err);
        setCustomers([]);
        showToast("Failed to fetch customers", "error");
      });
  }, []);

  // Function to parse Excel data from specific cells
  const parseBOMData = (workbook) => {
    try {
      // Get first worksheet
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];

      // Extract data from specific cells
      let revDate = worksheet[excelCellMapping.RevDate]?.v;

      // Handle different date formats
      if (revDate) {
        if (typeof revDate === "number") {
          // Excel date serial number
          const excelDate = new Date((revDate - 25569) * 86400 * 1000);
          revDate = excelDate.toISOString().split("T")[0];
        } else if (typeof revDate === "string") {
          // Try to parse string date
          const parsedDate = new Date(revDate);
          if (!isNaN(parsedDate.getTime())) {
            revDate = parsedDate.toISOString().split("T")[0];
          } else {
            revDate = new Date().toISOString().split("T")[0];
          }
        } else if (revDate instanceof Date) {
          // Already a Date object
          revDate = revDate.toISOString().split("T")[0];
        } else {
          // Invalid date, use current date
          revDate = new Date().toISOString().split("T")[0];
        }
      } else {
        // No date found, use current date
        revDate = new Date().toISOString().split("T")[0];
      }

      const extractedData = {
        DocNo: worksheet[excelCellMapping.DocNo]?.v || `DOC-${Date.now()}`,
        RevNo: worksheet[excelCellMapping.RevNo]?.v || 1,
        RevDate: revDate,
        PreparedBy: worksheet[excelCellMapping.PreparedBy]?.v || 1,
        CheckedBy: worksheet[excelCellMapping.CheckedBy]?.v || 1,
        ApprovedBy: worksheet[excelCellMapping.ApprovedBy]?.v || 1,
      };

      console.log("Parsed BOM data from Excel:", extractedData);
      console.log("Cell mapping used:", excelCellMapping);

      setParsedBOMData(extractedData);
      showToast("Excel file parsed successfully", "success");
    } catch (error) {
      console.error("Error parsing Excel data:", error);
      showToast("Error parsing Excel file", "error");
      setParsedBOMData(null);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    if (type === "file" && files[0]) {
      const file = files[0];

      // Read the Excel file
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });

          // Parse BOM data from specific cells
          parseBOMData(workbook);
        } catch (error) {
          console.error("Error reading Excel file:", error);
          showToast("Error reading Excel file", "error");
        }
      };
      reader.readAsArrayBuffer(file);

      setFormData((prev) => ({
        ...prev,
        [name]: file,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const bomData = {
        CustomerId: parseInt(formData.CustomerId),
        ProductId: parseInt(formData.ProductId),
        // Use parsed data if available, otherwise use defaults
        DocNo: parsedBOMData?.DocNo || `DOC-${Date.now()}`,
        RevNo: parsedBOMData?.RevNo || 1,
        RevDate:
          parsedBOMData?.RevDate || new Date().toISOString().split("T")[0],
        PreparedBy: parsedBOMData?.PreparedBy || 1,
        CheckedBy: parsedBOMData?.CheckedBy || 1,
        ApprovedBy: parsedBOMData?.ApprovedBy || 1,
      };

      // Send only JSON data, no file upload
      await axios.post("http://localhost:8090/assemblyboms/create", bomData, {
        headers: { "Content-Type": "application/json" },
      });

      // Reset form on success
      setFormData({ BOMId: "", ProductId: "", CustomerId: "", BOM: null });
      setParsedBOMData(null);
      showToast("Assembly BOM created successfully");

      // Navigate to BOM overview after successful creation
      setTimeout(() => {
        navigate("/BOM/overview");
      }, 1500); // Wait 1.5 seconds to show the success toast
    } catch (err) {
      console.error("Error creating BOM:", err);
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        "Failed to create Assembly BOM";
      showToast(errorMsg, "error");
    }
    setSubmitting(false);
  };

  return (
    <div
      style={{
        background: "#f1f1f1ff",
        minHeight: "100vh",
        paddingTop: 90,
      }}
    >
      <Container>
        <Card
          style={{
            maxWidth: 600,
            margin: "0 auto",
            borderRadius: 12,
            boxShadow: "0 2px 16px #ffffffff",
            padding: 32,
          }}
        >
          <Card.Body>
            <h2
              className="mb-4 text-center"
              style={{ color: "#1d1d1d", fontWeight: 600 }}
            >
              Create New Assembly BOM
            </h2>
            <Form onSubmit={handleSubmit}>
              <Form.Group controlId="formBOMId" className="mb-3">
                <Form.Label>BOM ID</Form.Label>
                <Form.Control
                  type="text"
                  name="BOMId"
                  value={formData.BOMId}
                  placeholder="Auto-generated"
                  disabled
                  style={{ background: "#f5f5f5", fontWeight: 500 }}
                />
              </Form.Group>
              <Row>
                <Col md={6} className="mb-3">
                  <Form.Group controlId="formProduct">
                    <Form.Label>Product</Form.Label>
                    <Form.Select
                      name="ProductId"
                      value={formData.ProductId}
                      onChange={handleChange}
                      required
                      style={{ background: "#f5f7fa" }}
                    >
                      <option value="" disabled hidden>
                        {products.length === 0
                          ? "No products available"
                          : "Choose product"}
                      </option>
                      {products.length > 0
                        ? products.map((p) => (
                            <option key={p.ProductId} value={p.ProductId}>
                              {p.Name}
                            </option>
                          ))
                        : null}
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6} className="mb-3">
                  <Form.Group controlId="formCustomer">
                    <Form.Label>Customer</Form.Label>
                    <Form.Select
                      name="CustomerId"
                      value={formData.CustomerId}
                      onChange={handleChange}
                      required
                      style={{ background: "#f5f7fa" }}
                    >
                      <option value="" disabled hidden>
                        {customers.length === 0
                          ? "No customers available"
                          : "Choose customer"}
                      </option>
                      {customers.length > 0
                        ? customers.map((c) => (
                            <option
                              key={c.CustomerId || c.id}
                              value={c.CustomerId || c.id}
                            >
                              {c.CustomerName || c.name}
                            </option>
                          ))
                        : null}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>
              <Form.Group controlId="formBOMFile" className="mb-4">
                <Form.Label>Upload BOM</Form.Label>
                <Form.Control
                  type="file"
                  name="BOM"
                  accept=".xls,.xlsx,.csv"
                  onChange={handleChange}
                  style={{ background: "#f3f3f3ff" }}
                />
              </Form.Group>
              <div className="d-grid">
                <Button
                  variant="primary"
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  style={{
                    background: "#1890ff",
                    borderColor: "#1890ff",
                    fontWeight: 600,
                  }}
                >
                  {submitting ? (
                    <Spinner animation="border" size="sm" />
                  ) : (
                    "Create BOM"
                  )}
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
      </Container>
      <ToastContainer />
    </div>
  );
}

export default NewAssemblyBOM;
