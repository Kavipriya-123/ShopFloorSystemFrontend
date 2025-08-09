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
import dayjs from "dayjs";

function NewMBOM() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    MBOMId: "",
    AssemblyBOMId: "",
    ProductId: "",
    CustomerId: "",
    MBOMFile: null,
  });
  const [assemblyBoms, setAssemblyBoms] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  const showToast = (message, type = "success") => {
    toast[type](message, { position: "bottom-right", autoClose: 3000 });
  };

  useEffect(() => {
    axios.get("http://localhost:8090/assemblyboms/all").then((res) => setAssemblyBoms(res.data.data || [])).catch(()=>setAssemblyBoms([]));
    axios.get("http://localhost:8090/products/all").then((res) => setProducts(res.data.data || [])).catch(()=>setProducts([]));
    axios.get("http://localhost:8090/customers/all").then((res) => setCustomers(res.data.data || [])).catch(()=>setCustomers([]));
  }, []);

  // basic file parsing placeholder (you can reuse XLSX logic from Assembly)
  const handleFile = (file) => {
    // If you want to parse the file, reuse your XLSX logic here.
    setParsedData(null);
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
      const payload = {
        AssemblyBOMId: parseInt(formData.AssemblyBOMId),
        CustomerId: parseInt(formData.CustomerId),
        ProductId: parseInt(formData.ProductId),
        DocNo: parsedData?.DocNo || `MBOM-${Date.now()}`,
        RevNo: parsedData?.RevNo || 1,
        RevDate: parsedData?.RevDate || dayjs().toISOString(),
        PreparedBy: parsedData?.PreparedBy || 1,
        CheckedBy: parsedData?.CheckedBy || 1,
        ApprovedBy: parsedData?.ApprovedBy || 1,
      };

      await axios.post("http://localhost:8090/mboms/create", payload, { headers: { "Content-Type": "application/json" } });
      showToast("MBOM created successfully");
      setTimeout(() => navigate("/MBOM/overview"), 1200);
    } catch (err) {
      console.error("Error creating MBOM:", err);
      showToast(err.response?.data?.message || "Failed to create MBOM", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ background: "#f1f1f1", minHeight: "100vh", paddingTop: 90 }}>
      <Container>
        <Card style={{ maxWidth: 700, margin: "0 auto", borderRadius: 12, padding: 24 }}>
          <Card.Body>
            <h2 className="mb-4 text-center" style={{ color: "#1d1d1d", fontWeight: 600 }}>
              Create New MBOM
            </h2>
            <Form onSubmit={handleSubmit}>
              <Form.Group controlId="formMBOMId" className="mb-3">
                <Form.Label>MBOM ID</Form.Label>
                <Form.Control type="text" name="MBOMId" value={formData.MBOMId} placeholder="Auto-generated" disabled />
              </Form.Group>

              <Row>
                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Assembly BOM</Form.Label>
                    <Form.Select name="AssemblyBOMId" value={formData.AssemblyBOMId} onChange={handleChange} required>
                      <option value="">Select Assembly BOM</option>
                      {assemblyBoms.map(a => <option key={a.BOMId} value={a.BOMId}>{a.DocNo} - {a.BOMId}</option>)}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Product</Form.Label>
                    <Form.Select name="ProductId" value={formData.ProductId} onChange={handleChange} required>
                      <option value="">Select Product</option>
                      {products.map(p => <option key={p.ProductId} value={p.ProductId}>{p.Name}</option>)}
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Customer</Form.Label>
                    <Form.Select name="CustomerId" value={formData.CustomerId} onChange={handleChange} required>
                      <option value="">Select Customer</option>
                      {customers.map(c => <option key={c.CustomerId} value={c.CustomerId}>{c.CustomerName}</option>)}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col md={6} className="mb-3">
                  <Form.Group>
                    <Form.Label>Upload MBOM (optional)</Form.Label>
                    <Form.Control type="file" name="MBOMFile" accept=".xls,.xlsx,.csv" onChange={handleChange} />
                  </Form.Group>
                </Col>
              </Row>

              <div className="d-grid">
                <Button variant="primary" type="submit" size="lg" disabled={submitting}>
                  {submitting ? <Spinner animation="border" size="sm" /> : "Create MBOM"}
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
