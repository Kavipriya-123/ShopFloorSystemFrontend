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
  Tooltip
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
      headerName: "PRODUCT ID",
      field: "ProductId",
      width: 150,
      sortable: true,
      filter: 'agTextColumnFilter',
      cellStyle: { 
        padding: "0 12px",
        display: "flex",
        alignItems: "center"
      },
    },
    {
      headerName: "NAME",
      field: "Name",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: "flex",
        alignItems: "center",
        fontWeight: 500
      },
    },
    {
      headerName: "CODE",
      field: "Code",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: "flex",
        alignItems: "center"
      },
    },
    {
      headerName: "MODEL",
      field: "Model",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: "flex",
        alignItems: "center"
      },
    },
    {
      headerName: "REVISION NO",
      field: "RevNo",
      width: 200,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { 
        padding: "0 12px",
        display: "flex",
        alignItems: "center"
      },
    },
    {
      headerName: "ACTIONS",
      width: 200,
      sortable: false,
      filter: false,
      cellStyle: { 
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "0 12px",
      },
      cellRenderer: (params) => (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
          <Tooltip title="Edit Product">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ 
                backgroundColor: "#1890ff", 
                borderColor: "#1890ff",
                width: 28,
                height: 28,
                minWidth: 28,
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            />
          </Tooltip>
          <Tooltip title="Delete Product">
            <Popconfirm
              title="Are you sure to delete this product?"
              onConfirm={() => handleDelete(params.data.ProductId)}
              okText={<><CheckOutlined /> Yes</>}
              cancelText={<><CloseOutlined /> No</>}
              placement="left"
              icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                danger
                style={{ 
                  width: 28,
                  height: 28,
                  minWidth: 28,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              />
            </Popconfirm>
          </Tooltip>
        </div>
      ),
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
        (product.Name && product.Name.toLowerCase().includes(value.toLowerCase())) ||
        (product.Code && product.Code.toString().includes(value)) ||
        (product.Model && product.Model.toLowerCase().includes(value.toLowerCase()))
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
        .ag-theme-alpine .ag-header {
          background: #fafafa;
          border-bottom: 2px solid #e8e8e8;
          font-weight: 600;
        }
        .ag-theme-alpine .ag-header-cell {
          border-right: 1px solid #e8e8e8;
        }
        .ag-theme-alpine .ag-row {
          border-bottom: 1px solid #f0f0f0;
        }
        .ag-theme-alpine .ag-row:hover {
          background-color: #f8f9fa !important;
        }
        .ag-theme-alpine .ag-cell {
          display: flex;
          align-items: center;
          padding: 0 12px;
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
        headStyle={{ 
          borderBottom: "1px solid #e6eaf1", 
          background: "#f5f7fa",
          padding: "16px 24px"
        }}
        bodyStyle={{ 
          padding: "16px 0 0 0",
          backgroundColor: "#ffffff"
        }}
        style={{
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        <div
          className="ag-theme-alpine"
          style={{
            height: "calc(100vh - 220px)",
            width: "100%",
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
            {editingId ? (
              <EditOutlined
                style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
              />
            ) : (
              <PlusOutlined
                style={{ color: "#13c2c2", fontSize: 20, marginRight: 8 }}
              />
            )}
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
            {editingId ? "Update Product" : "Add Product"}
          </Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Form.Item 
            label={<span style={{ fontWeight: 500 }}>Product ID</span>} 
            name="ProductId"
          >
            <Input 
              placeholder="Auto-generated" 
              disabled 
              style={{ borderRadius: 4, backgroundColor: "#f5f5f5" }}
            />
          </Form.Item>
          
          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Name</span>}
            name="Name"
            rules={[{ required: true, message: "Please enter product name!" }]}
          >
            <Input 
              placeholder="Enter product name" 
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
          
          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Code</span>}
            name="Code"
            rules={[{ required: true, message: "Please enter product code!" }]}
          >
            <Input 
              placeholder="Enter product code" 
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
          
          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Model</span>}
            name="Model"
            rules={[{ required: true, message: "Please enter product model!" }]}
          >
            <Input 
              placeholder="Enter product model" 
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
          
          <Form.Item
            label={<span style={{ fontWeight: 500 }}>Revision No</span>}
            name="RevNo"
            rules={[
              { required: true, message: "Please enter revision number!" },
            ]}
          >
            <Input 
              type="number" 
              placeholder="Enter revision number" 
              style={{ borderRadius: 4 }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductOverview;