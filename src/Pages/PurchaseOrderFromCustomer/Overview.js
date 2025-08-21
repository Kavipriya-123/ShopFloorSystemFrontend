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
  ShoppingCartOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

ModuleRegistry.registerModules([AllCommunityModule]);

const { Title, Text } = Typography;
const { Option } = Select;

const API_URL = "http://localhost:8090/purchaseordersfromcustomer";

const PurchaseOrderOverview = () => {
  const navigate = useNavigate();
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [filteredPurchaseOrders, setFilteredPurchaseOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [quotations, setQuotations] = useState([]);
  const [loadingQuotations, setLoadingQuotations] = useState(false);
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

  // Fetch purchase orders from API
  const fetchPurchaseOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const purchaseOrdersData = response.data.data || response.data || [];
      setPurchaseOrders(purchaseOrdersData);
      setFilteredPurchaseOrders(purchaseOrdersData);
    } catch (error) {
      console.error("Error fetching purchase orders:", error);
      showToast("Failed to fetch purchase orders", "error");
      setPurchaseOrders([]);
      setFilteredPurchaseOrders([]);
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

  // Create new purchase order
  const createPurchaseOrder = async (purchaseOrderData) => {
    try {
      const response = await axios.post(`${API_URL}/create`, purchaseOrderData);
      return response.data;
    } catch (error) {
      console.error("Error creating purchase order:", error);
      throw error;
    }
  };

  // Update purchase order
  const updatePurchaseOrder = async (id, purchaseOrderData) => {
    try {
      const response = await axios.put(`${API_URL}/${id}`, purchaseOrderData);
      return response.data;
    } catch (error) {
      console.error("Error updating purchase order:", error);
      throw error;
    }
  };

  // Delete purchase order
  const deletePurchaseOrder = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      return true;
    } catch (error) {
      console.error("Error deleting purchase order:", error);
      throw error;
    }
  };

  // Enhanced column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: "PO Number",
      field: "PoId",
      width: 140,
      cellClass: "text-bold",
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => (
        <div style={{ display: "flex", alignItems: "center" }}>
          <ShoppingCartOutlined style={{ marginRight: 8, color: "#52c41a" }} />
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
            color: "#52c41a",
            fontWeight: 600,
          }}
        >
          <DollarOutlined style={{ marginRight: 4 }} />₹
          {params.value?.toLocaleString()}
        </div>
      ),
    },
    {
      headerName: "ORDER STATUS",
      field: "OrderConfirmation",
      width: 130,
      sortable: true,
      filter: "agSetColumnFilter",
      cellRenderer: (params) => {
        const status = params.value;
        let color = "processing";
        if (status === "Confirmed") color = "success";
        else if (status === "Pending") color = "warning";

        return <Tag color={color}>{status?.toUpperCase() || "PENDING"}</Tag>;
      },
    },
    {
      headerName: "DEAL STATUS",
      field: "DealStatus",
      width: 130,
      sortable: true,
      filter: "agSetColumnFilter",
      cellRenderer: (params) => {
        const status = params.value;
        let color = "processing";
        if (status === "Confirmed") color = "success";
        else if (status === "Pending") color = "warning";

        return <Tag color={color}>{status?.toUpperCase() || "PENDING"}</Tag>;
      },
    },
    {
      headerName: "CREATED BY",
      field: "Creator.EmployeeName",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.Creator?.EmployeeName;
        const createdBy = params.data?.CreatedBy;
        return employeeName ? (
          <div style={{ display: "flex", alignItems: "center" }}>
            <UserOutlined style={{ marginRight: 4, color: "#666" }} />
            <div>
              <div style={{ fontWeight: 500 }}>{employeeName}</div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                ID: {createdBy}
              </div>
            </div>
          </div>
        ) : (
          <Tag color="default">{createdBy}</Tag>
        );
      },
    },
    {
      headerName: "DEAL OWNER",
      field: "DealOwnerEmployee.EmployeeName",
      width: 140,
      sortable: true,
      filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.DealOwnerEmployee?.EmployeeName;
        const dealOwner = params.data?.DealOwner;
        return employeeName ? (
          <div style={{ display: "flex", alignItems: "center" }}>
            <UserOutlined style={{ marginRight: 4, color: "#52c41a" }} />
            <div>
              <div style={{ fontWeight: 500 }}>{employeeName}</div>
              <div style={{ fontSize: "12px", color: "#666" }}>
                ID: {dealOwner}
              </div>
            </div>
          </div>
        ) : (
          <Tag color="default">{dealOwner}</Tag>
        );
      },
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
      width: 220,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Preview Purchase Order">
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
          <Tooltip title="Edit Purchase Order">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEditModal(params.data)}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            />
          </Tooltip>
          <Tooltip title="Delete Purchase Order">
            <Popconfirm
              title="Are you sure to delete this purchase order?"
              onConfirm={() => handleDelete(params.data.PoId)}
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
      setFilteredPurchaseOrders(purchaseOrders);
    } else {
      const filtered = purchaseOrders.filter(
        (po) =>
          Object.values(po).some((field) =>
            String(field).toLowerCase().includes(value.toLowerCase())
          ) ||
          po.Customer?.CustomerName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          po.Supplier?.SupplierName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          po.Creator?.EmployeeName?.toLowerCase().includes(
            value.toLowerCase()
          ) ||
          po.DealOwnerEmployee?.EmployeeName?.toLowerCase().includes(
            value.toLowerCase()
          )
      );
      setFilteredPurchaseOrders(filtered);
    }
  };

  // Handle preview
  const handlePreview = (purchaseOrder) => {
    console.log("Preview purchase order:", purchaseOrder);
    showToast(`Preview functionality for PO ${purchaseOrder.PoId}`, "info");
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await deletePurchaseOrder(id);
      showToast("Purchase order deleted successfully");
      fetchPurchaseOrders(); // Refresh the list
    } catch (error) {
      console.error("Error deleting purchase order:", error);
      showToast("Failed to delete purchase order", "error");
    }
  };

  // Handle modal OK
  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      console.log("Form values:", values);

      if (editingId) {
        // Update existing purchase order
        await updatePurchaseOrder(editingId, values);
        showToast("Purchase order updated successfully");
      } else {
        // Add new purchase order
        await createPurchaseOrder(values);
        showToast("Purchase order created successfully");
      }

      // Close modal and reset form
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);

      // Refresh the purchase orders list
      fetchPurchaseOrders();
    } catch (error) {
      console.error("Error in handleOk:", error);
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        showToast(error.response.data.message, "error");
      } else {
        showToast("Please fill in all required fields", "error");
      }
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  // Handle add new (modal)
  const handleAddNew = () => {
    form.resetFields();
    setEditingId(null);
    setIsModalVisible(true);
    // Fetch quotations when opening the modal
    fetchQuotations();
  };

  // Handle add new (navigate to full page)
  const handleAddNewFullPage = () => {
    // Navigate to new purchase order page
    navigate("/purchase-from-customer/create");
  };

  // Handle add new with quotation (navigate to full page with quotation)
  const handleAddNewWithQuotation = (quotationId) => {
    // Navigate to new purchase order page with quotation data
    navigate("/purchase-from-customer/create", {
      state: {
        quotationId: quotationId,
      },
    });
  };

  // Handle edit
  const handleEditModal = (purchaseOrder) => {
    console.log("Edit purchase order:", purchaseOrder);
    setEditingId(purchaseOrder.PoId);
    form.setFieldsValue({
      PoId: purchaseOrder.PoId,
      CustomerId: purchaseOrder.CustomerId,
      SupplierId: purchaseOrder.SupplierId,
      QuotationId: purchaseOrder.QuotationId,
      GrandTotal: purchaseOrder.GrandTotal,
      TaxAmount: purchaseOrder.TaxAmount,
      OrderConfirmation: purchaseOrder.OrderConfirmation,
      DealStatus: purchaseOrder.DealStatus,
      Comments: purchaseOrder.Comments,
      TermsAndConditions: purchaseOrder.TermsAndConditions,
      DealOwner: purchaseOrder.DealOwner,
    });
    setIsModalVisible(true);
    // Fetch quotations when opening the modal for editing
    fetchQuotations();
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchPurchaseOrders();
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
                Purchase Order Management
              </Title>
              <Text type="secondary">
                Manage all purchase orders from customers in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search purchase orders..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleAddNewFullPage}
                  size="large"
                  style={{
                    backgroundColor: "#52c41a",
                    borderColor: "#52c41a",
                    fontWeight: 500,
                  }}
                >
                  Create New Purchase Order
                </Button>
                <Button
                  type="default"
                  icon={<PlusOutlined />}
                  onClick={handleAddNew}
                  size="large"
                  style={{
                    borderColor: "#52c41a",
                    color: "#52c41a",
                    fontWeight: 500,
                  }}
                >
                  Quick Add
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
            rowData={filteredPurchaseOrders}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            rowSelection="single"
            defaultColDef={{
              resizable: true,
              sortable: true,
              filter: true,
              minWidth: 100,
            }}
            onGridReady={(params) => {
              params.api.sizeColumnsToFit();
            }}
            onFirstDataRendered={(params) => {
              params.api.sizeColumnsToFit();
            }}
          />
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <ShoppingCartOutlined
              style={{ marginRight: 8, color: "#52c41a" }}
            />
            <span>
              {editingId ? "Edit Purchase Order" : "Add New Purchase Order"}
            </span>
          </div>
        }
        open={isModalVisible}
        onCancel={handleCancel}
        width={600}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            Cancel
          </Button>,
          editingId ? (
            <Button
              key="update"
              type="primary"
              onClick={handleOk}
              style={{ backgroundColor: "#52c41a", borderColor: "#52c41a" }}
            >
              Update Purchase Order
            </Button>
          ) : (
            <>
              <Button
                key="fullCreate"
                type="default"
                onClick={() => {
                  const quotationId = form.getFieldValue("QuotationId");
                  if (quotationId) {
                    handleAddNewWithQuotation(quotationId);
                    setIsModalVisible(false);
                    form.resetFields();
                  } else {
                    showToast("Please select a quotation first", "error");
                  }
                }}
                style={{ borderColor: "#52c41a", color: "#52c41a" }}
              >
                Create Purchase Order
              </Button>
            </>
          ),
        ]}
      >
        <Form
          form={form}
          layout="vertical"
          style={{ marginTop: 16 }}
          requiredMark={false}
        >
          <Row gutter={16}>
            <Col span={12}>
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
    </div>
  );
};

export default PurchaseOrderOverview;
