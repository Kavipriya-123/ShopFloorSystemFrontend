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
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "../../Auth/AuthforJWT";

import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";
ModuleRegistry.registerModules([AllCommunityModule]);

const { Title, Text } = Typography;
const { Option } = Select;

const API_URL = "http://localhost:8090/mboms";

const MBOMOverview = () => {
  const { user } = useAuth();
  const [mboms, setMboms] = useState([]);
  const [assemblyBoms, setAssemblyBoms] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredMboms, setFilteredMboms] = useState([]);
  const gridRef = useRef();

  const showToast = (message, type = "success") => {
    toast[type](message, {
      position: "bottom-right",
      autoClose: 3000,
      closeOnClick: true,
      pauseOnHover: true,
    });
  };

  const columnDefs = [
    { headerName: "MBOM ID", field: "MBOMId", width: 120, sortable: true, filter: "agNumberColumnFilter" },
    {
      headerName: "DOCUMENT NO",
      field: "DocNo",
      width: 160,
      cellRenderer: (params) => (
        <div style={{ display: "flex", alignItems: "center" }}>
          <FileTextOutlined style={{ marginRight: 8, color: "#1890ff" }} />
          <span style={{ fontWeight: 500 }}>{params.value}</span>
        </div>
      ),
    },
    {
      headerName: "ASSEMBLY BOM",
      field: "AssemblyBOM.DocNo",
      width: 180,
      cellRenderer: (params) => {
        const doc = params.data?.AssemblyBOM?.DocNo;
        const id = params.data?.AssemblyBOMId;
        return doc ? <div><div style={{ fontWeight:500 }}>{doc}</div><div style={{fontSize:12,color:"#666"}}>ID: {id}</div></div> : <Tag color="orange">Assembly ID: {id}</Tag>;
      }
    },
    {
      headerName: "CUSTOMER",
      field: "Customer.CustomerName",
      width: 180,
      cellRenderer: (params) => {
        const name = params.data?.Customer?.CustomerName;
        const id = params.data?.CustomerId;
        return name ? <div><div style={{fontWeight:500}}>{name}</div><div style={{fontSize:12,color:"#666"}}>ID: {id}</div></div> : <Tag color="orange">Customer ID: {id}</Tag>;
      }
    },
    {
      headerName: "PRODUCT",
      field: "Product.Name",
      width: 180,
      cellRenderer: (params) => {
        const name = params.data?.Product?.Name;
        const id = params.data?.ProductId;
        return name ? <div><div style={{fontWeight:500}}>{name}</div><div style={{fontSize:12,color:"#666"}}>ID: {id}</div></div> : <Tag color="orange">Product ID: {id}</Tag>;
      }
    },
    { headerName: "REV", field: "RevNo", width: 100, cellRenderer: (p) => <Tag color="blue">Rev {p.value}</Tag> },
    { headerName: "REV DATE", field: "RevDate", width: 140, valueFormatter: (p) => p.value ? dayjs(p.value).format("DD MMM YYYY") : "-" },
    {
      headerName: "CREATED AT",
      field: "CreatedAt",
      width: 180,
      valueFormatter: (p) => p.value ? dayjs(p.value).format("DD MMM YYYY, hh:mm A") : "-"
    },
    {
      headerName: "ACTIONS",
      width: 180,
      pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit MBOM">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete MBOM">
            <Popconfirm
              title="Are you sure to delete this MBOM?"
              onConfirm={() => handleDelete(params.data.MBOMId)}
              okText={<><CheckOutlined /> Yes</>}
              cancelText={<><CloseOutlined /> No</>}
              placement="left"
              icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
            >
              <Button type="primary" shape="circle" icon={<DeleteOutlined />} size="small" danger />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressHeaderMenuButton: true,
      sortable: false,
      filter: false,
    },
  ];

  const fetchMboms = async () => {
    setLoading(true);
    try {
      const [mbomRes, assemblyRes, productRes, customerRes, employeeRes] = await Promise.all([
        axios.get(`${API_URL}/all`),
        axios.get("http://localhost:8090/assemblyboms/all"),
        axios.get("http://localhost:8090/products/all"),
        axios.get("http://localhost:8090/customers/all"),
        axios.get("http://localhost:8090/employee/all").catch(() => ({ data: { data: [] } })), // fallback
      ]);

      const mbomsData = mbomRes.data.data || [];
      setMboms(mbomsData);
      setFilteredMboms(mbomsData);

      setAssemblyBoms(assemblyRes.data.data || []);
      setProducts(productRes.data.data || []);
      setCustomers(customerRes.data.data || []);
      setEmployees(employeeRes.data.data || []);

    } catch (error) {
      showToast("Failed to fetch MBOMs", "error");
      console.error("Error fetching MBOM data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) return setFilteredMboms(mboms);
    const v = value.toLowerCase();
    const filtered = mboms.filter((m) =>
      (m.MBOMId && m.MBOMId.toString().includes(v)) ||
      (m.DocNo && m.DocNo.toLowerCase().includes(v)) ||
      (m.RevNo && m.RevNo.toString().includes(v)) ||
      (m.AssemblyBOM && m.AssemblyBOM.DocNo && m.AssemblyBOM.DocNo.toLowerCase().includes(v)) ||
      (m.Customer && m.Customer.CustomerName && m.Customer.CustomerName.toLowerCase().includes(v)) ||
      (m.Product && m.Product.Name && m.Product.Name.toLowerCase().includes(v))
    );
    setFilteredMboms(filtered);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (values.RevDate) values.RevDate = values.RevDate.toISOString();

      setLoading(true);
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast("MBOM updated successfully");
      } else {
        await axios.post(`${API_URL}/create`, values);
        showToast("MBOM created successfully");
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchMboms();
    } catch (error) {
      const errMsg = error.response?.data?.message || "Operation failed";
      showToast(errMsg, "error");
      console.error("Error submitting MBOM form:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (mbom) => {
    setEditingId(mbom.MBOMId);
    form.setFieldsValue({
      MBOMId: mbom.MBOMId,
      AssemblyBOMId: mbom.AssemblyBOMId,
      CustomerId: mbom.CustomerId,
      ProductId: mbom.ProductId,
      DocNo: mbom.DocNo,
      RevNo: mbom.RevNo,
      RevDate: mbom.RevDate ? dayjs(mbom.RevDate) : null,
      PreparedBy: mbom.PreparedBy,
      CheckedBy: mbom.CheckedBy,
      ApprovedBy: mbom.ApprovedBy,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast("MBOM deleted successfully");
      fetchMboms();
    } catch (error) {
      showToast("Failed to delete MBOM", "error");
      console.error("Error deleting MBOM:", error);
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
    fetchMboms();
    // eslint-disable-next-line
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
                MBOM Management
              </Title>
              <Text type="secondary">Manage MBOM records and linkage to Assembly BOMs</Text>
            </Col>
            <Col>
              <Space>
                <Input placeholder="Search MBOMs..." prefix={<SearchOutlined />} allowClear onChange={(e)=>handleSearch(e.target.value)} style={{ width: 320 }} size="large" />
                <Button type="primary" icon={<EditOutlined />} onClick={()=> { setIsModalVisible(true); form.resetFields(); setEditingId(null); }} >New MBOM</Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{ borderBottom: "1px solid #f0f0f0" }}
        bodyStyle={{ padding: "16px 0 0 0" }}
      >
        <div className="ag-theme-alpine" style={{height: "calc(100vh - 220px)", width: "100%", borderRadius: 8}}>
          <AgGridReact
            ref={gridRef}
            rowData={filteredMboms}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            defaultColDef={{ resizable: true, sortable: true, filter: true, flex: 1, minWidth: 120 }}
            overlayLoadingTemplate={'<span class="ag-overlay-loading-center">Loading MBOMs...</span>'}
            overlayNoRowsTemplate={'<span style="padding: 10px;">No MBOMs found</span>'}
          />
        </div>
      </Card>

      <Modal
        title={<div style={{display:"flex",alignItems:"center"}}><EditOutlined style={{color:"#1890ff",fontSize:20,marginRight:8}} /><span style={{fontSize:18,fontWeight:500}}>{editingId ? "Edit MBOM" : "New MBOM"}</span></div>}
        visible={isModalVisible}
        onOk={handleSubmit}
        onCancel={handleCancel}
        confirmLoading={loading}
        width={900}
        footer={[
          <Button key="back" onClick={handleCancel} size="large">Cancel</Button>,
          <Button key="submit" type="primary" loading={loading} onClick={handleSubmit} size="large" style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}>
            {editingId ? "Update MBOM" : "Create MBOM"}
          </Button>,
        ]}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={8}>
              <Form.Item name="MBOMId" label={<span style={{fontWeight:500}}>MBOM ID</span>}>
                <Input placeholder="Auto-generated" disabled style={{ backgroundColor: "#f5f5f5" }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="DocNo" label={<span style={{fontWeight:500}}>Document Number</span>} rules={[{ required: true, message: "Please enter document number!" }]}>
                <Input placeholder="e.g. MBOM-001" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="RevNo" label={<span style={{fontWeight:500}}>Revision Number</span>} rules={[{ required: true, message: "Please enter revision number!" }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="AssemblyBOMId" label={<span style={{fontWeight:500}}>Assembly BOM</span>} rules={[{ required: true, message: "Select an Assembly BOM" }]}>
                <Select showSearch placeholder="Select Assembly BOM" optionLabelProp="label" filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                  {assemblyBoms.map(a => (
                    <Option key={a.BOMId} value={a.BOMId} label={`${a.DocNo} (${a.BOMId})`}>
                      <div><div style={{fontWeight:500}}>{a.DocNo}</div><div style={{fontSize:12,color:"#666"}}>ID: {a.BOMId}</div></div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="CustomerId" label={<span style={{fontWeight:500}}>Customer</span>} rules={[{ required: true, message: "Please select a customer!" }]}>
                <Select showSearch placeholder="Select a customer" optionFilterProp="children">
                  {customers.map(c => <Option key={c.CustomerId} value={c.CustomerId}>{c.CustomerName}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="ProductId" label={<span style={{fontWeight:500}}>Product</span>} rules={[{ required: true, message: "Please select a product!" }]}>
                <Select showSearch placeholder="Select product">
                  {products.map(p => <Option key={p.ProductId} value={p.ProductId}>{p.Name}</Option>)}
                </Select>
              </Form.Item>
            </Col>

            <Col span={12}>
              <Form.Item name="RevDate" label={<span style={{fontWeight:500}}>Revision Date</span>} rules={[{ required: true, message: "Please select revision date!" }]}>
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={8}>
              <Form.Item name="PreparedBy" label={<span style={{fontWeight:500}}>Prepared By</span>} rules={[{ required: true }]}>
                <Select showSearch placeholder="Select employee">
                  {employees.map(e => <Option key={e.EmployeesId} value={e.EmployeesId}>{e.Name || e.EmployeeName}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="CheckedBy" label={<span style={{fontWeight:500}}>Checked By</span>} rules={[{ required: true }]}>
                <Select showSearch placeholder="Select employee">
                  {employees.map(e => <Option key={e.EmployeesId} value={e.EmployeesId}>{e.Name || e.EmployeeName}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="ApprovedBy" label={<span style={{fontWeight:500}}>Approved By</span>} rules={[{ required: true }]}>
                <Select showSearch placeholder="Select employee">
                  {employees.map(e => <Option key={e.EmployeesId} value={e.EmployeesId}>{e.Name || e.EmployeeName}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default MBOMOverview;
