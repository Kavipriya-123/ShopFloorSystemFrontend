// import React, { useState, useEffect, useRef } from 'react';
// import { AgGridReact } from 'ag-grid-react';
// import 'ag-grid-community/styles/ag-grid.css';
// import 'ag-grid-community/styles/ag-theme-alpine.css';
// import { 
//   Button, 
//   Modal, 
//   Form, 
//   Input, 
//   Space, 
//   Typography, 
//   Card, 
//   Row, 
//   Col,
//   Popconfirm,
//   Tooltip,
//   Tag,
//   Select,
//   Spin,
//   DatePicker,
//   InputNumber,
//   Alert
// } from 'antd';
// import { 
//   PlusOutlined, 
//   EditOutlined, 
//   DeleteOutlined, 
//   SearchOutlined,
//   CheckOutlined,
//   CloseOutlined,
//   ExclamationCircleOutlined
// } from '@ant-design/icons';
// import axios from 'axios';
// import dayjs from 'dayjs';
// import { toast, ToastContainer } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';

// const { Title, Text } = Typography;
// const { Option } = Select;
// const { TextArea } = Input;

// const API_URL = 'http://localhost:8090/employee';
// const DEPARTMENT_API_URL = 'http://localhost:8090/department';
// const ROLE_API_URL = 'http://localhost:8090/role';

// const EmployeeManagement = () => {
//   const [employees, setEmployees] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [isModalVisible, setIsModalVisible] = useState(false);
//   const [form] = Form.useForm();
//   const [editingId, setEditingId] = useState(null);
//   const [searchText, setSearchText] = useState('');
//   const [filteredEmployees, setFilteredEmployees] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [optionsLoading, setOptionsLoading] = useState(false);
//   const [optionsError, setOptionsError] = useState(null);
//   const gridRef = useRef();

//   // Toast configuration
//   const showToast = (message, type = 'success') => {
//     toast[type](message, {
//       position: "bottom-right",
//       autoClose: 3000,
//       hideProgressBar: false,
//       closeOnClick: true,
//       pauseOnHover: true,
//       draggable: true,
//       progress: undefined,
//     });
//   };

//   // Column definitions for AG-Grid
//   const columnDefs = [
//     { 
//       headerName: 'EMPLOYEE ID', 
//       field: 'EmployeesId', 
//       width: 150,
//       cellClass: ["vertical-middle"],
//       headerClass: "header-center",
//       sortable: true,
//       filter: 'agNumberColumnFilter',
//       cellStyle: { padding: "0 12px" },
//        filterParams: {
//       suppressFilterButton: true,  // This hides the filter icon
//       buttons: [],                // Removes Apply/Reset buttons
//       closeOnApply: true          // Applies filter immediately
//     }

// },
//     { 
//       headerName: 'NAME', 
//       field: 'Name', 
//       width: 180,
//       cellClass: ["vertical-middle"],
//       sortable: true,
//       filter: 'agTextColumnFilter'
//     },
//     { 
//       headerName: 'EMAIL', 
//       field: 'Email', 
//       width: 220,
//       sortable: true,
//       filter: 'agTextColumnFilter'
//     },
//     { 
//       headerName: 'DEPARTMENT', 
//       field: 'DepartmentsId', 
//       width: 150,
//       cellRenderer: (params) => {
//         if (!Array.isArray(departments)) return <Tag color="default">Not assigned</Tag>;
//         const dept = departments.find(d => d.DepartmentsId === params.value);
//         return dept ? dept.Name : <Tag color="default">Not assigned</Tag>;
//       }
//     },
//     { 
//       headerName: 'ROLE', 
//       field: 'RolesId', 
//       width: 150,
//       cellRenderer: (params) => {
//         if (!Array.isArray(roles)) return <Tag color="default">Not assigned</Tag>;
//         const role = roles.find(r => r.RolesId === params.value);
//         return role ? role.Name : <Tag color="default">Not assigned</Tag>;
//       }
//     },

