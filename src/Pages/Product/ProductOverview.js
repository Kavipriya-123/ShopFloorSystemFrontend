import React, { useEffect, useState, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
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
  InputNumber,
  Avatar
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const { Title, Text } = Typography;

const API_URL = "http://localhost:8090/products";

const ProductOverview = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredProducts, setFilteredProducts] = useState([]);
  const gridRef = useRef();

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

  const columnDefs = [
    {
      headerName: "Product ID",
      field: "ProductId",
      width: 120,
      cellClass: ["vertical-middle"],
      sortable: true,
      filter: 'agTextColumnFilter',
      cellStyle: { padding: "0 12px" },
    },
    {
      headerName: "Name",
      field: "Name",
      width: 180,
      sortable: true,
      filter: "agTextColumnFilter",
      cellClass: ["vertical-middle"],
      cellStyle: { padding: "0 12px" },
    },
    {
      headerName: "Code",
      field: "Code",
      width: 120,
      sortable: true,
      filter: "agTextColumnFilter",
      cellClass: ["vertical-middle"],
      cellStyle: { padding: "0 12px"},
    },
    {
      headerName: "Model",
      field: "Model",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellClass: ["vertical-middle"],
      cellStyle: { padding: "0 12px"},
    },
    {
      headerName: "Revision No",
      field: "RevNo",
      width: 120,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellClass: ["vertical-middle"],
      cellStyle: { padding: "0 12px" },
    },
    {
      headerName: "Actions",
      width: 150,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit Product">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete Product">
            <Popconfirm
              title="Are you sure to delete this product?"
              onConfirm={() => handleDelete(params.data.ProductId)}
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

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      setProducts(response.data.data);
      setFilteredProducts(response.data.data);
    } catch (error) {
      showToast("Failed to fetch products", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredProducts(products);
      return;
    }
    const filtered = products.filter(
      (product) =>
        product.ProductId.toString().includes(value) ||
        (product.Name &&
          product.Name.toLowerCase().includes(value.toLowerCase())) ||
        (product.Code && product.Code.toString().includes(value)) ||
        (product.Model &&
          product.Model.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredProducts(filtered);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast("Product updated successfully");
      } else {
        await axios.post(`${API_URL}/create`, values);
        showToast("Product created successfully");
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchProducts();
    } catch (error) {
      showToast("Operation failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.ProductId);
    form.setFieldsValue({
      ProductId: product.ProductId,
      Name: product.Name,
      Code: product.Code,
      Model: product.Model,
      RevNo: product.RevNo,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("Product deleted successfully");
      fetchProducts();
    } catch (error) {
      showToast("Failed to delete product", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />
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
        .vertical-middle {
          display:flex;
          align-items:center;
        }

        /* small responsive tweak: ensure tooltip/popups not clipped */
        .custom-ag-theme .ag-root-wrapper {
          overflow: visible !important;
        }
      `}</style>
      <Card
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <div style={{ display: "flex", alignItems: "center" }}>
                <FileTextOutlined
                  style={{ color: "#1890ff", fontSize: 28, marginRight: 12 }}
                />
                <div>
                  <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
                    Product Management
                  </Title>
                  <Text type="secondary">
                    Manage all Product records in the system
                  </Text>
                </div>
              </div>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search Products..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{
                    width: 280,
                    background: "#f5f7fa",
                    borderColor: "#e6eaf1",
                  }}
                  size="large"
                />
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  size="large"
                  style={{
                    backgroundColor: "#13c2c2",
                    borderColor: "#13c2c2",
                    fontWeight: 500,
                  }}
                  onClick={() => {
                    setIsModalVisible(true);
                    setEditingId(null);
                    form.resetFields();
                  }}
                >
                  Add Product
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{ borderBottom: "1px solid #e6eaf1", 
          background: "#f5f7fa" ,
        padding: "16px 24px"
      }}
        bodyStyle={{ padding: "16px 0 0 0", }}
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
            rowData={filteredProducts}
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
              minWidth: 170,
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
              '<span class="ag-overlay-loading-center">Loading Products...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No Products found</span>'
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
            <EditOutlined
              style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
            />
            <span style={{ fontSize: 18, fontWeight: 500 }}>
              {editingId ? "Edit Product" : "Add Product"}
            </span>
          </div>
        }
        visible={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={600}
        footer={[
          <Button key="back" onClick={handleCancel} size="large">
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
              backgroundColor: "#1890ff",
              borderColor: "#1890ff",
            }}
          >
            {editingId ? "Update Product" : "Add Product"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Form.Item label="Product ID" name="ProductId">
            <Input placeholder="Auto-generated" disabled />
          </Form.Item>
          <Form.Item
            label="Name"
            name="Name"
            rules={[{ required: true, message: "Please enter product name!" }]}
          >
            <Input placeholder="Enter product name" />
          </Form.Item>
          <Form.Item
            label="Code"
            name="Code"
            rules={[{ required: true, message: "Please enter product code!" }]}
          >
            <Input placeholder="Enter product code" />
          </Form.Item>
          <Form.Item
            label="Model"
            name="Model"
            rules={[{ required: true, message: "Please enter product model!" }]}
          >
            <Input placeholder="Enter product model" />
          </Form.Item>
          <Form.Item
            label="Revision No"
            name="RevNo"
            rules={[
              { required: true, message: "Please enter revision number!" },
            ]}
          >
            <Input type="number" placeholder="Enter revision number" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductOverview;
