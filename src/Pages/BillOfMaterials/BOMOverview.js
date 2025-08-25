// import React, { useState, useEffect, useRef } from "react";
// import { AgGridReact } from "ag-grid-react";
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
//   DatePicker,
//   InputNumber,
//   Avatar
// } from "antd";
// import {
//   PlusOutlined,
//   EditOutlined,
//   DeleteOutlined,
//   SearchOutlined,
//   CheckOutlined,
//   CloseOutlined,
//   FileTextOutlined,
// } from "@ant-design/icons";
// import axios from "axios";
// import dayjs from "dayjs";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";
// import { useAuth } from "../../Auth/AuthforJWT";

// import { ModuleRegistry, AllCommunityModule } from "ag-grid-community";

// ModuleRegistry.registerModules([AllCommunityModule]);

// const { Title, Text } = Typography;
// const { Option } = Select;

// const API_URL = "http://localhost:8090/assemblyboms";

// const BOMOverview = () => {
//   const { user } = useAuth(); // Get current user
//   const [boms, setBoms] = useState([]);
//   const [customers, setCustomers] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [employees, setEmployees] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [isModalVisible, setIsModalVisible] = useState(false);
//   const [form] = Form.useForm();
//   const [editingId, setEditingId] = useState(null);
//   const [searchText, setSearchText] = useState("");
//   const [filteredBoms, setFilteredBoms] = useState([]);
//   const gridRef = useRef();

//   // Toast configuration
//   const showToast = (message, type = "success") => {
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

//   // Enhanced column definitions for AG-Grid
//   const columnDefs = [
//     {
//       headerName: "BOM ID",
//       field: "BOMId",
//       width: 180,
//        cellClass: ["vertical-middle"],
//       sortable: true,
//       filter: 'agTextColumnFilter',
//       cellStyle: { padding: "0 12px" },
//     },
//     {
//       headerName: "DOCUMENT NO",
//       field: "DocNo",
//       width: 180,
//       sortable: true,
//       filter: "agTextColumnFilter",
//       cellRenderer: (params) => (
//         <div style={{ display: "flex", alignItems: "center" }}>
//           <FileTextOutlined style={{ marginRight: 8, color: "#1890ff" }} />
//           <span style={{ fontWeight: 500 }}>{params.value}</span>
//         </div>
//       ),
//     },
//     {
//       headerName: "CUSTOMER",
//       field: "Customer.CustomerName",
//       width: 180,
//       sortable: true,
//       filter: "agTextColumnFilter",
//       cellRenderer: (params) => {
//         const customerName = params.data?.Customer?.CustomerName;
//         const customerId = params.data?.CustomerId;
//         return customerName ? (
//           <div>
//             <div style={{ fontWeight: 500 }}>{customerName}</div>
//             <div style={{ fontSize: "12px", color: "#666" }}>
//               ID: {customerId}
//             </div>
//           </div>
//         ) : (
//           <Tag color="orange">Customer ID: {customerId}</Tag>
//         );
//       },
//     },
//     {
//       headerName: "PRODUCT",
//       field: "Product.Name",
//       width: 180,
//       sortable: true,
//       filter: "agTextColumnFilter",
//       cellRenderer: (params) => {
//         const productName = params.data?.Product?.Name;
//         const productId = params.data?.ProductId;
//         return productName ? (
//           <div>
//             <div style={{ fontWeight: 500 }}>{productName}</div>
//             <div style={{ fontSize: "12px", color: "#666" }}>
//               ID: {productId}
//             </div>
//           </div>
//         ) : (
//           <Tag color="orange">Product ID: {productId}</Tag>
//         );
//       },
//     },
//     {
//       headerName: "REVISION",
//       field: "RevNo",
//       width: 120,
//       sortable: true,
//       filter: "agNumberColumnFilter",
//       cellRenderer: (params) => <Tag color="blue">Rev {params.value}</Tag>,
//     },
//     {
//       headerName: "REVISION DATE",
//       field: "RevDate",
//       width: 140,
//       valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"),
//       sortable: true,
//       filter: "agDateColumnFilter",
//     },
//     {
//       headerName: "PREPARED BY",
//       field: "Creator.Name",
//       width: 150,
//       sortable: true,
//       filter: "agTextColumnFilter",
//       cellRenderer: (params) => {
//         const employeeName = params.data?.Creator?.Name;
//         const preparedBy = params.data?.PreparedBy;
//         return employeeName ? (
//           <div>
//             <div style={{ fontWeight: 500 }}>{employeeName}</div>
//             <div style={{ fontSize: "12px", color: "#666" }}>
//               ID: {preparedBy}
//             </div>
//           </div>
//         ) : (
//           <Tag color="default">Employee ID: {preparedBy}</Tag>
//         );
//       },
//     },
//     {
//       headerName: "CHECKED BY",
//       field: "Checker.Name",
//       width: 150,
//       sortable: true,
//       filter: "agTextColumnFilter",
//       cellRenderer: (params) => {
//         const employeeName = params.data?.Checker?.Name;
//         const checkedBy = params.data?.CheckedBy;
//         return employeeName ? (
//           <div>
//             <div style={{ fontWeight: 500 }}>{employeeName}</div>
//             <div style={{ fontSize: "12px", color: "#666" }}>
//               ID: {checkedBy}
//             </div>
//           </div>
//         ) : (
//           <Tag color="default">Employee ID: {checkedBy}</Tag>
//         );
//       },
//     },
//     {
//       headerName: "APPROVED BY",
//       field: "Approver.Name",
//       width: 150,
//       sortable: true,
//       filter: "agTextColumnFilter",
//       cellRenderer: (params) => {
//         const employeeName = params.data?.Approver?.Name;
//         const approvedBy = params.data?.ApprovedBy;
//         return employeeName ? (
//           <div>
//             <div style={{ fontWeight: 500 }}>{employeeName}</div>
//             <div style={{ fontSize: "12px", color: "#666" }}>
//               ID: {approvedBy}
//             </div>
//           </div>
//         ) : (
//           <Tag color="default">Employee ID: {approvedBy}</Tag>
//         );
//       },
//     },
//     {
//       headerName: "CREATED AT",
//       field: "CreatedAt",
//       width: 180,
//       valueFormatter: (params) =>
//         dayjs(params.value).format("DD/MM/YYYY, hh:mm A"),
//       sortable: true,
//       filter: "agDateColumnFilter",
//     },
//     {
//       headerName: "ACTIONS",
//       width: 180,
//       pinned: "right",
//       cellRenderer: (params) => (
//         <Space size="middle">
//           <Tooltip title="Edit BOM">
//             <Button
//               type="primary"
//               shape="circle"
//               icon={<EditOutlined />}
//               size="small"
//               onClick={() => handleEdit(params.data)}
//               style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
//             />
//           </Tooltip>
//           <Tooltip title="Delete BOM">
//             <Popconfirm
//               title="Are you sure to delete this BOM?"
//               onConfirm={() => handleDelete(params.data.BOMId)}
//               okText={
//                 <>
//                   <CheckOutlined /> Yes
//                 </>
//               }
//               cancelText={
//                 <>
//                   <CloseOutlined /> No
//                 </>
//               }
//               placement="left"
//               icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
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
//       filter: false,
//     },
//   ];