//     { 
//       headerName: 'STATUS', 
//       field: 'Status', 
//       width: 120,
//       cellRenderer: (params) => (
//         <Tag color={params.value === 'active' ? 'green' : 'red'}>
//           {params.value ? params.value.charAt(0).toUpperCase() + params.value.slice(1) : 'Inactive'}
//         </Tag>
//       )
//     },
//     { 
//       headerName: 'CREATED AT', 
//       field: 'CreatedAt', 
//       width: 180,
//       valueFormatter: (params) => dayjs(params.value).format('DD MMM YYYY, hh:mm A'),
//       sortable: true,
//       filter: 'agDateColumnFilter'
//     },
//     { 
//       headerName: 'UPDATED AT', 
//       field: 'UpdatedAt', 
//       width: 180,
//       valueFormatter: (params) => dayjs(params.value).format('DD MMM YYYY, hh:mm A'),
//       sortable: true,
//       filter: 'agDateColumnFilter'
//     },
//     {
//       headerName: 'ACTIONS',
//       width: 150,
//       pinned: 'right',
//       cellRenderer: (params) => (
//         <Space size="middle">
//           <Tooltip title="Edit employee">
//             <Button
//               type="primary"
//               shape="circle"
//               icon={<EditOutlined />}
//               size="small"
//               onClick={() => handleEdit(params.data)}
//               style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
//             />
//           </Tooltip>
//           <Tooltip title="Delete employee">
//             <Popconfirm
//               title="Are you sure to delete this employee?"
//               onConfirm={() => handleDelete(params.data.EmployeesId)}
//               okText={<><CheckOutlined /> Yes</>}
//               cancelText={<><CloseOutlined /> No</>}
//               placement="left"
//               icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
//             >
//               <Button
//                 type="primary"
//                 shape="circle"
//                 icon={<DeleteOutlined />}
//                 size="small"
//                 danger
//               />
//             </Popconfirm>
//           </Tooltip>
//         </Space>
//       ),
//       suppressHeaderMenuButton: true,
//       sortable: false,
//       filter: false
//     },
//   ];

//   // Fetch employees from API
//   const fetchEmployees = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(`${API_URL}/all`);
//       const data = response.data.data || response.data || [];
//       setEmployees(data);
//       setFilteredEmployees(data);
//     } catch (error) {
//       const errorMsg = error.response?.data?.message || 'Failed to fetch employees';
//       showToast(errorMsg, 'error');
//       console.error('Error fetching employees:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Fetch departments and roles
//   const fetchOptions = async () => {
//     setOptionsLoading(true);
//     setOptionsError(null);
//     try {
//       const [deptResponse, rolesResponse] = await Promise.all([
//         axios.get(`${DEPARTMENT_API_URL}/all`),
//         axios.get(`${ROLE_API_URL}/all`)
//       ]);
      
//       // Handle different response structures
//       const deptData = Array.isArray(deptResponse.data) 
//         ? deptResponse.data 
//         : (deptResponse.data.data || []);
      
//       const rolesData = Array.isArray(rolesResponse.data) 
//         ? rolesResponse.data 
//         : (rolesResponse.data.data || []);
      
//       setDepartments(deptData);
//       setRoles(rolesData);
//     } catch (error) {
//       console.error('Error fetching options:', error);
//       setOptionsError(error.message);
//       showToast('Failed to load department/role options', 'error');
//     } finally {
//       setOptionsLoading(false);
//     }
//   };

//   // Handle search functionality
//   const handleSearch = (value) => {
//     setSearchText(value);
//     if (!value) {
//       setFilteredEmployees(employees);
//       return;
//     }
//     const filtered = employees.filter(employee => 
//       (employee.Name && employee.Name.toLowerCase().includes(value.toLowerCase())) ||
//       (employee.Email && employee.Email.toLowerCase().includes(value.toLowerCase())) ||
//       (employee.EmployeesId && employee.EmployeesId.toString().includes(value))
//     );
//     setFilteredEmployees(filtered);
//   };

//   // Handle create or update employee
//   const handleSubmit = async () => {
//     try {
//       const values = await form.validateFields();
      
