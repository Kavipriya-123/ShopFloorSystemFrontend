import React, { useEffect, useState, useRef } from "react";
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
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
  MinusCircleOutlined,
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
  const [availableProcesses, setAvailableProcesses] = useState([]);

  const showToast = (message, type = "success") => {
    toast[type](message, {
      position: "bottom-right",
      autoClose: 3000,
    });
  };

  const columnDefs = [
    {
      headerName: "PRODUCT ID",
      field: "ProductId",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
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
        fontWeight: 500,
      },
    },
    {
      headerName: "CODE",
      field: "Code",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "MODEL",
      field: "Model",
      width: 150,
      sortable: true,
      filter: "agTextColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "REVISION NO",
      field: "RevNo",
      width: 200,
      sortable: true,
      filter: "agNumberColumnFilter",
      cellStyle: { padding: "0 12px", display: "flex", alignItems: "center" },
    },
    {
      headerName: "PROCESSES",
      field: "Processes",
      flex: 2,
      cellRenderer: (params) => {
        if (!params.data.Processes || !params.data.Processes.length)
          return <Text type="secondary">No steps</Text>;
        return (
          <ul style={{ margin: 0, paddingLeft: 16 }}>
            {params.data.Processes.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        );
      },
    },
    {
      headerName: "ACTIONS",
      width: 200,
      cellStyle: {
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        padding: "0 12px",
      },
      cellRenderer: (params) => (
        <div style={{ display: "flex", gap: "8px" }}>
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
              }}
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

  const fetchProcesses = async () => {
  try {
    const response = await axios.get("http://localhost:8090/processes/all");
    setAvailableProcesses(response.data.data || []);
  } catch (error) {
    showToast("Failed to fetch processes", "error");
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

      const payload = {
        ...values,
        Processes: values.Processes || [],
      };

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
        showToast("Product updated successfully");
      } else {
        await axios.post(`${API_URL}/create`, payload);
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
      Processes: product.Processes || [],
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
    fetchProcesses();
  }, []);

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />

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
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff" }}
        style={{
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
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
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading Products...</span>'
            }
            overlayNoRowsTemplate={
              '<span class="ag-overlay-no-rows-center">No Products found</span>'
            }
            getRowHeight={() => 48}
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
        width={700}
      >
        <Form form={form} layout="vertical" size="large">
          <Form.Item
            label="Product ID"
            name="ProductId"
          >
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
            rules={[{ required: true, message: "Please enter revision number!" }]}
          >
            <Input type="number" placeholder="Enter revision number" />
          </Form.Item>

          {/* Extra: Dynamic Processes */}
          <Form.Item
            label="Processes"
            name="Processes"
            rules={[{ required: true, message: "Please select at least one process!" }]}
          >
            <Select
              mode="multiple"
              placeholder="Select processes for this product"
              allowClear
              showSearch
              optionFilterProp="children"
              style={{ width: "100%" }}
            >
              {availableProcesses.map((proc) => (
                <Select.Option key={proc.OpNo} value={proc.Name}>
                  {proc.Name} ({proc.Department})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

        </Form>
      </Modal>
    </div>
  );
};

export default ProductOverview;
