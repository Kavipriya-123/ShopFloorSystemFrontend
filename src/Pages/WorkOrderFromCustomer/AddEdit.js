import React, { useState, useEffect } from "react";
import {
  ShoppingCartOutlined,
  UserOutlined,
  ShopOutlined,
  FileTextOutlined,
  DollarOutlined,
  EditOutlined,
  PlusOutlined,
  MailOutlined,
  PaperClipOutlined,
  FileDoneOutlined,
  CheckSquareOutlined,
} from "@ant-design/icons";
import {
  Card,
  Row,
  Col,
  Button,
  Input,
  Select,
  DatePicker,
  Form,
  Typography,
  Tabs,
  Upload,
  message,
  Modal,
} from "antd";
import dayjs from "dayjs";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLocation, useNavigate } from "react-router-dom";
import CustomerSupplierListModal from "./CustomerSupplierModal.js.js";

const { Option } = Select;
const { TextArea } = Input;
const { Title, Text } = Typography;

const API = "http://localhost:8090";

const WorkOrderFromCustomerAddEdit = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // Data
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [quotations, setQuotations] = useState([]);

  // Selection
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedQuotation, setSelectedQuotation] = useState(null);

  // Modal
  const [customerModalVisible, setCustomerModalVisible] = useState(false);
  const [supplierModalVisible, setSupplierModalVisible] = useState(false);

  // UI/State
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [workOrderId, setWorkOrderId] = useState("");
  const [workOrderData, setWorkOrderData] = useState(null);

  // Tab states
  const [activeTab, setActiveTab] = useState("comments");

  // Toast
  const showToast = (msg, type = "success") =>
    toast[type](msg, { position: "bottom-right", autoClose: 3000 });

  // Fetch master data
  useEffect(() => {
    (async () => {
      try {
        const [c, s, q] = await Promise.all([
          axios.get(API + "/customers/all"),
          axios.get(API + "/supplier/all"),
          axios.get(API + "/quotations/all"),
        ]);
        setCustomers(c.data.data || []);
        setSuppliers(s.data.data || []);
        setQuotations(q.data.data || []);
      } catch (err) {
        showToast("Failed to load data", "error");
      }
    })();
  }, []);

  // Generate next WO ID
  useEffect(() => {
  const generateNextWorkOrderId = async () => {
    try {
      const res = await axios.get(API + "/workordersfromcustomer/all");
      const workOrders = res.data.data || [];

      const date = new Date();
      const currentYear = date.getFullYear().toString().slice(-2); // e.g., "25"
      const nextYear = (date.getFullYear() + 1).toString().slice(-2); // e.g., "26"
      const month = (date.getMonth() + 1).toString().padStart(2, "0"); // e.g., "09"

      // New prefix format: WOFC{YY}{YY+1}{MM}
      const prefix = `WOFC${currentYear}${nextYear}${month}`;

      // Filter existing work orders for this prefix
      const filtered = workOrders.filter(
        (wo) => wo.WorkOrderId && wo.WorkOrderId.startsWith(prefix)
      );

      let nextNum = 1;
      if (filtered.length) {
        const nums = filtered.map((wo) =>
          parseInt(wo.WorkOrderId.substring(prefix.length), 10)
        );
        nextNum = Math.max(...nums) + 1;
      }

      // Final WorkOrderId
      console.log("Generated WorkOrderId:", `${prefix}${nextNum.toString().padStart(3, "0")}`);
      setWorkOrderId(`${prefix}${nextNum.toString().padStart(3, "0")}`);
    } catch (err) {
      const fallbackPrefix = `WOFC${dayjs().format("YY")}${(parseInt(dayjs().format("YY")) + 1)
        .toString()
        .padStart(2, "0")}${dayjs().format("MM")}`;
      console.error("Error generating WorkOrderId:", err);
      setWorkOrderId(fallbackPrefix + "001");
    }
  };

  if (!location?.state?.workOrderData) generateNextWorkOrderId();
}, [location?.state?.workOrderData]);