//       setLoading(true);
      
//       // For new employees, set the default password if not provided
//       if (!editingId && !values.Password) {
//         values.Password = 'Abcd123456$';
//       }
      
//       if (editingId) {
//         // Don't send password if not changed
//         if (!values.Password) {
//           delete values.Password;
//         }
//         await axios.put(`${API_URL}/${editingId}`, values);
//         showToast('Employee updated successfully');
//       } else {
//         await axios.post(`${API_URL}/add`, values);
//         showToast('Employee created successfully');
//       }
      
//       setIsModalVisible(false);
//       form.resetFields();
//       setEditingId(null);
//       fetchEmployees();
//     } catch (error) {
//       const errorMsg = error.response?.data?.message || 'Operation failed';
//       showToast(errorMsg, 'error');
//       console.error('Error submitting form:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle edit button click
//   const handleEdit = (employee) => {
//     setEditingId(employee.EmployeesId);
//     form.setFieldsValue({
//       Name: employee.Name,
//       Email: employee.Email,
//       DepartmentsId: employee.DepartmentsId,
//       RolesId: employee.RolesId,
//       Status: employee.Status,
//       Password: '', // Clear password field for security
//     });
//     setIsModalVisible(true);
//   };

//   // Handle add new employee button click
//   const handleAddNew = () => {
//     setEditingId(null);
//     // form.setFieldsValue({
//     //   Status: 'employee.Status' // Set default status
//     //   // Password will be set automatically in handleSubmit
//     // });
//     setIsModalVisible(true);
//   };

//   // Handle delete button click
//   const handleDelete = async (id) => {
//     try {
//       setLoading(true);
//       await axios.delete(`${API_URL}/${id}`);
//       showToast('Employee deleted successfully');
//       fetchEmployees();
//     } catch (error) {
//       const errorMsg = error.response?.data?.message || 'Failed to delete employee';
//       showToast(errorMsg, 'error');
//       console.error('Error deleting employee:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle modal cancel
//   const handleCancel = () => {
//     setIsModalVisible(false);
//     form.resetFields();
//     setEditingId(null);
//   };

//   // Initial data fetch
//   useEffect(() => {
//     fetchEmployees();
//     fetchOptions();
//   }, []);

//   return (
//     <div style={{ padding: '24px' }}>
//       <ToastContainer />
//        {/* ======= Styles to fix filter popup overlap & alignment ======= */}
//       <style>{`
//         /* Ensure popup sits above everything */
//         .custom-ag-theme .ag-popup {
//           z-index: 9999;
//         }

//         /* Filter popup container styling */
//         .custom-ag-theme .ag-filter {
//           min-width: 260px;
//           max-width: 380px;
//           background: #ffffff;
//           border-radius: 8px;
//           box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
//           padding: 10px;
//           box-sizing: border-box;
//         }

//         /* Layout inside filter: stack the operator select and input nicely */
//         .custom-ag-theme .ag-filter .ag-filter-body {
//           display: flex;
//           flex-direction: column;
//           gap: 8px;
//         }

//         /* The text input inside AG filter */
//         .custom-ag-theme .ag-filter input.ag-input-field-input {
//           height: 36px !important;
//           line-height: 1;
//           padding: 6px 10px 6px 36px !important; /* left padding to allow space for icon */
//           font-size: 14px;
//           border-radius: 6px;
//           border: 1px solid #e6eaf0;
//           box-sizing: border-box;
//         }

//         /* Operator select (Equals / Contains) styling */
//         .custom-ag-theme .ag-filter .ag-filter-type,
//         .custom-ag-theme .ag-filter .ag-filter-params {
//           display:flex;
//           align-items:center;
//           gap:8px;
//         }
//         .custom-ag-theme .ag-filter select.ag-select {
//           height: 36px !important;
//           padding: 6px 10px !important;
//           border-radius: 6px;
//           border: 1px solid #e6eaf0;
//           background: #fff;
//           box-sizing: border-box;
//         }

