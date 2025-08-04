import React, { useState, useEffect, useRef } from "react";
import { AgGridReact } from "ag-grid-react";

import {
  Button,
  Modal,
  Form,
  Input,
  Space,
  Typography,
  Card,
  Row,
  Col,
  Popconfirm,
  Tooltip,
  Tag,
  Select,
  DatePicker,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../Auth/AuthforJWT";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule]);

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

const API_URL = "http://localhost:8090/enquiries";
const CUSTOMERS_API_URL = "http://localhost:8090/customers";

const RegisterEnquiry = () => {
  const { user } = useAuth(); // Get current user
  const [enquiries, setEnquiries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredEnquiries, setFilteredEnquiries] = useState([]);
  const gridRef = useRef();

  // Toast configuration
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

  // Enhanced column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "ENQUIRY NUMBER",
      field: "EnquiryNumber",
      width: 180,
      cellClass: "text-bold",
      sortable: true,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "DATE",
      field: "Date",
      width: 140,
      valueFormatter: (params) => dayjs(params.value).format("DD MMM YYYY"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "CUSTOMER NAME",
      field: "Customer.CustomerName",
      width: 180,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const customerName = params.data?.Customer?.CustomerName;
        const customerId = params.data?.CustomerId;
        return customerName ? (
          <div>
            <div style={{ fontWeight: 500 }}>{customerName}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>
              ID: {customerId}
            </div>
          </div>
        ) : (
          <Tag color="orange">Customer ID: {customerId}</Tag>
        );
      },
    },
    {
      headerName: "PRODUCT DESCRIPTION",
      field: "ProductDescription",
      width: 250,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const value = params.value;
        if (!value) return <Tag color="default">Not specified</Tag>;
        return value.length > 50 ? (
          <Tooltip title={value}>
            <span>{value.substring(0, 47)}...</span>
          </Tooltip>
        ) : (
          value
        );
      },
    },
    {
      headerName: "ENQUIRY REFERENCE",
      field: "EnquiryReference",
      width: 180,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not specified</Tag>,
    },
    {
      headerName: "REVIEW STATUS",
      field: "ReviewId",
      width: 140,
      cellRenderer: (params) => {
        const status = params.value;
        const color =
          status === "Pass" ? "green" : status === "Fail" ? "red" : "default";
        return <Tag color={color}>{status}</Tag>;
      },
      sortable: true,
      filter: "agTextColumnFilter",
    },
    {
      headerName: "QUOTATION REF",
      field: "QuatationReference",
      width: 140,
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not assigned</Tag>,
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 180,
      valueFormatter: (params) =>
        dayjs(params.value).format("DD MMM YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "ACTIONS",
      width: 180,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit enquiry">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete enquiry">
            <Popconfirm
              title="Are you sure to delete this enquiry?"
              onConfirm={() => handleDelete(params.data.EnquiryNumber)}
              okText={
                <>
                  <CheckOutlined /> Yes
                </>
              }
              cancelText={
                <>
                  <CloseOutlined /> No
                </>
              }
              placement="left"
              icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                danger
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressHeaderMenuButton: true,
      sortable: false,
      filter: false,
    },
  ];

  // Fetch enquiries from API
  const fetchEnquiries = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setEnquiries(response.data.data);
      setFilteredEnquiries(response.data.data);
    } catch (error) {
      showToast("Failed to fetch enquiries", "error");
      console.error("Error fetching enquiries:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers from API
  const fetchCustomers = async () => {
    try {
      const response = await axios.get(`${CUSTOMERS_API_URL}/all`);
      setCustomers(response.data.data);
    } catch (error) {
      showToast("Failed to fetch customers", "error");
      console.error("Error fetching customers:", error);
    }
  };

  // Handle search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredEnquiries(enquiries);
      return;
    }
    const filtered = enquiries.filter(
      (enquiry) =>
        enquiry.EnquiryNumber.toString().includes(value) ||
        enquiry.CustomerId.toString().includes(value) ||
        (enquiry.Customer?.CustomerName &&
          enquiry.Customer.CustomerName.toLowerCase().includes(
            value.toLowerCase()
          )) ||
        (enquiry.ProductDescription &&
          enquiry.ProductDescription.toLowerCase().includes(
            value.toLowerCase()
          )) ||
        (enquiry.EnquiryReference &&
          enquiry.EnquiryReference.toLowerCase().includes(
            value.toLowerCase()
          )) ||
        enquiry.ReviewId.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredEnquiries(filtered);
  };

  // Handle create or update enquiry
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      // Format the date if it exists - send as ISO string
      if (values.Date) {
        values.Date = values.Date.toISOString();
      }

      // Debug: Log the user object to understand its structure
      console.log("Current user object:", user);
      console.log(
        "User keys:",
        user ? Object.keys(user) : "User is null/undefined"
      );

      // Automatically set CreatedBy and UpdatedBy based on current user
      // Try multiple possible user ID fields
      const userId =
        user?.EmployeesId ||
        user?.id ||
        user?.userId ||
        user?.employeeId ||
        user?.EmployeeId;

      console.log("Extracted userId:", userId);
      console.log("User EmployeesId:", user?.EmployeesId);
      console.log("User id:", user?.id);
      console.log("User userId:", user?.userId);
      console.log("User employeeId:", user?.employeeId);
      console.log("User EmployeeId:", user?.EmployeeId);

      if (!userId) {
        console.error("No valid user ID found in user object:", user);
        showToast(
          "User information not available. Please login again.",
          "error"
        );
        return;
      }

      if (editingId) {
        // For updates, set UpdatedBy to current user
        values.UpdatedBy = userId;
      } else {
        // For new enquiries, set both CreatedBy and UpdatedBy to current user
        values.CreatedBy = userId;
        values.UpdatedBy = userId;
      }

      console.log("Form values being submitted:", values);

      setLoading(true);
      if (editingId) {
        // Update existing enquiry
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast("Enquiry updated successfully");
      } else {
        // Create new enquiry - remove EnquiryNumber as it's auto-increment
        const { EnquiryNumber, ...submitData } = values;
        await axios.post(`${API_URL}/create`, submitData);
        showToast("Enquiry created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchEnquiries();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (enquiry) => {
    setEditingId(enquiry.EnquiryNumber);
    form.setFieldsValue({
      EnquiryNumber: enquiry.EnquiryNumber,
      Date: enquiry.Date ? dayjs(enquiry.Date) : null,
      CustomerId: enquiry.CustomerId,
      ProductDescription: enquiry.ProductDescription,
      EnquiryReference: enquiry.EnquiryReference,
      ReviewId: enquiry.ReviewId,
      QuatationReference: enquiry.QuatationReference,
      Remarks: enquiry.Remarks,
      // Note: CreatedBy and UpdatedBy are handled automatically
    });
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Enquiry deleted successfully");
      fetchEnquiries();
    } catch (error) {
      showToast("Failed to delete enquiry", "error");
      console.error("Error deleting enquiry:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  // Initial data fetch
  useEffect(() => {
    fetchEnquiries();
    fetchCustomers();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />
      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                Enquiry Management
              </Title>
              <Text type="secondary">
                Manage all enquiry records in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search enquiries..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={() => setIsModalVisible(true)}
                  size="large"
                  style={{
                    backgroundColor: "#13c2c2",
                    borderColor: "#13c2c2",
                    fontWeight: 500,
                  }}
                >
                  Register Enquiry
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{ borderBottom: "1px solid #f0f0f0" }}
        bodyStyle={{ padding: "16px 0 0 0" }}
      >
        <div
          className="ag-theme-alpine"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
            borderRadius: 8,
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredEnquiries}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              flex: 1,
              minWidth: 120,
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading enquiries...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="padding: 10px; border: 2px solid #f0f0f0; background: #fafafa; color: #888;">No enquiries found</span>'
            }
            rowClassRules={{
              "row-even": "node.rowIndex % 2 === 0",
              "row-odd": "node.rowIndex % 2 !== 0",
            }}
          />
        </div>
      </Card>

      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            {editingId ? (
              <>
                <EditOutlined
                  style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Edit Enquiry
                </span>
              </>
            ) : (
              <>
                <PlusOutlined
                  style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Register New Enquiry
                </span>
              </>
            )}
          </div>
        }
        visible={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={800}
        footer={[
          <Button
            key="back"
            onClick={handleCancel}
            size="large"
            style={{ padding: "0 24px" }}
          >
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            size="large"
            style={{
              padding: "0 24px",
              backgroundColor: editingId ? "#1890ff" : "#13c2c2",
              borderColor: editingId ? "#1890ff" : "#13c2c2",
            }}
          >
            {editingId ? "Update Enquiry" : "Register Enquiry"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="EnquiryNumber"
                label={<span style={{ fontWeight: 500 }}>Enquiry Number</span>}
              >
                <Input
                  placeholder="Auto-generated"
                  disabled
                  style={{ borderRadius: 4, backgroundColor: "#f5f5f5" }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Date"
                label={<span style={{ fontWeight: 500 }}>Date</span>}
                rules={[
                  { required: true, message: "Please select enquiry date!" },
                ]}
              >
                <DatePicker
                  style={{ width: "100%", borderRadius: 4 }}
                  format="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="CustomerId"
                label={<span style={{ fontWeight: 500 }}>Customer</span>}
                rules={[
                  { required: true, message: "Please select a customer!" },
                ]}
              >
                <Select
                  showSearch
                  placeholder="Select a customer"
                  optionFilterProp="children"
                  optionLabelProp="label"
                  style={{ borderRadius: 4 }}
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {customers.map((customer) => (
                    <Option
                      key={customer.CustomerId}
                      value={customer.CustomerId}
                      label={`${customer.CustomerName} - ${customer.CustomerLocation}`}
                    >
                      <div>
                        <div style={{ fontWeight: 500 }}>
                          {customer.CustomerName} - {customer.CustomerLocation}
                        </div>
                        <div style={{ fontSize: "12px", color: "#666" }}>
                          ID: {customer.CustomerId} | Phone:{" "}
                          {customer.ContactNumber}
                        </div>
                      </div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="EnquiryReference"
                label={
                  <span style={{ fontWeight: 500 }}>Enquiry Reference</span>
                }
              >
                <Input
                  placeholder="e.g. REF-2025-001"
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="ProductDescription"
            label={<span style={{ fontWeight: 500 }}>Product Description</span>}
          >
            <TextArea
              rows={3}
              placeholder="Detailed description of the product or service"
              style={{ borderRadius: 4 }}
            />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="ReviewId"
                label={<span style={{ fontWeight: 500 }}>Review Status</span>}
                rules={[
                  { required: true, message: "Please select review status!" },
                ]}
              >
                <Select
                  placeholder="Select review status"
                  style={{ borderRadius: 4 }}
                >
                  <Option value="Pass">Pass</Option>
                  <Option value="Fail">Fail</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="QuatationReference"
                label={
                  <span style={{ fontWeight: 500 }}>Quotation Reference</span>
                }
              >
                <Input
                  placeholder="e.g. 2001"
                  type="number"
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="Remarks"
            label={<span style={{ fontWeight: 500 }}>Remarks</span>}
          >
            <TextArea
              rows={2}
              placeholder="Any additional notes about this enquiry"
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RegisterEnquiry;
