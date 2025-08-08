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
  Tag,
  DatePicker,
  Select,
  InputNumber,
  message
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

const API_URL = "http://localhost:8090/purchaseorders";
const PURCHASE_REQUESTS_API = "http://localhost:8090/purchaserequests/";
const SUPPLIERS_API = "http://localhost:8090/supplier/all";
const WORK_ORDERS_API = "http://localhost:8090/workorders/all";
const ENQUIRIES_API = "http://localhost:8090/enquiries/all";

const PurchaseOrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [purchaseRequests, setPurchaseRequests] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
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

  // Column definitions for AG-Grid
  const columnDefs = [
    {
      headerName: 'PO #',
      field: 'PurchaseOrderNo',
      width: 120,
      cellClass: 'text-center',
      headerClass: 'text-center',
      sortable: true,
      filter: 'agNumberColumnFilter'
    },
    {
      headerName: "PRF #",
      field: "PurchaseRequest.PrfId",
      width: 100,
      sortable: true,
      filter: "agNumberColumnFilter",
    },
    {
      headerName: "PART CODE",
      field: "PurchaseRequest.PartCode",
      width: 150,
      sortable: true,
    },
    {
      headerName: "SUPPLIER",
      field: "Supplier.SupplierName",
      width: 180,
      sortable: true,
    },
    {
      headerName: "WORK ORDER",
      field: "WorkOrder.WorkOrderNo",
      width: 150,
      sortable: true,
    },
    {
      headerName: "ENQUIRY",
      field: "Enquiry.EnquiryNumber",
      width: 120,
      sortable: true,
    },
    {
      headerName: "STATUS",
      field: "Status",
      width: 120,
      cellRenderer: (params) => {
        let color = '';
        switch(params.value) {
          case 'Approved': color = 'green'; break;
          case 'Rejected': color = 'red'; break;
          default: color = 'orange';
        }
        return <Tag color={color}>{params.value}</Tag>;
      },
      filter: true
    },
    {
      headerName: "DELIVERY DATE",
      field: "DeliveredDate",
      width: 150,
      valueFormatter: (params) => params.value ? dayjs(params.value).format("DD MMM YYYY") : 'Not delivered',
      sortable: true,
    },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 180,
      valueFormatter: (params) => dayjs(params.value).format("DD MMM YYYY, hh:mm A"),
      sortable: true,
    },
    {
      headerName: "ACTIONS",
      width: 150,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit order">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              disabled={params.data.Status !== 'Pending'}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete order">
            <Popconfirm
              title="Are you sure to delete this order?"
              onConfirm={() => handleDelete(params.data.PurchaseOrderNo)}
              okText={<CheckOutlined />}
              cancelText={<CloseOutlined />}
              disabled={params.data.Status !== 'Pending'}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                danger
                disabled={params.data.Status !== 'Pending'}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressMenu: true,
      sortable: false,
      filter: false,
    },
  ];

  // Fetch purchase orders from API
  const fetchPurchaseOrders = useCallback(async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/`, {
        
      });
      setOrders(response.data.data);
      setFilteredOrders(response.data.data);
    } catch (error) {
      showToast("Failed to fetch purchase orders", "error");
      console.error("Error fetching purchase orders:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch related data
  const fetchRelatedData = useCallback(async () => {
    try {
      const [prResponse, suppliersResponse, woResponse, enqResponse] = await Promise.all([
        axios.get(PURCHASE_REQUESTS_API),
        axios.get(SUPPLIERS_API),
        axios.get(WORK_ORDERS_API),
        axios.get(ENQUIRIES_API)
      ]);
      
      setPurchaseRequests(prResponse.data.data);
      setSuppliers(suppliersResponse.data.data);
      setWorkOrders(woResponse.data.data);
      setEnquiries(enqResponse.data.data);
    } catch (error) {
      console.error("Error fetching related data:", error);
      showToast("Some reference data failed to load", "warning");
    }
  }, []);

  // Handle search functionality
  const handleSearch = (value) => {
    if (!value) {
      setFilteredOrders(orders);
      return;
    }
    const filtered = orders.filter(
      (order) =>
        order.PurchaseOrderNo.toString().includes(value) ||
        (order.PurchaseRequest?.PartCode && order.PurchaseRequest.PartCode.toLowerCase().includes(value.toLowerCase())) ||
        (order.Supplier?.SupplierName && order.Supplier.SupplierName.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredOrders(filtered);
  };

  // Handle create or update purchase order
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
        DeliveredDate: values.DeliveredDate ? values.DeliveredDate.format('YYYY-MM-DD') : null,
        CreatedBy: user.employeeId,
        Status: 'Pending' // Default status
      };

      if (editingId) {
        // Update existing order
        payload.UpdatedBy = user.employeeId;
        await axios.put(`${API_URL}/${editingId}`, payload);
        showToast("Purchase order updated successfully");
      } else {
        // Create new order
        await axios.post(`${API_URL}/add`, payload);
        showToast("Purchase order created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchPurchaseOrders();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (order) => {
    setEditingId(order.PurchaseOrderNo);
    form.setFieldsValue({
      PrfNo: order.PrfNo,
      SupplierId: order.SupplierId,
      WorkOrderNo: order.WorkOrderNo,
      EnquiryId: order.EnquiryId,
      DeliveredDate: order.DeliveredDate ? dayjs(order.DeliveredDate) : null,
      Remarks: order.Remarks,
      Status: order.Status
    });
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Purchase order deleted successfully");
      fetchPurchaseOrders();
    } catch (error) {
      showToast("Failed to delete purchase order", "error");
      console.error("Error deleting purchase order:", error);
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
    fetchPurchaseOrders();
    fetchRelatedData();
  }, [fetchPurchaseOrders, fetchRelatedData]);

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
                Manage all purchase orders in the system
              </Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search orders..."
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
                  New Order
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
            rowData={filteredOrders}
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
              minWidth: 150,
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading purchase orders...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="padding: 10px; border: 2px solid #f0f0f0; background: #fafafa; color: #888;">No purchase orders found</span>'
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
                  Edit Purchase Order
                </span>
              </>
            ) : (
              <>
                <PlusOutlined
                  style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }}
                />
                <span style={{ fontSize: 18, fontWeight: 500 }}>
                  Create New Purchase Order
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
            {editingId ? "Update Order" : "Create Order"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="PrfNo"
                label={<span style={{ fontWeight: 500 }}>Purchase Request</span>}
                rules={[
                  { required: true, message: "Please select purchase request!" },
                ]}
              >
                <Select
                  placeholder="Select PRF"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {purchaseRequests.map(pr => (
                    <Option key={pr.PrfId} value={pr.PrfId}>
                      PRF#{pr.PrfId} - {pr.PartCode} ({pr.PartDescription.substring(0, 20)}...)
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="SupplierId"
                label={<span style={{ fontWeight: 500 }}>Supplier</span>}
                rules={[
                  { required: true, message: "Please select supplier!" },
                ]}
              >
                <Select
                  placeholder="Select supplier"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {suppliers.map(supplier => (
                    <Option key={supplier.SupplierId} value={supplier.SupplierId}>
                      {supplier.SupplierName} ({supplier.SupplierCompanyName})
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="WorkOrderNo"
                label={<span style={{ fontWeight: 500 }}>Work Order (Optional)</span>}
              >
                <Select
                  placeholder="Select work order"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {workOrders.map(wo => (
                    <Option key={wo.WorkOrderNo} value={wo.WorkOrderNo}>
                      {wo.WorkOrderNo} - {wo.ProductName}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="EnquiryId"
                label={<span style={{ fontWeight: 500 }}>Enquiry (Optional)</span>}
              >
                <Select
                  placeholder="Select enquiry"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                >
                  {enquiries.map(enq => (
                    <Option key={enq.EnquiryNumber} value={enq.EnquiryNumber}>
                      ENQ#{enq.EnquiryNumber} - {enq.ProductDescription.substring(0, 20)}...
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="DeliveredDate"
                label={<span style={{ fontWeight: 500 }}>Delivery Date (Optional)</span>}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  disabledDate={(current) => current && current < dayjs().startOf('day')}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Status"
                label={<span style={{ fontWeight: 500 }}>Status</span>}
                rules={[{ required: true }]}
              >
                <Select>
                  <Option value="Pending">Pending</Option>
                  <Option value="Approved">Approved</Option>
                  <Option value="Rejected">Rejected</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="Remarks"
            label={<span style={{ fontWeight: 500 }}>Remarks (Optional)</span>}
          >
            <TextArea
              rows={3}
              placeholder="Any additional notes about this order"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PurchaseOrderManagement;