//   // Fetch BOMs from API and extract related data
//   const fetchBoms = async () => {
//     setLoading(true);
//     try {
//       const response = await axios.get(`${API_URL}/all`);
//       const bomsData = response.data.data;
//       setBoms(bomsData);
//       setFilteredBoms(bomsData);

//       // Extract unique customers from the BOM data
//       const uniqueCustomers = [];
//       const customerIds = new Set();
//       bomsData.forEach((bom) => {
//         if (bom.Customer && !customerIds.has(bom.Customer.CustomerId)) {
//           customerIds.add(bom.Customer.CustomerId);
//           uniqueCustomers.push(bom.Customer);
//         }
//       });
//       setCustomers(uniqueCustomers);

//       // Extract unique products from the BOM data
//       const uniqueProducts = [];
//       const productIds = new Set();
//       bomsData.forEach((bom) => {
//         if (bom.Product && !productIds.has(bom.Product.ProductId)) {
//           productIds.add(bom.Product.ProductId);
//           uniqueProducts.push(bom.Product);
//         }
//       });
//       setProducts(uniqueProducts);

//       // Extract unique employees from the BOM data (Creator, Checker, Approver)
//       const uniqueEmployees = [];
//       const employeeIds = new Set();
//       bomsData.forEach((bom) => {
//         [bom.Creator, bom.Checker, bom.Approver].forEach((employee) => {
//           if (employee && !employeeIds.has(employee.EmployeesId)) {
//             employeeIds.add(employee.EmployeesId);
//             uniqueEmployees.push({
//               EmployeesId: employee.EmployeesId,
//               EmployeeName: employee.Name,
//             });
//           }
//         });
//       });
//       setEmployees(uniqueEmployees);
//     } catch (error) {
//       showToast("Failed to fetch BOMs", "error");
//       console.error("Error fetching BOMs:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle search functionality
//   const handleSearch = (value) => {
//     setSearchText(value);
//     if (!value) {
//       setFilteredBoms(boms);
//       return;
//     }
//     const filtered = boms.filter(
//       (bom) =>
//         bom.BOMId.toString().includes(value) ||
//         bom.DocNo.toLowerCase().includes(value.toLowerCase()) ||
//         bom.RevNo.toString().includes(value) ||
//         (bom.Customer?.CustomerName &&
//           bom.Customer.CustomerName.toLowerCase().includes(
//             value.toLowerCase()
//           )) ||
//         (bom.Product?.Name &&
//           bom.Product.Name.toLowerCase().includes(value.toLowerCase())) ||
//         (bom.Creator?.Name &&
//           bom.Creator.Name.toLowerCase().includes(value.toLowerCase())) ||
//         (bom.Checker?.Name &&
//           bom.Checker.Name.toLowerCase().includes(value.toLowerCase())) ||
//         (bom.Approver?.Name &&
//           bom.Approver.Name.toLowerCase().includes(value.toLowerCase()))
//     );
//     setFilteredBoms(filtered);
//   };