//         /* Place the small icon to the left inside popup header (if present) */
//         .custom-ag-theme .ag-filter .ag-filter-header {
//           position: relative;
//           padding-left: 36px;
//         }
//         .custom-ag-theme .ag-filter .ag-filter-header .ag-icon {
//           position: absolute;
//           left: 10px;
//           top: 50%;
//           transform: translateY(-50%);
//           opacity: 0.55;
//           pointer-events: none;
//         }

//         /* Header cell icons spacing (so header icons don't overlap text) */
//         .custom-ag-theme .ag-header-cell .ag-header-cell-label .ag-icon {
//           margin-left: 6px;
//           opacity: 0.85;
//         }

//         /* row appearance similar to your design */
//         .custom-ag-theme .ag-header {
//           background: #ffffff;
//           border-bottom: 1px solid #f0f0f0;
//         }
//         .vertical-middle {
//           display:flex;
//           align-items:center;
//         }

//         /* small responsive tweak: ensure tooltip/popups not clipped */
//         .custom-ag-theme .ag-root-wrapper {
//           overflow: visible !important;
//         }
          
//       `}</style>

//       <Card 
//         bordered={false}
//         title={
//           <Row justify="space-between" align="middle">
//             <Col>
//               <Title level={4} style={{ margin: 0, color: '#1d1d1d' }}>Employee Management</Title>
//               <Text type="secondary">Manage all employee records in the system</Text>
//             </Col>
//             <Col>
//               <Space>
//                 <Input
//                   placeholder="Search employees..."
//                   prefix={<SearchOutlined />}
//                   allowClear
//                   onChange={(e) => handleSearch(e.target.value)}
//                   style={{ width: 280 }}
//                   size="large"
//                 />
//                 <Button
//                   type="primary"
//                   icon={<PlusOutlined />}
//                   onClick={handleAddNew}
//                   size="large"
//                   style={{ 
//                     backgroundColor: '#13c2c2',
//                     borderColor: '#13c2c2',
//                     fontWeight: 500
//                   }}
//                 >
//                   Add Employee
//                 </Button>
//               </Space>
//             </Col>
//           </Row>
//         }
//           headStyle={{
//           borderBottom: "1px solid #f0f0f0",
//           backgroundColor: "#ffffff",
//           padding: "16px 24px",
//         }}
//         bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff" }}
//         styles={{
//           borderRadius: 8,
//           header: { borderBottom: '1px solid #f0f0f0' },
//           body: { padding: '16px 0 0 0' }
//         }}
//       >
//         <div 
//           className="ag-theme-alpine custom-ag-theme" 
//           style={{ 
//             height: 'calc(100vh - 220px)', 
//             width: '100%',
//             borderRadius: 8,
//             boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)'
//           }}
//         >
          
//           <AgGridReact
//             ref={gridRef}
//             rowData={filteredEmployees}
//             columnDefs={columnDefs}
//             pagination={true}
//             paginationPageSize={20}
//             loading={loading}
//             animateRows={true}
//             suppressCellFocus={true}
//             popupParent={typeof document !== "undefined" ? document.body : undefined}
//             defaultColDef={{
//               resizable: true,
//               sortable: true,
//               filter: true,
//               flex: 1,
//               minWidth: 150,
//                cellStyle: {
//                 lineHeight: "1.5",
//                 padding: "8px 12px",
//               },
//               filterParams: {
//                 suppressAndOrCondition: true,
//                 buttons: [],
//                 closeOnApply: true,
//                 debounceMs: 200,
//               },
//             }}
//             overlayLoadingTemplate={
//               '<span class="ag-overlay-loading-center">Loading employees...</span>'
//             }
//             overlayNoRowsTemplate={
//               '<span style="ag-overlay-no-rows-center">No employees found</span>'
//             }
//             // rowClassRules={{
//             //   'row-even': 'node.rowIndex % 2 === 0',
//             //   'row-odd': 'node.rowIndex % 2 !== 0',
//             // }}
//              getRowHeight={() => 48}
//             suppressRowHoverHighlight={false}
//             suppressCellSelection={true}
//           />
//         </div>
//       </Card>

