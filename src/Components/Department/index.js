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
  DatePicker,
  InputNumber,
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
  const [empWithoutRoleId2, setEmpWithoutRoleId2] = useState([]);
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
      flex: 1,
      minWidth: 180,
      cellClass: "vertical-middle",
      sortable: true,
      filter: 'agTextColumnFilter',
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
    },
    { 
      headerName: 'HEAD OF DEPARTMENT', 
      field: 'HOD',
      flex: 1,
      minWidth: 200,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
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
      flex: 1,
      minWidth: 220,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      cellRenderer: (params) => params.data.HOD?.Email || <Tag color="default">Not assigned</Tag>
    },
    { 
      headerName: 'CREATED AT', 
      field: 'CreatedAt', 
      flex: 1,
      minWidth: 180,
      cellClass: "vertical-middle",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center'
      },
      valueFormatter: (params) => dayjs(params.value).format('DD/MM/YYYY, hh:mm A'),
      sortable: true,
      filter: 'agDateColumnFilter'
    },
    {
      headerName: 'ACTIONS',
      width: 120,
      pinned: 'right',
      cellClass: "actions-cell",
      cellStyle: { 
        padding: "0 12px",
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      },
      cellRenderer: (params) => (
        <Space size="small">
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
      filter: false,
      resizable: false
    },
  ];

  // Fetch departments and employees from API
  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptResponse, empResponse] = await Promise.all([
        axios.get(`${API_URL}/all`),
        axios.get('http://localhost:8090/employee/all') ,
      ]);
      
      setDepartments(deptResponse.data.data);
      setFilteredDepartments(deptResponse.data.data);
      setEmployees(empResponse.data.data);
      //from the empResponse, filter employees without RolesId2
      console.log(empResponse.data.data);
      const empWithoutRoleId2 = empResponse.data.data.filter(emp => emp.RolesId!==2);
      setEmpWithoutRoleId2(empWithoutRoleId2);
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
      `}</style>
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
        headStyle={{ 
          borderBottom: '1px solid #f0f0f0',
          backgroundColor: "#ffffff",
          padding: "16px 24px",
         }}
        bodyStyle={{ padding: '16px 0 0 0' }}
          style={{
          borderRadius: 8,
          boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
          overflow: "hidden",
        }}
      >
        <div 
          className="ag-theme-alpine custom-ag-theme" 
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
              '<span class="ag-overlay-loading-center">Loading departments...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No departments found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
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
            rules={[{ required: false, message: 'Please select HOD!' }]}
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
              {empWithoutRoleId2.map(emp => (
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