//   // Handle create or update BOM
//   const handleSubmit = async () => {
//     try {
//       const values = await form.validateFields();

//       // Format the date if it exists - send as ISO string
//       if (values.RevDate) {
//         values.RevDate = values.RevDate.toISOString();
//       }

//       console.log("Current user object:", user);

//       // Automatically set user information
//       const userId =
//         user?.EmployeesId ||
//         user?.id ||
//         user?.userId ||
//         user?.employeeId ||
//         user?.EmployeeId;

//       if (!userId) {
//         console.error("No valid user ID found in user object:", user);
//         showToast(
//           "User information not available. Please login again.",
//           "error"
//         );
//         return;
//       }

//       console.log("Form values being submitted:", values);

//       setLoading(true);
//       if (editingId) {
//         // Update existing BOM
//         await axios.put(`${API_URL}/${editingId}`, values);
//         showToast("BOM updated successfully");
//       }

//       setIsModalVisible(false);
//       form.resetFields();
//       setEditingId(null);
//       fetchBoms();
//     } catch (error) {
//       const errorMsg = error.response?.data?.message || "Operation failed";
//       showToast(errorMsg, "error");
//       console.error("Error submitting form:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle edit button click
//   const handleEdit = (bom) => {
//     setEditingId(bom.BOMId);
//     form.setFieldsValue({
//       BOMId: bom.BOMId,
//       CustomerId: bom.CustomerId,
//       ProductId: bom.ProductId,
//       DocNo: bom.DocNo,
//       RevNo: bom.RevNo,
//       RevDate: bom.RevDate ? dayjs(bom.RevDate) : null,
//       PreparedBy: bom.PreparedBy,
//       CheckedBy: bom.CheckedBy,
//       ApprovedBy: bom.ApprovedBy,
//     });
//     setIsModalVisible(true);
//   };

//   // Handle delete button click
//   const handleDelete = async (id) => {
//     try {
//       setLoading(true);
//       await axios.delete(`${API_URL}/${id}`);
//       showToast("BOM deleted successfully");
//       fetchBoms();
//     } catch (error) {
//       showToast("Failed to delete BOM", "error");
//       console.error("Error deleting BOM:", error);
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
//     fetchBoms();
//   }, []);

//   return (
//     <div style={{ padding: "24px" }}>
//       <ToastContainer />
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
//               <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>
//                 Assembly BOM Management
//               </Title>
//               <Text type="secondary">
//                 Manage all Assembly Bill of Materials records in the system
//               </Text>
//             </Col>
//             <Col>
//               <Space>
//                 <Input
//                   placeholder="Search BOMs..."
//                   prefix={<SearchOutlined />}
//                   allowClear
//                   onChange={(e) => handleSearch(e.target.value)}
//                   style={{ width: 280 }}
//                   size="large"
//                 />
//               </Space>
//             </Col>
//           </Row>
//         }
//         headStyle={{ borderBottom: "1px solid #f0f0f0",
//           backgroundColor: "#ffffff",
//           padding: "16px 24px",
//          }}
//         bodyStyle={{ padding: "16px 0 0 0" }}
//         style={{
//           borderRadius: 8,
//           boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
//           overflow: "hidden",
//         }}
//       >
//         <div
//           className="ag-theme-alpine custom-ag-theme"
//           style={{
//             height: "calc(100vh - 220px)",
//             width: "100%",
//             borderRadius: 8,
//             boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
//           }}
//         >
//           <AgGridReact
//             ref={gridRef}
//             rowData={filteredBoms}
//             columnDefs={columnDefs}
//             pagination={true}
//             paginationPageSize={20}
//             loading={loading}
//             animateRows={true}
//             suppressCellFocus={true}
//              popupParent={typeof document !== "undefined" ? document.body : undefined}
//             defaultColDef={{
//               resizable: true,
//               sortable: true,
//               filter: true,
//               minWidth: 170,
//                cellStyle: {
//                 lineHeight: "1.5",
//                 padding: "8px 12px",
//               },
//                filterParams: {
//                 suppressAndOrCondition: true,
//                 buttons: [],
//                 closeOnApply: true,
//                 debounceMs: 200,
//               },
//             }}
//             overlayLoadingTemplate={
//               '<span class="ag-overlay-loading-center">Loading BOMs...</span>'
//             }
//             overlayNoRowsTemplate={
//               '<span style="ag-overlay-no-rows-center">No BOMs found</span>'
//             }
//               getRowHeight={() => 48}
//             suppressRowHoverHighlight={false}
//             suppressCellSelection={true}
//           />
//         </div>
//       </Card>