useEffect(() => {
  if (workOrderId) {
    form.setFieldsValue({ WorkOrderId: workOrderId });
  }
}, [workOrderId, form]);


  // Handle edit/init
  useEffect(() => {
    if (location.state) {
      if (location.state.workOrderData) {
        setIsEditMode(true);
        setWorkOrderData(location.state.workOrderData);
        const data = location.state.workOrderData;
        setSelectedCustomer(data.Customer);
        setSelectedSupplier(data.Supplier);
        setSelectedQuotation(
          quotations.find((q) => q.QId === data.QuotationId) ||
            quotations.find((q) => q.QuotationId === data.QuotationId)
        );
        form.setFieldsValue({
          ...data,
          StartDate: data.StartDate ? dayjs(data.StartDate) : null,
          EndDate: data.EndDate ? dayjs(data.EndDate) : null,
        });
        setWorkOrderId(data.WorkOrderId);
      } else if (location.state.quotationId && quotations.length > 0) {
        // Pre-select quotation
        const quotation = quotations.find(
          (q) => q.QId === location.state.quotationId
        );
        setSelectedQuotation(quotation);
        if (quotation) {
          setSelectedCustomer(
            quotation.Customer ||
              customers.find((c) => c.CustomerId === quotation.CustomerId)
          );
          setSelectedSupplier(
            quotation.Supplier ||
              suppliers.find((s) => s.SupplierId === quotation.SupplierId)
          );
          form.setFieldsValue({
            QuotationId: quotation.QId,
            CustomerId: quotation.CustomerId,
            SupplierId: quotation.SupplierId,
          });
        }
      }
    }
    // eslint-disable-next-line
  }, [location.state, quotations]);

  // Quotation selection - auto fill customer/supplier
  const handleQuotationSelect = (qid) => {
    const q = quotations.find((qq) => qq.QId === qid);
    setSelectedQuotation(q);
    if (q) {
      setSelectedCustomer(q.Customer || customers.find((c) => c.CustomerId === q.CustomerId));
      setSelectedSupplier(q.Supplier || suppliers.find((s) => s.SupplierId === q.SupplierId));
      form.setFieldsValue({
        CustomerId: q.CustomerId,
        SupplierId: q.SupplierId,
      });
    }
  };

  // Customer select from modal
  const handleCustomerSelect = (c) => {
    setSelectedCustomer(c);
    form.setFieldsValue({ CustomerId: c.CustomerId });
    setCustomerModalVisible(false);
  };
  // Supplier select from modal
  const handleSupplierSelect = (s) => {
    setSelectedSupplier(s);
    form.setFieldsValue({ SupplierId: s.SupplierId });
    setSupplierModalVisible(false);
  };

  // Save
  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        WorkOrderId: workOrderId,
        StartDate: values.StartDate ? values.StartDate.format("YYYY-MM-DD") : null,
        EndDate: values.EndDate ? values.EndDate.format("YYYY-MM-DD") : null,
      };
      const url = isEditMode
        ? `${API}/workordersfromcustomer/${workOrderData.WorkOrderId}`
        : `${API}/workordersfromcustomer/create`;
      const method = isEditMode ? "put" : "post";
      const response = await axios[method](url, payload);
      if (response.data.success) {
        showToast(
          `Work order ${isEditMode ? "updated" : "created"} successfully!`
        );
        navigate("/WorkOrder-from-customer/overview");
      } else {
        throw new Error(response.data.message || "Operation failed");
      }
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to save work order",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Tabbed extra info
  const tabItems = [
    {
      key: "comments",
      label: (
        <>
          <EditOutlined /> Comments
        </>
      ),
      children: (
        <Form.Item name="Comments" label="Comments">
          <TextArea rows={3} placeholder="Enter any comments..." />
        </Form.Item>
      ),
    },
    {
      key: "attachments",
      label: (
        <>
          <PaperClipOutlined /> Attachments
        </>
      ),
      children: (
        <Form.Item name="Attachments" label="Attachments">
          <Input placeholder="Attachment file path or URL" />
        </Form.Item>
      ),
    },
    {
      key: "email",
      label: (
        <>
          <MailOutlined /> Email Recipients
        </>
      ),
      children: (
        <Form.Item name="EmailRecipients" label="Email Recipients">
          <Input placeholder="Enter email addresses (comma separated)" />
        </Form.Item>
      ),
    },
    {
      key: "signature",
      label: (
        <>
          <CheckSquareOutlined /> Signature
        </>
      ),
      children: (
        <Form.Item name="Signature" label="Signature">
          <Input placeholder="Signature details" />
        </Form.Item>
      ),
    },
    {
      key: "terms",
      label: (
        <>
          <FileDoneOutlined /> Terms & Conditions
        </>
      ),
      children: (
        <Form.Item name="TermsAndConditions" label="Terms and Conditions">
          <TextArea rows={3} placeholder="Enter terms and conditions..." />
        </Form.Item>
      ),
    },
  ];

  return (
    <div
      style={{
        padding: "18px",
        background: "#f5f6fb",
        minHeight: "100vh",
        fontFamily: "inherit",
      }}
    >
      <ToastContainer />
      {/* Header */}
      <div
        style={{
          background: "#162c53ff",
          padding: "16px 24px",
          borderRadius: 8,
          marginBottom: 18,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <FileTextOutlined style={{ fontSize: 32 }} />
        <Title level={4} style={{ color: "#fff", margin: 0 }}>
          {isEditMode ? "Edit Work Order" : "Create New Work Order"}
        </Title>
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          Status: "Active",
          Priority: 3,
        }}
      >
        <Row gutter={16}>
          {/* Customer Card */}
          <Col span={8}>
            <Card
              title="Customer Details"
              extra={
                <Button size="small" onClick={() => setCustomerModalVisible(true)}>
                  Edit
                </Button>
              }
              style={{ marginBottom: 16, minHeight: 230 }}
            >
              {selectedCustomer ? (
                <>
                  <b style={{ color: "#162c53ff" }}>
                    {selectedCustomer.CustomerName}
                  </b>
                  <br />
                  <Text type="secondary">{selectedCustomer.Email || "No email"}</Text>
                  <br />
                  <Text type="secondary">{selectedCustomer.ContactNumber}</Text>
                  <br />
                  <Text type="secondary">{selectedCustomer.CustomerLocation}</Text>
                </>
              ) : (
                <div style={{ textAlign: "center", color: "#aaa" }}>
                  <UserOutlined style={{ fontSize: 28, marginBottom: 10 }} />
                  <br />
                  <Text>No customer selected.</Text>
                </div>
              )}
            </Card>
          </Col>
          {/* Supplier Card */}
          <Col span={8}>
            <Card
              title="Supplier Details"
              extra={
                <Button size="small" onClick={() => setSupplierModalVisible(true)}>
                  Edit
                </Button>
              }
              style={{ marginBottom: 16, minHeight: 230 }}
            >
              {selectedSupplier ? (
                <>
                  <b style={{ color: "#162c53ff" }}>
                    {selectedSupplier.SupplierName}
                  </b>
                  <br />
                  <Text type="secondary">
                    {selectedSupplier.SupplierCompanyName}
                  </Text>
                  <br />
                  <Text type="secondary">{selectedSupplier.Email || "No email"}</Text>
                  <br />
                  <Text type="secondary">{selectedSupplier.ContactNumber}</Text>
                  <br />
                  <Text type="secondary">{selectedSupplier.SupplierLocation}</Text>
                </>
              ) : (
                <div style={{ textAlign: "center", color: "#aaa" }}>
                  <ShopOutlined style={{ fontSize: 28, marginBottom: 10 }} />
                  <br />
                  <Text>No supplier selected.</Text>
                </div>
              )}
            </Card>
          </Col>
          {/* Primary Work Order Details Card */}
          <Col span={8}>
            <Card title="Primary Work Order Details" style={{ marginBottom: 16 }}>
              <Form.Item
                label="Work Order ID"
                name="WorkOrderId"
                rules={[{ required: true, message: "Required" }]}
                initialValue={workOrderId}
              >
                <Input
                  prefix={<FileTextOutlined />}
                  value={workOrderId}
                  readOnly
                />
              </Form.Item>
              <Form.Item label="Work Order Date">
                <Input
                  value={dayjs().format("YYYY-MM-DD")}
                  readOnly
                  prefix={<FileTextOutlined />}
                  style={{ background: "#f8f9fa" }}
                />
              </Form.Item>
              <Form.Item
                label="Quotation Reference"
                name="QuotationId"
                rules={[{ required: true, message: "Required" }]}
              >
                <Select
                  placeholder="Select quotation"
                  showSearch
                  optionFilterProp="children"
                  value={selectedQuotation?.QId}
                  onChange={handleQuotationSelect}
                >
                  {quotations.map((q) => (
                    <Option key={q.QId} value={q.QId}>
                      {q.QId} - {q.Customer?.CustomerName || q.CustomerId}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Card>
          </Col>
        </Row>

        {/* Table placeholder for items - you can put your Table here */}
        <Card
          title="Work Order Items"
          style={{ margin: "20px 0" }}
          bodyStyle={{ padding: 0 }}
        >
          <div style={{ minHeight: 120, textAlign: "center", padding: 32 }}>
            {/* Replace with your Table component */}
            <Text type="secondary">[Work order items table goes here]</Text>
          </div>
        </Card>

        <Row gutter={16}>
          {/* Extra Info Tabs */}
          <Col span={12}>
            <Card>
              <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                items={tabItems}
              />
            </Card>
          </Col>
          {/* Financial Details */}
          <Col span={12}>
            <Card title="Financial Details" style={{ marginBottom: 16 }}>
              <Form.Item
                label="Grand Total"
                name="GrandTotal"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input prefix={<DollarOutlined />} type="number" step="0.01" />
              </Form.Item>
              <Form.Item
                label="Tax Amount"
                name="TaxAmount"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input prefix={<DollarOutlined />} type="number" step="0.01" />
              </Form.Item>
              <Form.Item label="Priority" name="Priority">
                <Select>
                  <Option value={1}>High (P1)</Option>
                  <Option value={2}>Medium (P2)</Option>
                  <Option value={3}>Low (P3)</Option>
                </Select>
              </Form.Item>
              <Form.Item label="Status" name="Status">
                <Select>
                  <Option value="Active">Active</Option>
                  <Option value="Inactive">Inactive</Option>
                  <Option value="Completed">Completed</Option>
                </Select>
              </Form.Item>
              <Form.Item label="Start Date" name="StartDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="End Date" name="EndDate">
                <DatePicker style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="Deal Owner" name="DealOwner">
                <Input prefix={<UserOutlined />} />
              </Form.Item>
              <Form.Item label="Created By" name="CreatedBy">
                <Input prefix={<UserOutlined />} />
              </Form.Item>
              {/* Hidden fields so they are included in payload */}
              <Form.Item name="CustomerId" hidden>
                <Input />
              </Form.Item>
              <Form.Item name="SupplierId" hidden>
                <Input />
              </Form.Item>

            </Card>
          </Col>
        </Row>

        {/* Footer */}
        <div style={{ textAlign: "right", margin: "24px 0" }}>
          <Button
            style={{ marginRight: 12 }}
            onClick={() => navigate("/WorkOrder-from-customer/overview")}
          >
            Cancel
          </Button>
          <Button type="primary" loading={loading} htmlType="submit">
            {isEditMode ? "Update Work Order" : "Create Work Order"}
          </Button>
        </div>
      </Form>

      {/* Customer Modal */}
      <CustomerSupplierListModal
        visible={customerModalVisible}
        title="Select Customer"
        data={customers}
        onSelect={handleCustomerSelect}
        onCancel={() => setCustomerModalVisible(false)}
        type="customer"
      />
      {/* Supplier Modal */}
      <CustomerSupplierListModal
        visible={supplierModalVisible}
        title="Select Supplier"
        data={suppliers}
        onSelect={handleSupplierSelect}
        onCancel={() => setSupplierModalVisible(false)}
        type="supplier"
      />
    </div>
  );
};

export default WorkOrderFromCustomerAddEdit;