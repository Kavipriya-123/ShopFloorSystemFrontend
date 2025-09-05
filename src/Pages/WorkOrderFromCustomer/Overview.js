import React, { useState, useRef, useEffect } from "react";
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
  DollarOutlined,
  UserOutlined,
  EyeOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import WorkOrderFromCustomerPDF from "./pdf";


const { Title, Text } = Typography;
const { Option } = Select;

const API_URL = "http://localhost:8090/workordersfromcustomer";

const WorkOrderFromCustomerOverview = () => {
  const navigate = useNavigate();
  const [workOrders, setWorkOrders] = useState([]);
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPDFModalVisible, setIsPDFModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState("");
  const [quotations, setQuotations] = useState([]);
  const [loadingQuotations, setLoadingQuotations] = useState(false);
  const [selectedWorkOrderForPDF, setSelectedWorkOrderForPDF] = useState(null);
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

  // Fetch work orders from API
  const fetchWorkOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const workOrdersData = response.data.data || response.data || [];
      setWorkOrders(workOrdersData);
      setFilteredWorkOrders(workOrdersData);
    } catch (error) {
      console.error("Error fetching work orders:", error);
      showToast("Failed to fetch work orders", "error");
      setWorkOrders([]);
      setFilteredWorkOrders([]);
    }
    setLoading(false);
  };

  // Fetch quotations from API
  const fetchQuotations = async () => {
    setLoadingQuotations(true);
    try {
      const response = await axios.get("http://localhost:8090/quotations/all");
      const quotationsData = response.data.data || response.data || [];
      setQuotations(quotationsData);
    } catch (error) {
      console.error("Error fetching quotations:", error);
      showToast("Failed to fetch quotations", "error");
      setQuotations([]);
    }
    setLoadingQuotations(false);
  };

  // Delete work order
  const deleteWorkOrder = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      return true;
    } catch (error) {
      console.error("Error deleting work order:", error);
      throw error;
    }
  };

  // Handle preview - Open PDF modal
  const handlePreview = (workOrder) => {
    setSelectedWorkOrderForPDF(workOrder);
    setIsPDFModalVisible(true);
  };

  // Enhanced column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "WO Number",
      field: "WorkOrderId",
      width: 140,
      cellClass: "text-bold",
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => (
        <div style={{ display: "flex", alignItems: "center" }}>
          <FileTextOutlined
            style={{ marginRight: 8, color: "#1890ff" }}
          />
          <span style={{ fontWeight: 600 }}>{params.value}</span>
        </div>
      ),
    },
    {
      headerName: "CUSTOMER",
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
      headerName: "SUPPLIER",
      field: "Supplier.SupplierName",
      width: 180,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const supplierName = params.data?.Supplier?.SupplierName;
        const supplierId = params.data?.SupplierId;
        return supplierName ? (
          <div>
            <div style={{ fontWeight: 500 }}>{supplierName}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>
              ID: {supplierId}
            </div>
          </div>
        ) : (
          <Tag color="orange">Supplier ID: {supplierId}</Tag>
        );
      },
    },
    {
      headerName: "QUOTATION REF",
      field: "QuotationId",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const quotationId = params.data?.QuotationId;
        return quotationId ? (
          <div>
            <div style={{ fontWeight: 500 }}>{quotationId}</div>
            <div style={{ fontSize: "12px", color: "#666" }}>Reference</div>
          </div>
        ) : (
          <Tag color="default">No Reference</Tag>
        );
      },
    },
    {
      headerName: "TOTAL AMOUNT",
      field: "GrandTotal",
      width: 140,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellRenderer: (params) => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            color: "#1890ff",
            fontWeight: 600,
          }}
        >
          <DollarOutlined style={{ marginRight: 4 }} />₹
          {params.value?.toLocaleString()}
        </div>
      ),
    },
    {
      headerName: "STATUS",
      field: "Status",
      width: 130,
      sortable: true,
      filter: "agSetColumnFilter",
      cellRenderer: (params) => {
        const status = params.value;
        let color = "processing";
        if (status === "Completed") color = "success";
        else if (status === "Inactive") color = "warning";

        return <Tag color={color}>{status?.toUpperCase() || "ACTIVE"}</Tag>;
      },
    },
    {
      headerName: "PRIORITY",
      field: "Priority",
      width: 100,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellRenderer: (params) => {
        const priority = params.value;
        let color = "default";
        if (priority === 1) color = "red";
        else if (priority === 2) color = "orange";
        else if (priority === 3) color = "blue";

        return <Tag color={color}>P{priority}</Tag>;
      },
    },
    {
      headerName: "CREATED BY",
      field: "CreatedBy",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const createdBy = params.data?.CreatedBy;
        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            <UserOutlined style={{ marginRight: 4, color: "#666" }} />
            <div>
              <div style={{ fontWeight: 500 }}>{createdBy}</div>
            </div>
          </div>
        );
      },
    },
    {
      headerName: "DEAL OWNER",
      field: "DealOwner",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const dealOwner = params.data?.DealOwner;
        return (
          <div style={{ display: "flex", alignItems: "center" }}>
            <UserOutlined style={{ marginRight: 4, color: "#1890ff" }} />
            <div>
              <div style={{ fontWeight: 500 }}>{dealOwner}</div>
            </div>
          </div>
        );
      },
    },
    {
      headerName: "START DATE",
      field: "StartDate",
      width: 150,
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD MMM YYYY") : "Not set",
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "END DATE",
      field: "EndDate",
      width: 150,
      valueFormatter: (params) =>
        params.value ? dayjs(params.value).format("DD MMM YYYY") : "Not set",
      sortable: true,
      filter: "agDateColumnFilter",
    },
    {
      headerName: "ACTIONS",
      width: 220,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Preview Work Order">
            <Button
              type="default"
              shape="circle"
              icon={<EyeOutlined />}
              size="small"
              onClick={() => handlePreview(params.data)}
              style={{
                backgroundColor: "white",
                borderColor: "white",
                color: "black",
              }}
            />
          </Tooltip>
          <Tooltip title="Edit Work Order">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete Work Order">
            <Popconfirm
              title="Are you sure to delete this work order?"
              onConfirm={() => handleDelete(params.data.WorkOrderId)}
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

  // Search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredWorkOrders(workOrders);
    } else {
      const filtered = workOrders.filter(
        (wo) =>
          Object.values(wo).some((field) =>
            String(field).toLowerCase().includes(value.toLowerCase())
          ) ||
          wo.Customer?.CustomerName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          wo.Supplier?.SupplierName?.toLowerCase().includes(
            value.toLowerCase()
          )
      );
      setFilteredWorkOrders(filtered);
    }
  };

  // Handle edit - Navigate to Edit page
  const handleEdit = (workOrder) => {
    navigate("/WorkOrder-from-customer/add-edit", {
      state: {
        workOrderData: workOrder,
        editMode: true,
      },
    });
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await deleteWorkOrder(id);
      showToast("Work order deleted successfully");
      fetchWorkOrders(); // Refresh the list
    } catch (error) {
      console.error("Error deleting work order:", error);
      showToast("Failed to delete work order", "error");
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  // Handle add new (modal)
  const handleAddNew = () => {
    form.resetFields();
    setIsModalVisible(true);
    // Fetch quotations when opening the modal
    fetchQuotations();
  };

  // Handle quotation selection and navigate to add page
  const handleQuotationSelect = (quotationId) => {
    if (quotationId) {
      navigate("/WorkOrder-from-customer/add-edit", {
        state: {
          quotationId: quotationId,
        },
      });
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchWorkOrders();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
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
          borderBottom: "1px solid #f0f0f0",
          font-weight: 500,
          color: #333,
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
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                Work Order Management
              </Title>
              <Text type="secondary">
                Manage all work orders from customers in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search work orders..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleAddNew}
                  size="large"
                  style={{
                    backgroundColor: '#1890ff',
                    borderColor: '#1890ff',
                    fontWeight: 500,
                  }}
                >
                  New Work Order
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{borderBottom: "1px solid #f0f0f0",
          backgroundColor: "#ffffff",
          padding: "16px 24px", }}
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff"  }}
          styles={{
          borderRadius: 8,
          header: { borderBottom: '1px solid #f0f0f0' },
          body: { padding: '16px 0 0 0' }
        }}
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
            rowData={filteredWorkOrders}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            popupParent={document.body}
            suppressCellFocus={true}
            rowSelection="single"
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              flex: 1,
              minWidth: 150,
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
              '<span class="ag-overlay-loading-center">Loading work orders...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No work orders found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
          />
        </div>
      </Card>

      {/* Add Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <FileTextOutlined
              style={{ marginRight: 8, color: "#1890ff" }}
            />
            <span>Create New Work Order</span>
          </div>
        }
        open={isModalVisible}
        onCancel={handleCancel}
        width={600}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            Cancel
          </Button>,
          <Button
            key="create"
            type="primary"
            onClick={() => {
              const quotationId = form.getFieldValue("QuotationId");
              if (quotationId) {
                handleQuotationSelect(quotationId);
                setIsModalVisible(false);
              } else {
                showToast("Please select a quotation first", "error");
              }
            }}
            style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
          >
            Create Work Order
          </Button>,
        ]}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 16 }}
          requiredMark={false}
        >
          <Row gutter={16}>
            <Col span={24}>
              <Form.Item
                name="QuotationId"
                label={<span style={{ fontWeight: 500 }}>Quotation</span>}
                rules={[
                  { required: true, message: "Please select a quotation!" },
                ]}
              >
                <Select
                  placeholder="Select a quotation"
                  loading={loadingQuotations}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {quotations.map((quotation) => (
                    <Option key={quotation.QId} value={quotation.QId}>
                      {quotation.QId} -
                      {" " + quotation.Customer?.CustomerName ||
                        quotation.CustomerId}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* PDF Preview Modal */}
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
                <FileTextOutlined size={20} style={{ marginRight: 8, color: "#1890ff" }} />
                <span style={{ fontSize: "18px", fontWeight: "500" }}>
                  Work Order PDF Preview - WO#{selectedWorkOrderForPDF?.WorkOrderId}
                </span>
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
            <div style={{ padding: "16px 24px" }}>
              <WorkOrderFromCustomerPDF workOrder={selectedWorkOrderForPDF} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkOrderFromCustomerOverview;