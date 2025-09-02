import React, { useState, useEffect, useRef, useCallback } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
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
  DatePicker,
  Select,
  InputNumber
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const API_URL = "http://localhost:8090/purchaserequests";
const EMPLOYEES_API = "http://localhost:8090/employee/all";

const statusOptions = [
  { value: 'Pending', label: 'Pending', color: 'orange' },
  { value: 'Approved', label: 'Approved', color: 'green' },
  { value: 'Rejected', label: 'Rejected', color: 'red' }
];

const PurchaseRequestManagement = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [filteredRequests, setFilteredRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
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
      theme: "colored"
    });
  };

  // Function to join employee data with requests
  const joinEmployeeData = (requests, employees) => {
    return requests.map(request => {
      const employee = employees.find(emp => emp.EmployeesId === request.RequestedBy);
      return {
        ...request,
        RequestedByEmployee: employee || null
      };
    });
  };

  // Column definitions for AG-Grid with improved alignment
  const columnDefs = [
    {
      headerName: 'PURCHASE ID',
      field: 'PrfId',
      width: 20,
      cellClass: ['vertical-middle'],
      headerClass: 'header-center',
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellStyle: { padding: '0 12px' }
    },
    {
      headerName: "PART CODE",
      field: "PartCode",
      width: 150,
      cellClass: ['vertical-middle'],
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: '0 12px', fontWeight: 500 }
    },
    {
      headerName: "DESCRIPTION",
      field: "PartDescription",
      width: 250,
      cellClass: ['vertical-middle'],
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        lineHeight: '1.5',
        padding: '8px 12px',
        whiteSpace: 'normal',
        wordBreak: 'break-word'
      }
    },
    {
      headerName: "QTY",
      field: "Quantity",
      width: 10,
      cellClass: ['vertical-middle'],
      headerClass: 'header-center',
      sortable: true,
      filter: 'agNumberColumnFilter',
      type: 'numericColumn',
      cellStyle: { padding: '0 12px', fontWeight: 500 }
    },
    {
      headerName: "REQUESTED BY",
      field: "RequestedByEmployee.Name",
      width: 200,
      cellClass: ['vertical-middle'],
      sortable: true,
      filter: "agTextColumnFilter",
      valueGetter: (params) => {
        return params.data.RequestedByEmployee?.Name || 'Unknown';
      },
      cellStyle: { padding: '0 12px' }
    },
    {
      headerName: "REQUIRED DATE",
      field: "RequiredDate",
      width: 150,
      cellClass: ['vertical-middle'],
      headerClass: 'header-center',
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
      sortable: true,
      filter: "agDateColumnFilter",
      comparator: (date1, date2) => {
        return new Date(date1).getTime() - new Date(date2).getTime();
      },
      cellStyle: { padding: '0 12px' }
    },
    {
      headerName: "STATUS",
      field: "Status",
      width: 140,
      cellClass: [ 'vertical-middle'],
      headerClass: 'header-center',
      cellRenderer: (params) => {
        const status = statusOptions.find(opt => opt.value === params.value);
        return (
          <Tag 
            color={status?.color || 'default'} 
            style={{ 
              padding: '2px 8px',
              borderRadius: '12px',
              fontWeight: 500
            }}
          >
            {status?.label || params.value}
          </Tag>
        );
      },
      filter: true,
      cellStyle: { padding: '0 12px' }
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 270,
      cellClass: ['vertical-middle'],
      headerClass: 'header-center',
      valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
      sortable: true,
      filter: "agDateColumnFilter",
      comparator: (date1, date2) => {
        return new Date(date1).getTime() - new Date(date2).getTime();
      },
      cellStyle: { padding: '0 12px' }
    },
    {
      headerName: "ACTIONS",
      width: 150,
      pinned: "right",
      cellClass: ['vertical-middle'],
      headerClass: 'header-center',
      cellRenderer: (params) => (
        <Space size="middle" style={{ justifyContent: 'center', width: '100%' }}>
          <Tooltip title="Edit request">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ 
                backgroundColor: "#1677ff", 
                borderColor: "#1677ff",
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}
            />
          </Tooltip>
          <Tooltip title="Delete request">
            <Popconfirm
              title="Are you sure to delete this request?"
              onConfirm={() => handleDelete(params.data.PrfId)}
              okText={<CheckOutlined />}
              cancelText={<CloseOutlined />}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                
                danger
                style={{
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  
                }}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressMenu: true,
      sortable: false,
      filter: false,
      cellStyle: { padding: '0 12px' }
    },
  ];

  // Fetch purchase requests from API
  const fetchPurchaseRequests = useCallback(async () => {
    setLoading(true);
    try {
      const [requestsResponse, employeesResponse] = await Promise.all([
        axios.get(`${API_URL}/`),
        axios.get(EMPLOYEES_API)
      ]);
      
      const joinedData = joinEmployeeData(requestsResponse.data.data, employeesResponse.data.data);
      setRequests(joinedData);
      setFilteredRequests(joinedData);
      setEmployees(employeesResponse.data.data);
    } catch (error) {
      showToast("Failed to fetch purchase requests", "error");
      console.error("Error fetching purchase requests:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle search functionality
  const handleSearch = (value) => {
    if (!value) {
      setFilteredRequests(requests);
      return;
    }
    const filtered = requests.filter(
      (request) =>
        request.PartCode.toLowerCase().includes(value.toLowerCase()) ||
        request.PartDescription.toLowerCase().includes(value.toLowerCase()) ||
        (request.RequestedByEmployee?.Name && 
          request.RequestedByEmployee.Name.toLowerCase().includes(value.toLowerCase())) ||
        request.Status.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredRequests(filtered);
  };

  // Handle create or update purchase request
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const user = JSON.parse(localStorage.getItem("user"));

      if (!user?.employeeId) {
        showToast("User information not found. Please log in again.", "error");
        return;
      }

      setLoading(true);
      
      const payload = {
        ...values,
        RequiredDate: values.RequiredDate.format('YYYY-MM-DD'),
        RequestedBy: values.RequestedBy,
        CreatedBy: user.employeeId,
        // For new requests, always set status to 'Pending'
        // For editing, use the selected status
        Status: editingId ? (values.Status || 'Pending') : 'Pending'
      };

      if (editingId) {
        payload["UpdatedBy"] = user.employeeId;
        await axios.put(`${API_URL}/${editingId}`, payload);
        showToast("Purchase request updated successfully");
      } else {
        await axios.post(`${API_URL}/add`, payload);
        showToast("Purchase request created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchPurchaseRequests();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (request) => {
    setEditingId(request.PrfId);
    form.setFieldsValue({
      PartCode: request.PartCode,
      PartDescription: request.PartDescription,
      Quantity: request.Quantity,
      RequestedBy: request.RequestedBy,
      RequiredDate: dayjs(request.RequiredDate),
      Status: request.Status
    });
    setIsModalVisible(true);
  };

  // Handle add new request button click
  const handleAddNew = () => {
    setEditingId(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Purchase request deleted successfully");
      fetchPurchaseRequests();
    } catch (error) {
      showToast("Failed to delete purchase request", "error");
      console.error("Error deleting purchase request:", error);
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
    fetchPurchaseRequests();
  }, [fetchPurchaseRequests]);

  return (
    <div style={{ padding: "24px", backgroundColor: "#f5f7fa" }}>
      <ToastContainer />
       <style>{`
        .ag-theme-alpine {
          --ag-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          --ag-font-size: 14px;
          --ag-grid-size: 8px;
          --ag-border-radius: 6px;
          --ag-cell-horizontal-padding: 12px;
        }

        .ag-theme-alpine .ag-header {
          background: white;
          border-bottom: 1px solid #f0f0f0;
        }

        .ag-theme-alpine .ag-header-cell {
          padding: 0 8px;
        }

        .ag-theme-alpine .ag-filter {
          min-width: 260px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          padding: 12px;
          border: none;
        }

        .ag-theme-alpine .ag-filter-header {
          padding: 0 0 8px 0;
          margin-bottom: 8px;
          border-bottom: 1px solid #f0f0f0;
          font-weight: 500;
          color: #333;
        }

        .ag-theme-alpine .ag-filter-body {
          padding: 8px 0;
        }

        .ag-theme-alpine .ag-input-field-input {
          height: 32px;
          padding: 6px 12px;
          border-radius: 4px;
          border: 1px solid #d9d9d9;
          width: 100%;
          box-sizing: border-box;
        }

        .ag-theme-alpine .ag-filter-select {
          height: 32px;
          width: 100%;
          margin-bottom: 8px;
        }

        .ag-theme-alpine .ag-floating-filter-input {
          height: 28px;
          padding-left: 6px !important;
        }

        .ag-theme-alpine .ag-header-cell-label {
          padding: 0;
        }

        .ag-theme-alpine .ag-cell {
          display: flex;
          align-items: center;
        }

        .ag-theme-alpine .ag-row {
          border-color: #f0f0f0;
        }

        .ag-theme-alpine .ag-row-odd {
          background-color: #fafafa;
        }

        .ag-theme-alpine .ag-header-cell-menu-button {
          display: none;
        }

        .ag-theme-alpine .ag-header-cell-filtered::after {
          content: '↓';
          margin-left: 4px;
          color: #1890ff;
        }

        .vertical-middle {
          display: flex;
          align-items: center;
        }

        .header-center {
          display: flex;
          justify-content: center;
        }
      `}</style>
      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1a1a1a" }}>
                Purchase Request Management
              </Title>
              <Text type="secondary">
                Manage all purchase requests efficiently
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search requests..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ 
                    width: 280,
                    borderRadius: 6,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                  }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleAddNew}
                  size="large"
                  style={{
                  
                   backgroundColor: '#13c2c2',
                    borderColor: '#13c2c2',
                    fontWeight: 500,
                  }}
                >
                  New Request
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{ 
          borderBottom: "1px solid #e8ecef",
          backgroundColor: "#ffffff",
          padding: '16px 24px'
        }}
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff" }}
        style={{
          borderRadius: 8,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          overflow: 'hidden'
        }}
      >
        <div
          className="ag-theme-quartz"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
            borderRadius: 8
          }}
        >
          <style>{`
            .ag-theme-quartz {
              --ag-grid-size: 8px;
              --ag-list-item-height: 36px;
              --ag-font-size: 14px;
              --ag-font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
              --ag-foreground-color: #1a1a1a;
              --ag-background-color: #ffffff;
              --ag-header-background-color: #f8fafc;
              --ag-header-foreground-color: #1a1a1a;
              --ag-row-hover-color: #e6f7ff;
              --ag-selected-row-background-color: #e6f7ff;
              --ag-border-color: #e8ecef;
              --ag-cell-horizontal-padding: 12px;
            }
            .ag-theme-quartz .ag-header {
              border-bottom: 1px solid #e8ecef;
              box-shadow: 0 1px 2px rgba(0,0,0,0.05);
            }
            .ag-theme-quartz .ag-header-cell {
              font-weight: 600;
              font-size: 13px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              color: #1a1a1a;
              padding: 0 12px;
            }
            .ag-theme-quartz .ag-cell {
              display: flex;
              align-items: center;
              padding: 0 12px;
              font-size: 13px;
              color: #1a1a1a;
            }
            .vertical-middle {
              display: flex;
              align-items: center;
            }
            .text-center {
              text-align: center;
              justify-content: center;
            }
            .header-center {
              display: flex;
              justify-content: center;
              align-items: center;
            }
            .ag-theme-quartz .ag-row-even {
              background-color: #ffffff;
            }
            .ag-theme-quartz .ag-row-odd {
              background-color: #fafafa;
            }
            .ag-theme-quartz .ag-row {
              transition: background-color 0.2s ease;
            }
            .ag-theme-quartz .ag-row:hover {
              background-color: #e6f7ff;
            }
            .ag-theme-quartz .ag-overlay-loading-center {
              background-color: #ffffff;
              border-radius: 6px;
              padding: 16px;
              box-shadow: 0 2px 8px rgba(0,0,0,0.15);
              font-weight: 500;
              color: #1a1a1a;
            }
            .ag-theme-quartz .ag-overlay-no-rows-center {
              background-color: #ffffff;
              border-radius: 6px;
              padding: 16px;
              border: 1px solid #e8ecef;
              color: #666;
              font-weight: 500;
            }
          `}</style>
          <AgGridReact
            ref={gridRef}
            rowData={filteredRequests}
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
              minWidth: 170,
              cellStyle: { 
                lineHeight: '1.5',
                padding: '8px 12px'
              }
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading purchase requests...</span>'
            }
            overlayNoRowsTemplate={
              '<span class="ag-overlay-no-rows-center">No purchase requests found</span>'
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
                <EditOutlined
                  style={{ color: "#1677ff", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Edit Purchase Request
                </span>
              </>
            ) : (
              <>
                <PlusOutlined
                  style={{ color: "#05a66b", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Create New Purchase Request
                </span>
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
          <Button
            key="back"
            onClick={handleCancel}
            size="large"
            style={{ 
              padding: "0 24px",
              borderRadius: 6,
              borderColor: '#e8ecef'
            }}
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
              backgroundColor: editingId ? "#1677ff" : "#05a66b",
              borderColor: editingId ? "#1677ff" : "#05a66b",
              borderRadius: 6,
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
          >
            {editingId ? "Update Request" : "Create Request"}
          </Button>,
        ]}
        styles={{
          body: { padding: "24px 0" },
          content: { 
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            backgroundColor: '#ffffff'
          }
        }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="PartCode"
                label={<span style={{ fontWeight: 500 }}>Part Code</span>}
                rules={[
                  { required: true, message: "Please input part code!" },
                  { max: 50, message: "Part code must be 50 characters or less" }
                ]}
              >
                <Input
                  placeholder="e.g. PRT-001"
                  style={{ borderRadius: 6 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Quantity"
                label={<span style={{ fontWeight: 500 }}>Quantity</span>}
                rules={[
                  { required: true, message: "Please input quantity!" },
                  { type: 'number', min: 1, message: 'Quantity must be at least 1' }
                ]}
              >
                <InputNumber
                  min={1}
                  style={{ width: '100%', borderRadius: 6 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="PartDescription"
            label={<span style={{ fontWeight: 500 }}>Part Description</span>}
            rules={[
              { required: true, message: "Please input part description!" },
              { max: 255, message: "Description must be 255 characters or less" }
            ]}
          >
            <TextArea
              rows={3}
              placeholder="Detailed description of the part"
              style={{ borderRadius: 6 }}
            />
          </Form.Item>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="RequestedBy"
                label={<span style={{ fontWeight: 500 }}>Requested By</span>}
                rules={[
                  { required: true, message: "Please select requester!" },
                ]}
              >
                <Select
                  placeholder="Select employee"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  style={{ borderRadius: 6 }}
                >
                  {employees.map(emp => (
                    <Option key={emp.EmployeesId} value={emp.EmployeesId}>
                      {emp.Name} ({emp.EmployeesId})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="RequiredDate"
                label={<span style={{ fontWeight: 500 }}>Required Date</span>}
                rules={[
                  { required: true, message: "Please select required date!" },
                ]}
              >
                <DatePicker
                  style={{ width: '100%', borderRadius: 6 }}
                  disabledDate={(current) => {
                    return current && current < dayjs().startOf('day');
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* Status field - only visible when editing */}
          {editingId && (
            <Form.Item
              name="Status"
              label={<span style={{ fontWeight: 500 }}>Status</span>}
            >
              <Select
                placeholder="Select status"
                style={{ width: '100%', borderRadius: 6 }}
              >
                {statusOptions.map(status => (
                  <Option key={status.value} value={status.value}>
                    <Tag 
                      color={status.color}
                      style={{ 
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontWeight: 500
                      }}
                    >
                      {status.label}
                    </Tag>
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default PurchaseRequestManagement;