//       <Modal
//         title={
//           <div style={{ display: 'flex', alignItems: 'center' }}>
//             {editingId ? (
//               <>
//                 <EditOutlined style={{ color: '#1890ff', fontSize: 20, marginRight: 8 }} />
//                 <span style={{ fontSize: 18, fontWeight: 500 }}>Edit Employee</span>
//               </>
//             ) : (
//               <>
//                 <PlusOutlined style={{ color: '#13c2c2', fontSize: 20, marginRight: 8 }} />
//                 <span style={{ fontSize: 18, fontWeight: 500 }}>Create New Employee</span>
//               </>
//             )}
//           </div>
//         }
//         open={isModalVisible}
//         onOk={handleSubmit}
//         onCancel={handleCancel}
//         confirmLoading={loading}
//         width={700}
//         footer={[
//           <Button 
//             key="back" 
//             onClick={handleCancel}
//             size="large"
//             style={{ padding: '0 24px' }}
//           >
//             Cancel
//           </Button>,
//           <Button 
//             key="submit" 
//             type="primary" 
//             loading={loading} 
//             onClick={handleSubmit}
//             size="large"
//             style={{ 
//               padding: '0 24px',
//               backgroundColor: editingId ? '#1890ff' : '#13c2c2',
//               borderColor: editingId ? '#1890ff' : '#13c2c2'
//             }}
//           >
//             {editingId ? 'Update Employee' : 'Create Employee'}
//           </Button>,
//         ]}
//         styles={{ body: { padding: '24px 0' } }}
//       >
//         <Form 
//           form={form} 
//           layout="vertical"
//           size="large"
//         >
//           {optionsError && (
//             <Alert
//               message="Error loading options"
//               description={optionsError}
//               type="error"
//               showIcon
//               style={{ marginBottom: 24 }}
//             />
//           )}

//           <Row gutter={24}>
//             <Col span={12}>
//               <Form.Item
//                 name="Name"
//                 label={<span style={{ fontWeight: 500 }}>Full Name</span>}
//                 rules={[{ required: true, message: 'Please input employee name!' }]}
//               >
//                 <Input 
//                   placeholder="e.g. John Doe" 
//                   style={{ borderRadius: 4 }}
//                 />
//               </Form.Item>
//             </Col>
//             <Col span={12}>
//               <Form.Item
//                 name="Email"
//                 label={<span style={{ fontWeight: 500 }}>Email</span>}
//                 rules={[
//                   { required: false, message: 'Please input email!' },
//                   { type: 'email', message: 'Please enter a valid email!' }
//                 ]}
//               >
//                 <Input 
//                   placeholder="e.g. john.doe@company.com" 
//                   style={{ borderRadius: 4 }}
//                 />
//               </Form.Item>
//             </Col>
//           </Row>

//           <Row gutter={24}>
//             <Col span={12}>
//               <Form.Item
//                 name="DepartmentsId"
//                 label={<span style={{ fontWeight: 500 }}>Department</span>}
//                 rules={[{ required: true, message: 'Please select department!' }]}
//               >
//                 <Select
//                   placeholder={optionsLoading ? "Loading departments..." : "Select department"}
//                   style={{ borderRadius: 4 }}
//                   loading={optionsLoading}
//                   disabled={optionsLoading || optionsError}
//                 >
//                   {departments.map(dept => (
//                     <Option key={dept.DepartmentsId} value={dept.DepartmentsId}>
//                       {dept.Name}
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col span={12}>
//               <Form.Item
//                 name="RolesId"
//                 label={<span style={{ fontWeight: 500 }}>Role</span>}
//                 rules={[{ required: true, message: 'Please select role!' }]}
//               >
//                 <Select
//                   placeholder={optionsLoading ? "Loading roles..." : "Select role"}
//                   style={{ borderRadius: 4 }}
//                   loading={optionsLoading}
//                   disabled={optionsLoading || optionsError}
//                 >
//                   {roles.map(role => (
//                     <Option key={role.RolesId} value={role.RolesId}>
//                       {role.Name}
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//           </Row>