//       <Modal
//         title={
//           <div style={{ display: "flex", alignItems: "center" }}>
//             <EditOutlined
//               style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }}
//             />
//             <span style={{ fontSize: 18, fontWeight: 500 }}>Edit BOM</span>
//           </div>
//         }
//         visible={isModalVisible}
//         onOk={handleSubmit}
//         onCancel={handleCancel}
//         confirmLoading={loading}
//         width={900}
//         footer={[
//           <Button
//             key="back"
//             onClick={handleCancel}
//             size="large"
//             style={{ padding: "0 24px" }}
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
//               padding: "0 24px",
//               backgroundColor: "#1890ff",
//               borderColor: "#1890ff",
//             }}
//           >
//             Update BOM
//           </Button>,
//         ]}
//         bodyStyle={{ padding: "24px 0" }}
//       >
//         <Form form={form} layout="vertical" size="large">
//           <Row gutter={24}>
//             <Col span={8}>
//               <Form.Item
//                 name="BOMId"
//                 label={<span style={{ fontWeight: 500 }}>BOM ID</span>}
//               >
//                 <Input
//                   placeholder="Auto-generated"
//                   disabled
//                   style={{ borderRadius: 4, backgroundColor: "#f5f5f5" }}
//                 />
//               </Form.Item>
//             </Col>
//             <Col span={8}>
//               <Form.Item
//                 name="DocNo"
//                 label={<span style={{ fontWeight: 500 }}>Document Number</span>}
//                 rules={[
//                   { required: true, message: "Please enter document number!" },
//                 ]}
//               >
//                 <Input
//                   placeholder="e.g. BOM-2025-001"
//                   style={{ borderRadius: 4 }}
//                 />
//               </Form.Item>
//             </Col>
//             <Col span={8}>
//               <Form.Item
//                 name="RevNo"
//                 label={<span style={{ fontWeight: 500 }}>Revision Number</span>}
//                 rules={[
//                   { required: true, message: "Please enter revision number!" },
//                 ]}
//               >
//                 <Input
//                   type="number"
//                   placeholder="e.g. 1"
//                   style={{ borderRadius: 4 }}
//                 />
//               </Form.Item>
//             </Col>
//           </Row>

