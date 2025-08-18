import React, { useState, useEffect, useRef, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-alpine.css";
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
  Select,
  Tag,
  DatePicker,
  InputNumber,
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

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const API_URL = "http://localhost:8090/customers";

const CustomerManagement = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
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
      headerName: "CUSTOMER NAME",
      field: "CustomerName",
      flex: 1.2,
      minWidth: 180,
      cellClass: "vertical-middle",
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
    },
    {
      headerName: "LOCATION",
      field: "CustomerLocation",
      flex: 1,
      minWidth: 150,
      cellClass: "vertical-middle",
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        fontWeight: 500 
      },
    },
    {
      headerName: "WINDOW",
      field: "CustomerWindow",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle",
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not specified</Tag>,
    },
    {
      headerName: "CONTACT",
      field: "ContactNumber",
      flex: 1,
      minWidth: 140,
      cellClass: "vertical-middle text-monospace",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        fontFamily: 'monospace'
      },
    },
    {
      headerName: "EMAIL",
      field: "Email",
      flex: 1.3,
      minWidth: 200,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) =>
        params.value || <Tag color="default">Not specified</Tag>,
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      flex: 1,
      minWidth: 160,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "UPDATED AT",
      field: "UpdatedAt",
      flex: 1,
      minWidth: 160,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      valueFormatter: (params) =>
        dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "ACTIONS",
      width: 120,
      pinned: "right",
      cellClass: "actions-cell",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      cellRenderer: (params) => (
        <Space size="small">
          <Tooltip title="Edit customer">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete customer">
            <Popconfirm
              title="Are you sure to delete this customer?"
              onConfirm={() => handleDelete(params.data.CustomerId)}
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
      suppressMenu: true,
      sortable: false,
      filter: false,
      resizable: false,
    },
  ];

  // Fetch customers from API
  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setCustomers(response.data.data);
      setFilteredCustomers(response.data.data);
    } catch (error) {
      showToast("Failed to fetch customers", "error");
      console.error("Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle search functionality
  const handleSearch = (value) => {
    if (!value) {
      setFilteredCustomers(customers);
      return;
    }
    const filtered = customers.filter(
      (customer) =>
        (customer.CustomerName || "")
          .toLowerCase()
          .includes(value.toLowerCase()) ||
        (customer.CustomerLocation || "")
          .toLowerCase()
          .includes(value.toLowerCase()) ||
        (customer.ContactNumber || "").includes(value)
    );
    setFilteredCustomers(filtered);
  };

  // Handle create or update customer
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();

      setLoading(true);
      if (editingId) {
        // Update existing customer
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast("Customer updated successfully");
      } else {
        // Create new customer
        await axios.post(`${API_URL}/add`, values);
        showToast("Customer created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchCustomers();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (customer) => {
    setEditingId(customer.CustomerId);
    form.setFieldsValue({
      CustomerName: customer.CustomerName,
      CustomerLocation: customer.CustomerLocation,
      CustomerWindow: customer.CustomerWindow,
      ContactNumber: customer.ContactNumber,
      Email: customer.Email,
      Remarks: customer.Remarks,
    });
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Customer deleted successfully");
      fetchCustomers();
    } catch (error) {
      showToast("Failed to delete customer", "error");
      console.error("Error deleting customer:", error);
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
    fetchCustomers();
  }, [fetchCustomers]);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />

      {/* ======= Styles to fix filter popup overlap & alignment ======= */}
      <style>{`
        /* Ensure popup sits above everything */
        .custom-ag-theme .ag-popup {
          z-index: 9999;
        }

        /* Filter popup container styling */
        .custom-ag-theme .ag-filter {
          min-width: 260px;
          max-width: 380px;
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
          padding: 10px;
          box-sizing: border-box;
        }

        /* Layout inside filter: stack the operator select and input nicely */
        .custom-ag-theme .ag-filter .ag-filter-body {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        /* The text input inside AG filter */
        .custom-ag-theme .ag-filter input.ag-input-field-input {
          height: 36px !important;
          line-height: 1;
          padding: 6px 10px 6px 36px !important; /* left padding to allow space for icon */
          font-size: 14px;
          border-radius: 6px;
          border: 1px solid #e6eaf0;
          box-sizing: border-box;
        }

        /* Operator select (Equals / Contains) styling */
        .custom-ag-theme .ag-filter .ag-filter-type,
        .custom-ag-theme .ag-filter .ag-filter-params {
          display:flex;
          align-items:center;
          gap:8px;
        }
        .custom-ag-theme .ag-filter select.ag-select {
          height: 36px !important;
          padding: 6px 10px !important;
          border-radius: 6px;
          border: 1px solid #e6eaf0;
          background: #fff;
          box-sizing: border-box;
        }

        /* Place the small icon to the left inside popup header (if present) */
        .custom-ag-theme .ag-filter .ag-filter-header {
          position: relative;
          padding-left: 36px;
        }
        .custom-ag-theme .ag-filter .ag-filter-header .ag-icon {
          position: absolute;
          left: 10px;
          top: 50%;
          transform: translateY(-50%);
          opacity: 0.55;
          pointer-events: none;
        }

        /* Header cell icons spacing (so header icons don't overlap text) */
        .custom-ag-theme .ag-header-cell .ag-header-cell-label .ag-icon {
          margin-left: 6px;
          opacity: 0.85;
        }

        /* row appearance similar to your design */
        .custom-ag-theme .ag-header {
          background: #ffffff;
          border-bottom: 1px solid #f0f0f0;
        }

        /* Ensure vertical alignment for all cells */
        .vertical-middle {
          display: flex !important;
          align-items: center !important;
        }

        /* Actions column specific styling */
        .actions-cell {
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }

        /* Actions header alignment */
        .custom-ag-theme .ag-header-cell:last-child .ag-header-cell-label {
          justify-content: center !important;
        }

        /* Pinned column styling */
        .custom-ag-theme .ag-pinned-right-header,
        .custom-ag-theme .ag-pinned-right-cols-container {
          border-left: 1px solid #e6eaf0;
        }

        /* small responsive tweak: ensure tooltip/popups not clipped */
        .custom-ag-theme .ag-root-wrapper {
          overflow: visible !important;
        }

        /* Row height consistency */
        .custom-ag-theme .ag-row {
          border-bottom: 1px solid #f5f5f5;
        }

        .custom-ag-theme .ag-cell {
          border-right: none;
        }

        /* Monospace styling for contact numbers */
        .text-monospace {
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace !important;
        }
      `}</style>

      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                Customer Management
              </Title>
              <Text type="secondary">Manage all customer records in the system</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search customers..."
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
                    borderRadius: 6,
                    boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
                  }}
                >
                  Add Customer
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{
          borderBottom: "1px solid #f0f0f0",
          backgroundColor: "#ffffff",
          padding: "16px 24px",
        }}
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff" }}
        style={{
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        <div
          className="ag-theme-alpine custom-ag-theme"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
            borderRadius: 8,
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredCustomers}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            popupParent={typeof document !== "undefined" ? document.body : undefined}
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              cellStyle: {
                lineHeight: "1.5",
                padding: "8px 12px",
              },
              filterParams: {
                suppressAndOrCondition: true,
                buttons: [],
                closeOnApply: true,
                debounceMs: 200,
              },
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading customers...</span>'
            }
            overlayNoRowsTemplate={
              '<span class="ag-overlay-no-rows-center">No customers found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
          />
        </div>
      </Card>

      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            {editingId ? (
              <>
                <EditOutlined style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: 500 }}>Edit Customer</span>
              </>
            ) : (
              <>
                <PlusOutlined style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: 500 }}>Create New Customer</span>
              </>
            )}
          </div>
        }
        open={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={700}
        footer={[
          <Button key="back" onClick={handleCancel} size="large" style={{ padding: "0 24px" }}>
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
            {editingId ? "Update Customer" : "Create Customer"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="CustomerName"
                label={<span style={{ fontWeight: 500 }}>Customer Name</span>}
                rules={[{ required: true, message: "Please input customer name!" }]}
              >
                <Input placeholder="e.g. ABC Corporation" style={{ borderRadius: 4 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="CustomerLocation"
                label={<span style={{ fontWeight: 500 }}>Location</span>}
                rules={[{ required: true, message: "Please input location!" }]}
              >
                <Input placeholder="e.g. Bangalore, India" style={{ borderRadius: 4 }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="CustomerWindow" label={<span style={{ fontWeight: 500 }}>Window (Optional)</span>}>
                <Input placeholder="e.g. 9AM-5PM, Mon-Fri" style={{ borderRadius: 4 }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="ContactNumber"
                label={<span style={{ fontWeight: 500 }}>Contact Number</span>}
                rules={[
                  { required: true, message: "Please input contact number!" },
                  { pattern: /^[0-9]{10,15}$/, message: "Contact must be 10-15 digits" },
                ]}
              >
                <Input placeholder="e.g. 9876543210" style={{ borderRadius: 4 }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="Email"
            label={<span style={{ fontWeight: 500 }}>Email (Optional)</span>}
            rules={[{ type: "email", message: "Please enter a valid email!" }]}
          >
            <Input placeholder="e.g. contact@abccorp.com" style={{ borderRadius: 4 }} />
          </Form.Item>

          <Form.Item name="Remarks" label={<span style={{ fontWeight: 500 }}>Remarks (Optional)</span>}>
            <TextArea rows={4} placeholder="Any additional notes about this customer" style={{ borderRadius: 4 }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CustomerManagement;