//           <Form.Item
//             name="Status"
//             label={<span style={{ fontWeight: 500 }}>Status</span>}
//            //initialValue="inactive"
            
//           >
//             <Select placeholder="Select status"
//               style={{ borderRadius: 4 }}
//             >
//               <Option value="active">Active</Option>
//               <Option value="inactive">Inactive</Option>
//             </Select>
//           </Form.Item>

//           {editingId && (
//             <Form.Item
//               name="Password"
//               label={<span style={{ fontWeight: 500 }}>New Password (Leave blank to keep current)</span>}
//             >
//               <Input.Password 
//                 placeholder="Enter new password" 
//                 style={{ borderRadius: 4 }}
//               />
//             </Form.Item>
//           )}

//           {/* Hidden password field for new employees */}
//           {!editingId && (
//             <Form.Item
//               name="Password"
//               style={{ display: 'none' }}
//             >
//               <Input type="hidden" />
//             </Form.Item>
//           )}
//         </Form>
//       </Modal>
//     </div>
//   );
// };

// export default EmployeeManagement;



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
  Spin,
  Alert
} from 'antd';
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  SearchOutlined,
  CheckOutlined,
  CloseOutlined
} from '@ant-design/icons';
import axios from 'axios';
import dayjs from 'dayjs';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const { Title, Text } = Typography;
const { Option } = Select;

const API_URL = 'http://localhost:8090/employee';
const DEPARTMENT_API_URL = 'http://localhost:8090/department';
const ROLE_API_URL = 'http://localhost:8090/role';

const EmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionsError, setOptionsError] = useState(null);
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

  // Column definitions for AG-Grid
  const columnDefs = [
    { 
      headerName: 'EMPLOYEE ID', 
      field: 'EmployeesId', 
      width: 150,
      cellClass: ["vertical-middle"],
      headerClass: "header-center",
      sortable: true,
      filter: 'agNumberColumnFilter',
      cellStyle: { padding: "0 12px" },
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true
      }
    },
    { 
      headerName: 'NAME', 
      field: 'Name', 
      width: 180,
      cellClass: ["vertical-middle"],
      sortable: true,
      filter: 'agTextColumnFilter'
    },
    { 
      headerName: 'EMAIL', 
      field: 'Email', 
      width: 220,
      sortable: true,
      filter: 'agTextColumnFilter'
    },
    { 
      headerName: 'DEPARTMENT', 
      field: 'Department.DepartmentsId', 
      width: 150,
      cellRenderer: (params) => {
        if (!Array.isArray(departments) )return <Tag color="default">Not assigned</Tag>;
        // const dept = departments.find(d => d.DepartmentsId === params.value);
        const dept = departments.find(d => d.DepartmentsId === Number(params.value));
        return dept ? <Tag color="blue">{dept.Name}</Tag> : <Tag color="default">Not assigned</Tag>;
      },
      filter: 'agSetColumnFilter',
      filterParams: {
        values: departments.map(dept => dept.Name),
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true
      }
    },
    { 
      headerName: 'ROLE', 
      field: 'Role.RolesId', 
      width: 150,
      cellRenderer: (params) => {
        if (!Array.isArray(roles)) return <Tag color="default">Not assigned</Tag>;
        // const role = roles.find(r => r.RolesId === params.value);
        const role = roles.find(r => r.RolesId === Number(params.value));
        console.log(`Role id =${params.value}`);
        return role ? <Tag color="geekblue">{role.Name}</Tag> : <Tag color="default">Not assigned</Tag>;
      },
      filter: 'agSetColumnFilter',
      filterParams: {
        values: roles.map(role => role.Name),
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true
      }
    },
    { 
      headerName: 'STATUS', 
      field: 'Status', 
      width: 120,
      cellRenderer: (params) => (
        <Tag color={params.value === 'active' ? 'green' : 'red'}>
          {params.value ? params.value.charAt(0).toUpperCase() + params.value.slice(1) : 'Inactive'}
        </Tag>
      ),
      filter: 'agSetColumnFilter',
      filterParams: {
        values: ['active', 'inactive'],
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true
      }
    },
    { 
      headerName: 'CREATED AT', 
      field: 'CreatedAt', 
      width: 180,
      valueFormatter: (params) => dayjs(params.value).format('DD MMM YYYY, hh:mm A'),
      sortable: true,
      filter: 'agDateColumnFilter',
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true
      }
    },
    { 
      headerName: 'UPDATED AT', 
      field: 'UpdatedAt', 
      width: 180,
      valueFormatter: (params) => dayjs(params.value).format('DD MMM YYYY, hh:mm A'),
      sortable: true,
      filter: 'agDateColumnFilter',
      filterParams: {
        suppressFilterButton: true,
        buttons: [],
        closeOnApply: true
      }
    },
    {
      headerName: 'ACTIONS',
      width: 150,
      pinned: 'right',
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit employee">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
            />
          </Tooltip>
          <Tooltip title="Delete employee">
            <Popconfirm
              title="Are you sure to delete this employee?"
              onConfirm={() => handleDelete(params.data.EmployeesId)}
              okText={<><CheckOutlined /> Yes</>}
              cancelText={<><CloseOutlined /> No</>}
              placement="left"
              icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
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
      filter: false
    },
  ];

  // Fetch employees from API
  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/all`);
      const data = response.data.data || response.data || [];
      setEmployees(data);
      setFilteredEmployees(data);
      console.log('Employees data:', data); // Debug log
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch employees';
      showToast(errorMsg, 'error');
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments and roles
  const fetchOptions = async () => {
    setOptionsLoading(true);
    setOptionsError(null);
    try {
      const [deptResponse, rolesResponse] = await Promise.all([
        axios.get(`${DEPARTMENT_API_URL}/all`),
        axios.get(`${ROLE_API_URL}/all`)
      ]);
      
      const deptData = deptResponse.data.data || [];
      const rolesData = rolesResponse.data.data || [];
      
      setDepartments(deptData);
      setRoles(rolesData);
      
      console.log('Departments data:', deptData); // Debug log
      console.log('Roles data:', rolesData); // Debug log
    } catch (error) {
      console.error('Error fetching options:', error);
      setOptionsError(error.message);
      showToast('Failed to load department/role options', 'error');
    } finally {
      setOptionsLoading(false);
    }
  };

  // Handle search functionality
  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredEmployees(employees);
      return;
    }
    const filtered = employees.filter(employee => 
      (employee.Name && employee.Name.toLowerCase().includes(value.toLowerCase())) ||
      (employee.Email && employee.Email.toLowerCase().includes(value.toLowerCase())) ||
      (employee.EmployeesId && employee.EmployeesId.toString().includes(value))
    );
    setFilteredEmployees(filtered);
  };

  // Handle create or update employee
  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      setLoading(true);
      
      if (!editingId && !values.Password) {
        values.Password = 'Abcd123456$';
      }
      
      if (editingId) {
        if (!values.Password) {
          delete values.Password;
        }
        await axios.put(`${API_URL}/${editingId}`, values);
        showToast('Employee updated successfully');
      } else {
        await axios.post(`${API_URL}/add`, values);
        showToast('Employee created successfully');
      }
      
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchEmployees();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Operation failed';
      showToast(errorMsg, 'error');
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (employee) => {
    setEditingId(employee.EmployeesId);
    form.setFieldsValue({
      Name: employee.Name,
      Email: employee.Email,
      DepartmentsId: employee.DepartmentsId,
      RolesId: employee.RolesId,
      Status: employee.Status,
      Password: '',
    });
    setIsModalVisible(true);
  };

  // Handle add new employee button click
  const handleAddNew = () => {
    setEditingId(null);
    setIsModalVisible(true);
  };

  // Handle delete button click
  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${API_URL}/${id}`);
      showToast('Employee deleted successfully');
      fetchEmployees();
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Failed to delete employee';
      showToast(errorMsg, 'error');
      console.error('Error deleting employee:', error);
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
    fetchEmployees();
    fetchOptions();
  }, []);

  return (
    <div style={{ padding: '24px' }}>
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
              <Title level={4} style={{ margin: 0, color: '#1d1d1d' }}>Employee Management</Title>
              <Text type="secondary">Manage all employee records in the system</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search employees..."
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
                    backgroundColor: '#13c2c2',
                    borderColor: '#13c2c2',
                    fontWeight: 500
                  }}
                >
                  Add Employee
                </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{
          borderBottom: "1px solid #f0f0f0",
          backgroundColor: "#ffffff",
          padding: "16px 24px",
        }}
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff" }}
        styles={{
          borderRadius: 8,
          header: { borderBottom: '1px solid #f0f0f0' },
          body: { padding: '16px 0 0 0' }
        }}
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
            rowData={filteredEmployees}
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
              '<span class="ag-overlay-loading-center">Loading employees...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No employees found</span>'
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
                <span style={{ fontSize: 18, fontWeight: 500 }}>Edit Employee</span>
              </>
            ) : (
              <>
                <PlusOutlined style={{ color: '#13c2c2', fontSize: 20, marginRight: 8 }} />
                <span style={{ fontSize: 18, fontWeight: 500 }}>Create New Employee</span>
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
            {editingId ? 'Update Employee' : 'Create Employee'}
          </Button>,
        ]}
        styles={{ body: { padding: '24px 0' } }}
      >
        <Form 
          form={form} 
          layout="vertical"
          size="large"
        >
          {optionsError && (
            <Alert
              message="Error loading options"
              description={optionsError}
              type="error"
              showIcon
              style={{ marginBottom: 24 }}
            />
          )}

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="Name"
                label={<span style={{ fontWeight: 500 }}>Full Name</span>}
                rules={[{ required: true, message: 'Please input employee name!' }]}
              >
                <Input 
                  placeholder="e.g. John Doe" 
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="Email"
                label={<span style={{ fontWeight: 500 }}>Email</span>}
                rules={[
                  { required: false, message: 'Please input email!' },
                  { type: 'email', message: 'Please enter a valid email!' }
                ]}
              >
                <Input 
                  placeholder="e.g. john.doe@company.com" 
                  style={{ borderRadius: 4 }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={24}>
            <Col span={12}>
              <Form.Item
                name="DepartmentsId"
                label={<span style={{ fontWeight: 500 }}>Department</span>}
                rules={[{ required: true, message: 'Please select department!' }]}
              >
                <Select
                  placeholder={optionsLoading ? "Loading departments..." : "Select department"}
                  style={{ borderRadius: 4 }}
                  loading={optionsLoading}
                  disabled={optionsLoading || optionsError}
                >
                  {departments.map(dept => (
                    <Option key={dept.DepartmentsId} value={dept.DepartmentsId}>
                      {dept.Name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="RolesId"
                label={<span style={{ fontWeight: 500 }}>Role</span>}
                rules={[{ required: true, message: 'Please select role!' }]}
              >
                <Select
                  placeholder={optionsLoading ? "Loading roles..." : "Select role"}
                  style={{ borderRadius: 4 }}
                  loading={optionsLoading}
                  disabled={optionsLoading || optionsError}
                >
                  {roles.map(role => (
                    <Option key={role.RolesId} value={role.RolesId}>
                      {role.Name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="Status"
            label={<span style={{ fontWeight: 500 }}>Status</span>}
          >
            <Select placeholder="Select status"
              style={{ borderRadius: 4 }}
            >
              <Option value="active">Active</Option>
              <Option value="inactive">Inactive</Option>
            </Select>
          </Form.Item>

          {editingId && (
            <Form.Item
              name="Password"
              label={<span style={{ fontWeight: 500 }}>New Password (Leave blank to keep current)</span>}
            >
              <Input.Password 
                placeholder="Enter new password" 
                style={{ borderRadius: 4 }}
              />
            </Form.Item>
          )}

          {!editingId && (
            <Form.Item
              name="Password"
              style={{ display: 'none' }}
            >
              <Input type="hidden" />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default EmployeeManagement;