//           <Row gutter={24}>
//             <Col span={12}>
//               <Form.Item
//                 name="CustomerId"
//                 label={<span style={{ fontWeight: 500 }}>Customer</span>}
//                 rules={[
//                   { required: true, message: "Please select a customer!" },
//                 ]}
//               >
//                 <Select
//                   showSearch
//                   placeholder="Select a customer"
//                   optionFilterProp="children"
//                   optionLabelProp="label"
//                   style={{ borderRadius: 4 }}
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {customers.map((customer) => (
//                     <Option
//                       key={customer.CustomerId}
//                       value={customer.CustomerId}
//                       label={`${customer.CustomerName} - ${customer.CustomerLocation}`}
//                     >
//                       <div>
//                         <div style={{ fontWeight: 500 }}>
//                           {customer.CustomerName} - {customer.CustomerLocation}
//                         </div>
//                         <div style={{ fontSize: "12px", color: "#666" }}>
//                           ID: {customer.CustomerId} | Phone:{" "}
//                           {customer.ContactNumber}
//                         </div>
//                       </div>
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col span={12}>
//               <Form.Item
//                 name="ProductId"
//                 label={<span style={{ fontWeight: 500 }}>Product</span>}
//                 rules={[
//                   { required: true, message: "Please select a product!" },
//                 ]}
//               >
//                 <Select
//                   showSearch
//                   placeholder="Select a product"
//                   optionFilterProp="children"
//                   optionLabelProp="label"
//                   style={{ borderRadius: 4 }}
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {products.map((product) => (
//                     <Option
//                       key={product.ProductId}
//                       value={product.ProductId}
//                       label={product.Name}
//                     >
//                       <div>
//                         <div style={{ fontWeight: 500 }}>{product.Name}</div>
//                         <div style={{ fontSize: "12px", color: "#666" }}>
//                           ID: {product.ProductId}
//                         </div>
//                       </div>
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//           </Row>

//           <Row gutter={24}>
//             <Col span={12}>
//               <Form.Item
//                 name="RevDate"
//                 label={<span style={{ fontWeight: 500 }}>Revision Date</span>}
//                 rules={[
//                   { required: true, message: "Please select revision date!" },
//                 ]}
//               >
//                 <DatePicker
//                   style={{ width: "100%", borderRadius: 4 }}
//                   format="DD/MM/YYYY"
//                 />
//               </Form.Item>
//             </Col>
//           </Row>

//           <Row gutter={24}>
//             <Col span={8}>
//               <Form.Item
//                 name="PreparedBy"
//                 label={<span style={{ fontWeight: 500 }}>Prepared By</span>}
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select who prepared this!",
//                   },
//                 ]}
//               >
//                 <Select
//                   showSearch
//                   placeholder="Select employee"
//                   optionFilterProp="children"
//                   style={{ borderRadius: 4 }}
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {employees.map((employee) => (
//                     <Option
//                       key={employee.EmployeesId}
//                       value={employee.EmployeesId}
//                     >
//                       {employee.EmployeeName} - {employee.EmployeesId}
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col span={8}>
//               <Form.Item
//                 name="CheckedBy"
//                 label={<span style={{ fontWeight: 500 }}>Checked By</span>}
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select who checked this!",
//                   },
//                 ]}
//               >
//                 <Select
//                   showSearch
//                   placeholder="Select employee"
//                   optionFilterProp="children"
//                   style={{ borderRadius: 4 }}
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {employees.map((employee) => (
//                     <Option
//                       key={employee.EmployeesId}
//                       value={employee.EmployeesId}
//                     >
//                       {employee.EmployeeName} - {employee.EmployeesId}
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col span={8}>
//               <Form.Item
//                 name="ApprovedBy"
//                 label={<span style={{ fontWeight: 500 }}>Approved By</span>}
//                 rules={[
//                   {
//                     required: true,
//                     message: "Please select who approved this!",
//                   },
//                 ]}
//               >
//                 <Select
//                   showSearch
//                   placeholder="Select employee"
//                   optionFilterProp="children"
//                   style={{ borderRadius: 4 }}
//                   filterOption={(input, option) =>
//                     option.children.toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {employees.map((employee) => (
//                     <Option
//                       key={employee.EmployeesId}
//                       value={employee.EmployeesId}
//                     >
//                       {employee.EmployeeName} - {employee.EmployeesId}
//                     </Option>
//                   ))}
//                 </Select>
//               </Form.Item>
//             </Col>
//           </Row>
//         </Form>
//       </Modal>
//     </div>
//   );
// };

// export default BOMOverview;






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
  PlusOutlined
} from "@ant-design/icons";
import axios from "axios";
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

const { Title, Text } = Typography;
const { Option } = Select;

const API_URL = "http://localhost:8090";
const ASSEMBLY_BOM_API_URL = `${API_URL}/assemblyboms`;
const EMPLOYEE_API_URL = `${API_URL}/employee/all`;
const CUSTOMER_API_URL = `${API_URL}/customers/all`;
const PRODUCT_API_URL = `${API_URL}/products/all`;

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

const BOMOverview = ({ onNewBOMClick, onRefresh }) => {
  const [boms, setBoms] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [filteredBoms, setFilteredBoms] = useState([]);
  const gridRef = useRef();

  const fetchBoms = async () => {
    setLoading(true);
    try {
      const [bomsRes, customersRes, productsRes, employeesRes] = await Promise.all([
        axios.get(`${ASSEMBLY_BOM_API_URL}/all`),
        axios.get(CUSTOMER_API_URL),
        axios.get(PRODUCT_API_URL),
        axios.get(EMPLOYEE_API_URL),
      ]);
      const bomsData = bomsRes.data.data;
      setBoms(bomsData);
      setFilteredBoms(bomsData);
      setCustomers(customersRes.data.data || []);
      setProducts(productsRes.data.data || []);
      setEmployees(employeesRes.data.data || []);
    } catch (error) {
      showToast("Failed to fetch BOMs", "error");
      console.error("Error fetching BOMs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoms();
  }, [onRefresh]);

  const handleSearch = (value) => {
    setSearchText(value);
    if (!value) {
      setFilteredBoms(boms);
      return;
    }
    const filtered = boms.filter(
      (bom) =>
        bom.BOMId.toString().includes(value) ||
        bom.DocNo.toLowerCase().includes(value.toLowerCase()) ||
        bom.RevNo.toString().includes(value) ||
        (bom.Customer?.CustomerName &&
          bom.Customer.CustomerName.toLowerCase().includes(value.toLowerCase())) ||
        (bom.Product?.Name &&
          bom.Product.Name.toLowerCase().includes(value.toLowerCase())) ||
        (bom.Creator?.Name &&
          bom.Creator.Name.toLowerCase().includes(value.toLowerCase())) ||
        (bom.Checker?.Name &&
          bom.Checker.Name.toLowerCase().includes(value.toLowerCase())) ||
        (bom.Approver?.Name &&
          bom.Approver.Name.toLowerCase().includes(value.toLowerCase()))
    );
    setFilteredBoms(filtered);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (values.RevDate) {
        values.RevDate = values.RevDate.toISOString();
      }
      setLoading(true);
      if (editingId) {
        await axios.put(`${ASSEMBLY_BOM_API_URL}/${editingId}`, values);
        showToast("BOM updated successfully", "success");
      }
      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchBoms();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Operation failed";
      showToast(errorMsg, "error");
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (bom) => {
    setEditingId(bom.BOMId);
    form.setFieldsValue({
      BOMId: bom.BOMId,
      CustomerId: bom.CustomerId,
      ProductId: bom.ProductId,
      DocNo: bom.DocNo,
      RevNo: bom.RevNo,
      RevDate: bom.RevDate ? dayjs(bom.RevDate) : null,
      PreparedBy: bom.PreparedBy,
      CheckedBy: bom.CheckedBy,
      ApprovedBy: bom.ApprovedBy,
    });
    setIsModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      await axios.delete(`${ASSEMBLY_BOM_API_URL}/${id}`);
      showToast("BOM deleted successfully", "success");
      fetchBoms();
    } catch (error) {
      showToast("Failed to delete BOM", "error");
      console.error("Error deleting BOM:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  const columnDefs = [
    { headerName: "BOM ID", field: "BOMId", width: 180, cellClass: ["vertical-middle"], sortable: true, filter: "agTextColumnFilter", cellStyle: { padding: "0 12px" } },
    {
      headerName: "DOCUMENT NO", field: "DocNo", width: 180, sortable: true, filter: "agTextColumnFilter",
      cellRenderer: (params) => (
        <div style={{ display: "flex", alignItems: "center" }}>
          <FileTextOutlined style={{ marginRight: 8, color: "#1890ff" }} />
          <span style={{ fontWeight: 500 }}>{params.value}</span>
        </div>
      ),
    },
    {
      headerName: "CUSTOMER", field: "Customer.CustomerName", width: 180, sortable: true, filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const customerName = params.data?.Customer?.CustomerName;
        const customerId = params.data?.CustomerId;
        return customerName ? (
          <div><div style={{ fontWeight: 500 }}>{customerName}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {customerId}</div></div>
        ) : (<Tag color="orange">Customer ID: {customerId}</Tag>);
      },
    },
    {
      headerName: "PRODUCT", field: "Product.Name", width: 180, sortable: true, filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const productName = params.data?.Product?.Name;
        const productId = params.data?.ProductId;
        return productName ? (
          <div><div style={{ fontWeight: 500 }}>{productName}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {productId}</div></div>
        ) : (<Tag color="orange">Product ID: {productId}</Tag>);
      },
    },
    { headerName: "REVISION", field: "RevNo", width: 120, sortable: true, filter: "agNumberColumnFilter", cellRenderer: (params) => <Tag color="blue">Rev {params.value}</Tag> },
    { headerName: "REVISION DATE", field: "RevDate", width: 140, valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY"), sortable: true, filter: "agDateColumnFilter" },
    {
      headerName: "PREPARED BY", field: "Creator.Name", width: 150, sortable: true, filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.Creator?.Name;
        const preparedBy = params.data?.PreparedBy;
        return employeeName ? (
          <div><div style={{ fontWeight: 500 }}>{employeeName}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {preparedBy}</div></div>
        ) : (<Tag color="default">Employee ID: {preparedBy}</Tag>);
      },
    },
    {
      headerName: "CHECKED BY", field: "Checker.Name", width: 150, sortable: true, filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.Checker?.Name;
        const checkedBy = params.data?.CheckedBy;
        return employeeName ? (
          <div><div style={{ fontWeight: 500 }}>{employeeName}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {checkedBy}</div></div>
        ) : (<Tag color="default">Employee ID: {checkedBy}</Tag>);
      },
    },
    {
      headerName: "APPROVED BY", field: "Approver.Name", width: 150, sortable: true, filter: "agTextColumnFilter",
      cellRenderer: (params) => {
        const employeeName = params.data?.Approver?.Name;
        const approvedBy = params.data?.ApprovedBy;
        return employeeName ? (
          <div><div style={{ fontWeight: 500 }}>{employeeName}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {approvedBy}</div></div>
        ) : (<Tag color="default">Employee ID: {approvedBy}</Tag>);
      },
    },
    { headerName: "CREATED AT", field: "CreatedAt", width: 180, valueFormatter: (params) => dayjs(params.value).format("DD/MM/YYYY, hh:mm A"), sortable: true, filter: "agDateColumnFilter" },
    {
      headerName: "ACTIONS", width: 180, pinned: "right",
      cellRenderer: (params) => (
        <Space size="middle">
          <Tooltip title="Edit BOM">
            <Button
              type="primary"
              shape="circle"
              icon={<EditOutlined />}
              size="small"
              onClick={() => handleEdit(params.data)}
              style={{ backgroundColor: "#1890ff", borderColor: "#1890ff" }}
            />
          </Tooltip>
          <Tooltip title="Delete BOM">
            <Popconfirm
              title="Are you sure to delete this BOM?" onConfirm={() => handleDelete(params.data.BOMId)}
              okText={<><CheckOutlined /> Yes</>} cancelText={<><CloseOutlined /> No</>}
              placement="left"
              icon={<DeleteOutlined style={{ color: "#ff4d4f" }} />}
            >
              <Button type="primary" shape="circle" icon={<DeleteOutlined />} size="small" danger />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
      suppressHeaderMenuButton: true, sortable: false, filter: false,
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      <ToastContainer />
      <Card bordered={false}
        title={
          <Row justify="space-between" align="middle">
            <Col>
              <Title level={4} style={{ margin: 0, color: "#1d1d1d" }}>Assembly BOM Management</Title>
              <Text type="secondary">Manage all Assembly Bill of Materials records in the system</Text>
            </Col>
            <Col>
              <Space>
                <Input
                  placeholder="Search BOMs..."
                  prefix={<SearchOutlined />}
                  allowClear
                  onChange={(e) => handleSearch(e.target.value)}
                  style={{ width: 280 }} size="large"
                />
                 <Button type="primary" icon={<PlusOutlined />} size="large" onClick={onNewBOMClick}>
                    New Assembly BOM
                  </Button>
              </Space>
            </Col>
          </Row>
        }
        headStyle={{ borderBottom: "1px solid #f0f0f0", backgroundColor: "#ffffff", padding: "16px 24px" }}
        bodyStyle={{ padding: "16px 0 0 0" }}
        style={{ borderRadius: 8, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", overflow: "hidden" }}
      >
        <div className="ag-theme-alpine" style={{ height: "calc(100vh - 220px)", width: "100%", borderRadius: 8, boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)' }}>
          <AgGridReact
            ref={gridRef}
            rowData={filteredBoms}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            loading={loading}
            animateRows={true}
            suppressCellFocus={true}
            popupParent={typeof document !== "undefined" ? document.body : undefined}
            defaultColDef={{
              resizable: true, sortable: true, filter: true, minWidth: 170,
              cellStyle: { lineHeight: "1.5", padding: "8px 12px" },
              filterParams: { suppressAndOrCondition: true, buttons: [], closeOnApply: true, debounceMs: 200, },
            }}
            overlayLoadingTemplate={'<span class="ag-overlay-loading-center">Loading BOMs...</span>'}
            overlayNoRowsTemplate={'<span style="ag-overlay-no-rows-center">No BOMs found</span>'}
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
          />
        </div>
      </Card>
      <Modal
        title={
          <div style={{ display: "flex", alignItems: "center" }}>
            <EditOutlined style={{ color: "#1890ff", fontSize: 20, marginRight: 8 }} />
            <span style={{ fontSize: 18, fontWeight: 500 }}>Edit BOM</span>
          </div>
        }
        open={isModalVisible} onOk={handleSubmit} onCancel={handleCancel} confirmLoading={loading} width={900}
        footer={[
          <Button key="back" onClick={handleCancel} size="large" style={{ padding: "0 24px" }}>Cancel</Button>,
          <Button key="submit" type="primary" loading={loading} onClick={handleSubmit} size="large" style={{ padding: "0 24px", backgroundColor: "#1890ff", borderColor: "#1890ff" }}>Update BOM</Button>,
        ]}
        bodyStyle={{ padding: "24px 0" }}
      >
        <Form form={form} layout="vertical" size="large">
          <Row gutter={24}>
            <Col span={8}><Form.Item name="BOMId" label={<span style={{ fontWeight: 500 }}>BOM ID</span>}><Input placeholder="Auto-generated" disabled style={{ borderRadius: 4, backgroundColor: "#f5f5f5" }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="DocNo" label={<span style={{ fontWeight: 500 }}>Document Number</span>} rules={[{ required: true, message: "Please enter document number!" }]}><Input placeholder="e.g. BOM-2025-001" style={{ borderRadius: 4 }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="RevNo" label={<span style={{ fontWeight: 500 }}>Revision Number</span>} rules={[{ required: true, message: "Please enter revision number!" }]}><Input type="number" placeholder="e.g. 1" style={{ borderRadius: 4 }} /></Form.Item></Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}>
              <Form.Item name="CustomerId" label={<span style={{ fontWeight: 500 }}>Customer</span>} rules={[{ required: true, message: "Please select a customer!" }]}>
                <Select showSearch placeholder="Select a customer" optionFilterProp="children" optionLabelProp="label" style={{ borderRadius: 4 }}
                  filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                  {customers.map((customer) => (<Option key={customer.CustomerId} value={customer.CustomerId} label={`${customer.CustomerName} - ${customer.CustomerLocation}`}>
                      <div><div style={{ fontWeight: 500 }}>{customer.CustomerName} - {customer.CustomerLocation}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {customer.CustomerId} | Phone: {customer.ContactNumber}</div></div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ProductId" label={<span style={{ fontWeight: 500 }}>Product</span>} rules={[{ required: true, message: "Please select a product!" }]}>
                <Select showSearch placeholder="Select a product" optionFilterProp="children" optionLabelProp="label" style={{ borderRadius: 4 }}
                  filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                  {products.map((product) => (<Option key={product.ProductId} value={product.ProductId} label={product.Name}>
                      <div><div style={{ fontWeight: 500 }}>{product.Name}</div><div style={{ fontSize: "12px", color: "#666" }}>ID: {product.ProductId}</div></div>
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col span={12}><Form.Item name="RevDate" label={<span style={{ fontWeight: 500 }}>Revision Date</span>} rules={[{ required: true, message: "Please select revision date!" }]}><DatePicker style={{ width: "100%", borderRadius: 4 }} format="DD/MM/YYYY" /></Form.Item></Col>
          </Row>
          <Row gutter={24}>
            <Col span={8}><Form.Item name="PreparedBy" label={<span style={{ fontWeight: 500 }}>Prepared By</span>} rules={[{ required: true, message: "Please select who prepared this!", }]}><Select showSearch placeholder="Select employee" optionFilterProp="children" style={{ borderRadius: 4 }}
                  filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                  {employees.map((employee) => (<Option key={employee.EmployeesId} value={employee.EmployeesId}>{employee.EmployeeName} - {employee.EmployeesId}</Option>))}
                </Select></Form.Item></Col>
            <Col span={8}><Form.Item name="CheckedBy" label={<span style={{ fontWeight: 500 }}>Checked By</span>} rules={[{ required: true, message: "Please select who checked this!", }]}><Select showSearch placeholder="Select employee" optionFilterProp="children" style={{ borderRadius: 4 }}
                  filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                  {employees.map((employee) => (<Option key={employee.EmployeesId} value={employee.EmployeesId}>{employee.EmployeeName} - {employee.EmployeesId}</Option>))}
                </Select></Form.Item></Col>
            <Col span={8}><Form.Item name="ApprovedBy" label={<span style={{ fontWeight: 500 }}>Approved By</span>} rules={[{ required: true, message: "Please select who approved this!", }]}><Select showSearch placeholder="Select employee" optionFilterProp="children" style={{ borderRadius: 4 }}
                  filterOption={(input, option) => option.children.toLowerCase().includes(input.toLowerCase())}>
                  {employees.map((employee) => (<Option key={employee.EmployeesId} value={employee.EmployeesId}>{employee.EmployeeName} - {employee.EmployeesId}</Option>))}
                </Select></Form.Item></Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default BOMOverview;