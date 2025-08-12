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
  Table,
} from "react-bootstrap";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as XLSX from "xlsx";
import dayjs from "dayjs";

function NewMBOM() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    AssemblyBOMId: "",
    ProductId: "",
    CustomerId: "",
    MBOMFile: null,
  });
  const [assemblyBoms, setAssemblyBoms] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [parsedData, setParsedData] = useState(null);
  const [parsedParts, setParsedParts] = useState([]);

  // Excel cell mapping for MBOM header data (sheet 3)
  const excelCellMapping = {
    DocNo: "N1",       // Document Number (cell N1)
    RevNo: "N2",       // Revision Number (cell N2)
    RevDate: "N3",     // Revision Date (cell N3)
    PreparedBy: "C24", // Prepared By (cell C24)
    ApprovedBy: "C25", // Approved By (cell C25)
  };

  const showToast = (message, type = "success") => {
    toast[type](message, { 
      position: "bottom-right", 
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
    });
  };

  useEffect(() => {
    // Fetch all required data
    const fetchData = async () => {
      try {
        const [assemblyRes, productRes, customerRes, employeeRes] = await Promise.all([
          axios.get("http://localhost:8090/assemblyboms/all"),
          axios.get("http://localhost:8090/products/all"),
          axios.get("http://localhost:8090/customers/all"),
          axios.get("http://localhost:8090/employee/all"),
        ]);

        setAssemblyBoms(assemblyRes.data.data || []);
        setProducts(productRes.data.data || []);
        setCustomers(customerRes.data.data || []);
        setEmployees(employeeRes.data.data || []);
      } catch (error) {
        showToast("Failed to fetch initial data", "error");
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const parseExcelData = (workbook) => {
    try {
      // Get the BOM (2) sheet (third sheet)
      const bomSheet = workbook.Sheets[workbook.SheetNames[2]];
      const jsonData = XLSX.utils.sheet_to_json(bomSheet, { header: 1 });
      
      // Parse header data
      let revDate = bomSheet[excelCellMapping.RevDate]?.v;
      
      // Handle date formats
      if (revDate) {
        if (typeof revDate === "number") {
          const excelDate = new Date((revDate - 25569) * 86400 * 1000);
          revDate = excelDate.toISOString();
        } else if (typeof revDate === "string") {
          const parsedDate = new Date(revDate);
          revDate = !isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : new Date().toISOString();
        } else {
          revDate = new Date().toISOString();
        }
      } else {
        revDate = new Date().toISOString();
      }

      // Find employee IDs by name
      const preparedByName = bomSheet[excelCellMapping.PreparedBy]?.v || "";
      const approvedByName = bomSheet[excelCellMapping.ApprovedBy]?.v || "";
      
      const preparedByEmployee = employees.find(e => 
        e.Name?.includes(preparedByName) || 
        e.EmployeeName?.includes(preparedByName)
      );
      const approvedByEmployee = employees.find(e => 
        e.Name?.includes(approvedByName) || 
        e.EmployeeName?.includes(approvedByName)
      );

      const extractedHeaderData = {
        DocNo: bomSheet[excelCellMapping.DocNo]?.v || `MBOM-${Date.now()}`,
        RevNo: bomSheet[excelCellMapping.RevNo]?.v || 1,
        RevDate: revDate,
        PreparedBy: preparedByEmployee?.EmployeesId || 1,
        ApprovedBy: approvedByEmployee?.EmployeesId || 1,
      };

      // Parse parts data (rows 8-22)
      const partsData = [];
      for (let i = 7; i < 22; i++) {
        const row = jsonData[i];
        if (!row || row.length === 0 || !row[0]) continue;
        
        partsData.push({
          SlNo: row[0] || i - 6,
          DrawingPartNo: row[1] || '',
          Description: row[3] || '',
          QtyAsly: row[4] || 1,
          UOM: row[5] || 'EA',
          MatSpecic: row[6] || '',
          MaterialSizeMM: row[7] || '',
          FinishMat: row[9] || '',
          CATCode: row[12] || '',
          WeightInKg: row[13] || 0,
          Remarks: row[14] || '',
        });
      }

      setParsedData(extractedHeaderData);
      setParsedParts(partsData);
      showToast("Excel file parsed successfully", "success");
    } catch (error) {
      console.error("Error parsing Excel file:", error);
      showToast("Error parsing Excel file", "error");
      setParsedData(null);
      setParsedParts([]);
    }
  };

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        parseExcelData(workbook);
      } catch (error) {
        console.error("Error reading Excel file:", error);
        showToast("Error reading Excel file", "error");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === "file" && files[0]) {
      const file = files[0];
      handleFile(file);
      setFormData((prev) => ({ ...prev, [name]: file }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // Validate required fields
      if (!formData.AssemblyBOMId || !formData.ProductId || !formData.CustomerId) {
        throw new Error("Please fill all required fields");
      }

      const payload = {
        mbomData: {
          AssemblyBOMId: parseInt(formData.AssemblyBOMId),
          CustomerId: parseInt(formData.CustomerId),
          ProductId: parseInt(formData.ProductId),
          DocNo: parsedData?.DocNo || `MBOM-${Date.now()}`,
          RevNo: parsedData?.RevNo || 1,
          RevDate: parsedData?.RevDate || dayjs().toISOString(),
          PreparedBy: parsedData?.PreparedBy || 1,
          ApprovedBy: parsedData?.ApprovedBy || 1,
        },
        parts: parsedParts
      };

      await axios.post("http://localhost:8090/mboms/create", payload, { 
        headers: { "Content-Type": "application/json" } 
      });
      
      showToast("MBOM created successfully");
      setTimeout(() => navigate("/MBOM/overview"), 1200);
    } catch (err) {
      console.error("Error creating MBOM:", err);
      showToast(err.response?.data?.message || err.message || "Failed to create MBOM", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: "#f1f1f1", minHeight: "100vh", paddingTop: 90 }}>
      <Container>
        <Card style={{ 
          maxWidth: 800, 
          margin: "0 auto", 
          borderRadius: 12, 
          padding: 24,
          boxShadow: "0 2px 16px rgba(0,0,0,0.1)"
        }}>
          <Card.Body>
            <h2 className="mb-4 text-center" style={{ color: "#1d1d1d", fontWeight: 600 }}>
              Create New MBOM
            </h2>
            <Form onSubmit={handleSubmit}>
              <Row>
                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Assembly BOM *</Form.Label>
                    <Form.Select 
                      name="AssemblyBOMId" 
                      value={formData.AssemblyBOMId} 
                      onChange={handleChange} 
                      required
                      style={{ background: "#f5f7fa" }}
                    >
                      <option value="">Select Assembly BOM</option>
                      {assemblyBoms.map(a => (
                        <option key={a.BOMId} value={a.BOMId}>
                          {a.DocNo} - {a.BOMId}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Product *</Form.Label>
                    <Form.Select 
                      name="ProductId" 
                      value={formData.ProductId} 
                      onChange={handleChange} 
                      required
                      style={{ background: "#f5f7fa" }}
                    >
                      <option value="">Select Product</option>
                      {products.map(p => (
                        <option key={p.ProductId} value={p.ProductId}>
                          {p.Name}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Customer *</Form.Label>
                    <Form.Select 
                      name="CustomerId" 
                      value={formData.CustomerId} 
                      onChange={handleChange} 
                      required
                      style={{ background: "#f5f7fa" }}
                    >
                      <option value="">Select Customer</option>
                      {customers.map(c => (
                        <option key={c.CustomerId} value={c.CustomerId}>
                          {c.CustomerName}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Upload MBOM (Excel)</Form.Label>
                    <Form.Control 
                      type="file" 
                      name="MBOMFile" 
                      accept=".xls,.xlsx" 
                      onChange={handleChange} 
                      style={{ background: "#f3f3f3" }}
                    />
                    <Form.Text className="text-muted">
                      Upload the MBOM Excel file (Sheet 3) to auto-fill details
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>

              {parsedData && (
                <Card className="mb-4" style={{ background: "#f8f9fa" }}>
                  <Card.Body>
                    <Card.Title>Parsed MBOM Details</Card.Title>
                    <Row>
                      <Col md={4}>
                        <p><strong>Doc No:</strong> {parsedData.DocNo}</p>
                      </Col>
                      <Col md={4}>
                        <p><strong>Rev No:</strong> {parsedData.RevNo}</p>
                      </Col>
                      <Col md={4}>
                        <p><strong>Rev Date:</strong> {dayjs(parsedData.RevDate).format("DD/MM/YYYY")}</p>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              )}

              {parsedParts.length > 0 && (
                <Card className="mb-4" style={{ background: "#f8f9fa" }}>
                  <Card.Body>
                    <Card.Title>Parts List ({parsedParts.length} items)</Card.Title>
                    <div style={{ maxHeight: "300px", overflow: "auto" }}>
                      <Table striped bordered hover size="sm">
                        <thead>
                          <tr>
                            <th>Sl No</th>
                            <th>Part No</th>
                            <th>Description</th>
                            <th>Qty</th>
                            <th>UOM</th>
                          </tr>
                        </thead>
                        <tbody>
                          {parsedParts.map((part, index) => (
                            <tr key={index}>
                              <td>{part.SlNo}</td>
                              <td>{part.DrawingPartNo}</td>
                              <td>{part.Description}</td>
                              <td>{part.QtyAsly}</td>
                              <td>{part.UOM}</td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                    </div>
                  </Card.Body>
                </Card>
              )}

              <div className="d-grid">
                <Button 
                  variant="primary" 
                  type="submit" 
                  size="lg" 
                  disabled={submitting}
                  style={{
                    backgroundColor: "#1890ff",
                    borderColor: "#1890ff",
                    fontWeight: 600
                  }}
                >
                  {submitting ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Creating...
                    </>
                  ) : (
                    "Create MBOM"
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

export default NewMBOM;