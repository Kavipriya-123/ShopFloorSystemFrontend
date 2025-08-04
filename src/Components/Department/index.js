import React, { useState, useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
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
  Avatar
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  CheckOutlined,
  CloseOutlined,
  UserOutlined
} from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const { Title, Text } = Typography;
const { Option } = Select;

const API_URL = 'http://localhost:8090/department';

const DepartmentManagement = () => {
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const gridRef = useRef();

  // Toast configuration
  const showToast = (message, type = 'success') => {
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
      headerName: 'DEPARTMENT NAME', 
      field: 'Name', 
      width: 200,
      cellClass: 'text-bold',
      sortable: true,
      filter: 'agTextColumnFilter'
    },
    { 
      headerName: 'HEAD OF DEPARTMENT', 
      field: 'HOD',
      width: 220,
      cellRenderer: (params) => {
        if (!params.data.HOD) return <Tag color="default">Not assigned</Tag>;
        return (
          <Space>
            <Avatar 
              size="small" 
              src={params.data.HOD?.avatar} 
              icon={<UserOutlined />}
            />
            <span>{params.data.HOD?.Name}</span>
          </Space>
        );
      }
    },
    { 
      headerName: 'HOD EMAIL', 
      field: 'HOD.Email',
      width: 220,
      cellRenderer: (params) => params.data.HOD?.Email || <Tag color="default">Not assigned</Tag>
    },
    { 
      headerName: 'CREATED AT', 
      field: 'CreatedAt', 
      width: 180,
      valueFormatter: (params) => dayjs(params.value).format('DD MMM YYYY, hh:mm A'),
      sortable: true,
      filter: 'agDateColumnFilter'
    },
    {
      headerName: 'ACTIONS',
      width: 140,
      pinned: 'right',
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit department">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
            />
          </Tooltip>
          <Tooltip title="Delete department">
            <Popconfirm
              title={
                <div>
                  <p>Are you sure to delete this department?</p>
                  {params.data.employeeCount > 0 && (
                    <p style={{ color: '#ff4d4f' }}>
                      Warning: {params.data.employeeCount} employee(s) are assigned to this department.
                    </p>
                  )}
                </div>
              }
              onConfirm={() => handleDelete(params.data.DepartmentsId)}
              okText={<><CheckOutlined /> Yes</>}
              cancelText={<><CloseOutlined /> No</>}
              placement="left"
              icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
              disabled={params.data.employeeCount > 0}
            >
              <Button
                type="primary"
                shape="circle"
                icon={<DeleteOutlined />}
                size="small"
                danger
                disabled={params.data.employeeCount > 0}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressMenu: true,
      sortable: false,
      filter: false
    },
  ];

  // Fetch departments and employees from API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptResponse, empResponse] = await Promise.all([
        axios.get(`${API_URL}/all`),
        axios.get('http://localhost:8090/department/all') // Adjust this URL as needed
      ]);
      
      setDepartments(deptResponse.data.data);
      setFilteredDepartments(deptResponse.data.data);
      setEmployees(empResponse.data.data);
    } catch (error) {
     showToast('Failed to fetch data', 'error');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredDepartments(departments);
      return;
    }
    const filtered = departments.filter(dept => 
      dept.Name.toLowerCase().includes(value.toLowerCase()) ||
      (dept.HOD?.Name && dept.HOD.Name.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredDepartments(filtered);
  };

  // Handle create or update department
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      if (editingId) {
        // Update existing department
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast('Department updated successfully');
      } else {
        // Create new department
        await axios.post(`${API_URL}/add`, values);
        showToast('Department created successfully');
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Operation failed';
      showToast(errorMsg, 'error');
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (department) => {
    setEditingId(department.DepartmentsId);
    form.setFieldsValue({
      Name: department.Name,
      HOD_EmployeesId: department.HOD_EmployeesId
    });
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast('Department deleted successfully');
      fetchData();
    } catch (error) {
      showToast('Failed to delete department', 'error');
      console.error('Error deleting department:', error);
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
    fetchData();
  }, []);

  return (
    <div style={{ padding: '24px' }}>
      <ToastContainer />
      <Card 
        bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: '#1d1d1d' }}>Department Management</Title>
              <Text type="secondary">Manage all departments in the system</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search departments..."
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
                    backgroundColor: '#13c2c2',
                    borderColor: '#13c2c2',
                    fontWeight: 500
                  }}
                >
                  Add Department
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{ borderBottom: '1px solid #f0f0f0' }}
        bodyStyle={{ padding: '16px 0 0 0' }}
      >
        <div 
          className="ag-theme-alpine" 
          style={{ 
            height: 'calc(100vh - 220px)', 
            width: '100%',
            borderRadius: 8,
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)'
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={filteredDepartments}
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
              minWidth: 180,
            }}
            overlayLoadingTemplate={
              '<span class="ag-overlay-loading-center">Loading departments...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="padding: 10px; border: 2px solid #f0f0f0; background: #fafafa; color: #888;">No departments found</span>'
            }
            rowClassRules={{
              'row-even': 'node.rowIndex % 2 === 0',
              'row-odd': 'node.rowIndex % 2 !== 0',
            }}
          />
        </div>
      </Card>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {editingId ? (
              <>
                <EditOutlined style={{ color: '#1890ff', fontSize: 20, marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: 500 }}>Edit Department</span>
              </>
            ) : (
              <>
                <PlusOutlined style={{ color: '#13c2c2', fontSize: 20, marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: 500 }}>Create New Department</span>
              </>
            )}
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
            style={{ padding: '0 24px' }}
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
              padding: '0 24px',
              backgroundColor: editingId ? '#1890ff' : '#13c2c2',
              borderColor: editingId ? '#1890ff' : '#13c2c2'
            }}
          >
            {editingId ? 'Update Department' : 'Create Department'}
          </Button>,
        ]}
        bodyStyle={{ padding: '24px 0' }}
      >
        <Form 
          form={form} 
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="Name"
            label={<span style={{ fontWeight: 500 }}>Department Name</span>}
            rules={[{ required: true, message: 'Please input department name!' }]}
          >
            <Input 
              placeholder="e.g. Engineering" 
              style={{ borderRadius: 4 }}
            />
          </Form.Item>

          <Form.Item
            name="HOD_EmployeesId"
            label={<span style={{ fontWeight: 500 }}>Head of Department</span>}
            rules={[{ required: true, message: 'Please select HOD!' }]}
          >
            <Select
              showSearch
              placeholder="Select HOD"
              optionFilterProp="children"
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
              style={{ width: '100%' }}
            >
              {employees.map(emp => (
                <Option 
                  key={emp.EmployeesId} 
                  value={emp.EmployeesId}
                >
                  <Space>
                    <Avatar size="small" src={emp.avatar} icon={<UserOutlined />} />
                    <span>{emp.Name} ({emp.Email})</span>
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DepartmentManagement;