import React, { useState, useEffect, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import { toast, ToastContainer } from "react-toastify";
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
  Tag,
  DatePicker,
  InputNumber,
  message,
  Divider,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  MinusCircleOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import axios from "axios";
import ServiceWorkOrderPDF from "./WorkOrderPDF"; 
import logo from '../../Assets/logo.png';

const { Title ,Text} = Typography;
const { Option } = Select;

const API_BASE_URL = "http://localhost:8090";

const ServiceWorkOrder = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);
  const [previewData, setPreviewData] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form] = Form.useForm();
  const gridRef = useRef();

  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [quotations, setQuotations] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [woRes, prodRes, custRes, suppRes, quoRes, poRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/workorders/all`).catch(() => ({ data: { data: [] } })),
        axios.get(`${API_BASE_URL}/products/all`),
        axios.get(`${API_BASE_URL}/customers/all`),
        axios.get(`${API_BASE_URL}/supplier/all`),
        axios.get(`${API_BASE_URL}/quotations/all`),
        axios.get(`${API_BASE_URL}/purchaseordersfromcustomer/all`).catch(() => ({ data: { data: [] } })),
      ]);

      const allWorkOrders = woRes.data.data || [];
      const productWorkOrders = allWorkOrders.filter(wo => wo.ProductId === null);

      setWorkOrders(productWorkOrders);
      setFilteredWorkOrders(productWorkOrders);
      setProducts(prodRes.data.data || []);
      setCustomers(custRes.data.data || []);
      setSuppliers(suppRes.data.data || []);
      setQuotations(quoRes.data.data || []);
      setPurchaseOrders(poRes.data.data || []);

    } catch (error) {
      message.error("Failed to fetch initial data. Please ensure the backend is running.");
      console.error("Data fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const statusOptions = ["Active", "Inactive", "Completed"];
  const priorityOptions = [
    { label: "High", value: 1 },
    { label: "Medium", value: 2 },
    { label: "Low", value: 3 },
  ];
  const typeOfWorkOrderOptions = ["Manufacturing", "Service"];
  const currencyOptions = ["INR", "USD", "EUR", "GBP"];

  const columnDefs = [
    { headerName: "WO NO", field: "WorkOrderNo", flex: 1, sortable: true, filter: true },
    { headerName: "CUSTOMER", field: "Customer.CustomerName", flex: 1, sortable: true, filter: true },
    { headerName: "STATUS", field: "Status", flex: 1, sortable: true, filter: true },
    { headerName: "PRIORITY", field: "Priority", flex: 1, sortable: true, cellRenderer: (params) => {
        const priority = priorityOptions.find(p => p.value === params.value);
        return priority ? <Tag>{priority.label}</Tag> : '';
      }
    },
    { headerName: "START DATE", field: "StartDate", flex: 1, sortable: true, valueFormatter: (p) => dayjs(p.value).format("DD/MM/YYYY") },
    { headerName: "END DATE", field: "EndDate", flex: 1, sortable: true, valueFormatter: (p) => dayjs(p.value).format("DD/MM/YYYY") },
    {
      headerName: "ACTIONS", width: 120, pinned: "right",
      cellRenderer: (params) => (
        <Space size="small">
          <Tooltip title="Preview"><Button shape="circle" icon={<EyeOutlined />} size="small" onClick={() => handlePreview(params.data)} /></Tooltip>
          <Tooltip title="Edit"><Button type="primary" shape="circle" icon={<EditOutlined />} size="small" onClick={() => handleEdit(params.data)} /></Tooltip>
          <Tooltip title="Delete"><Popconfirm title="Are you sure?" onConfirm={() => handleDelete(params.data.WorkOrderNo)}><Button type="primary" shape="circle" icon={<DeleteOutlined />} size="small" danger /></Popconfirm></Tooltip>
        </Space>
      ),
    },
  ];

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const payload = { ...values, StartDate: values.StartDate.toISOString(), EndDate: values.EndDate.toISOString(), CreatedBy: 1, items: values.items || [], };

      if (editingId) {
        await axios.put(`${API_BASE_URL}/workorders/${editingId}`, payload);
        message.success("Work order updated successfully");
      } else {
        await axios.post(`${API_BASE_URL}/workorders/create`, payload);
        message.success("Work order created successfully");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingId(null);
      fetchData();
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Failed to submit work order.";
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

const handleEdit = (workOrder) => {
    setEditingId(workOrder.WorkOrderNo);
    
    // Create a mutable copy of the work order data for the form
    const formValues = {
      ...workOrder,
      StartDate: dayjs(workOrder.StartDate),
      EndDate: dayjs(workOrder.EndDate),
    };

    // If the work order has a PurchaseOrderFromCustomerId, it means it's a 
    // service order. We need to populate the PurchaseOrderId form field with this value.
    if (workOrder.PurchaseOrderFromCustomerId) {
      formValues.PurchaseOrderId = workOrder.PurchaseOrderFromCustomerId;
    }
    
    form.setFieldsValue(formValues);
    setIsModalVisible(true);
  };
  
  const handleDelete = async (id) => { 
    try {
        await axios.delete(`${API_BASE_URL}/workorders/${id}`);
        message.success(`Work Order ${id} deleted successfully.`);
        fetchData();
    } catch (error) {
        message.error("Failed to delete work order.");
    }
  };

  // *** THIS FUNCTION IS UPDATED TO BUILD THE DETAILED PDF DATA ***
  const handlePreview = (workOrder) => {
    // Find related data from the fetched lists
    const supplier = suppliers.find(s => s.SupplierId === workOrder.SupplierId) || {};
    const customer = customers.find(c => c.CustomerId === workOrder.CustomerId) || {};
    const purchaseOrder = purchaseOrders.find(po => po.PurchaseOrderNo === workOrder.PurchaseOrderId) || {};

    // Calculate summary totals
    const subTotal = workOrder.items.reduce((sum, item) => sum + parseFloat(item.Amount || 0), 0);
    const cgst = subTotal * 0.09; // Assuming 9% CGST
    const sgst = subTotal * 0.09; // Assuming 9% SGST
    const total = subTotal + cgst + sgst;

    // Construct the data object in the exact format required by ServiceWorkOrderPDF
    const formattedData = {
      company: { name: 'Velankani Information Systems Private Limited - Projects', logoUrl: logo, address: ['#43, Electronic City,', 'Hosur Road, Bangalore - 560100', 'Karnataka, India'], gstin: '29AAACV3263F1ZF' },
      workOrder: { 
          title: 'Work Order', 
          woNo: workOrder.WorkOrderNo ? `WO/VISPLP/${String(workOrder.WorkOrderNo).padStart(4, '0')}` : 'N/A', 
          date: dayjs(workOrder.CreatedAt).format('DD/MM/YYYY'), 
          reference: `VISPL/RFQ/2024-25/AIESPL/${workOrder.QuotationId || 'N/A'}`, 
          hsnSac: workOrder.Hsn_SacCode, 
          placeOfSupply: customer.CustomerLocation || 'N/A', 
          contactPerson: customer.CustomerName || 'N/A',
          costCenterCode: workOrder.CostCenterCode, 
          currency: workOrder.Currency 
      },
      vendor: { 
          name: supplier.SupplierName || 'N/A', 
          address: supplier.SupplierLocation ? [supplier.SupplierLocation] : ['N/A'], 
          gstin: supplier.gstin || 'N/A', // Assuming gstin exists on supplier object
          contact: supplier.ContactNumber || 'N/A', 
          email: supplier.Email || 'N/A' 
      },
      deliverTo: { 
          name: customer.CustomerName || 'N/A', 
          address: customer.BillingAddress ? [customer.BillingAddress, `${customer.CustomerLocation} - ${customer.Pincode}`, customer.State] : ['N/A'], 
          gstin: customer.gstin || 'N/A' // Assuming gstin exists on customer object
      },
      items: workOrder.items.map((item, index) => ({
        sno: index + 1,
        description: item.Description,
        hsnSac: workOrder.Hsn_SacCode, // Using main HSN for all items
        qty: parseFloat(item.Quantity),
        rate: parseFloat(item.Rate),
        amount: parseFloat(item.Amount)
      })),
      summary: { subTotal, cgst, sgst, igst: 0.00, total },
      notes: ['Mode of Pmt:- TR Credit against Subscription Licenses.', `User : ${workOrder.CreatedByEmployee?.Name || 'N/A'}`], // Default value
      paymentTerms: '100% Advance', // Default value
      deliveryTerms: 'Immediate', // Default value
      otherInfo: { 
          bankDetails: ['Bank Name: HDFC BANK', 'Branch: ADROitec engineering solutions (p) limited', 'A/C No.: 19942020002781', 'IFSC Code: HDFC0001994', 'SWIFT Code: HDFCINBBXXX'], 
          termsAndConditions: ['Delivery has to be effected with the Invoice.', 'PO No. and Date to be quoted in Invoice.', 'TDS @ 2%', 'VAT#: License'] 
      },
      approval: { 
          signatureUrl: 'https://placehold.co/150x50/ffffff/333?text=Signature', 
          name: 'Mayank', 
          title: 'Authorized Signatore', 
          whatsappApproval: 'WhatsApp approved by Kiran sir on 06-05-2025' 
      }
    };

    setPreviewData(formattedData);
    setIsPreviewModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
    setEditingId(null);
  };

  const handlePreviewCancel = () => {
    setIsPreviewModalVisible(false);
    setPreviewData(null);
  };
  
  const handleFormValuesChange = (changedValues, allValues) => {
    if (changedValues.items) {
      const items = form.getFieldValue('items');
      const updatedItems = items.map((item, index) => {
        const changedItem = changedValues.items[index];
        if (changedItem && (changedItem.Quantity !== undefined || changedItem.Rate !== undefined)) {
          return { ...item, Amount: (item.Quantity || 0) * (item.Rate || 0) };
        }
        return item;
      });
      form.setFieldsValue({ items: updatedItems });
    }
  };
  
  const handleQuotationChange = (value) => {
    const selectedQuotation = quotations.find(q => q.QId === value);
    form.setFieldsValue({ Hsn_SacCode: selectedQuotation?.HsnSacCode || null });
    const currentItems = form.getFieldValue('items') || [];
    const updatedItems = currentItems.map(item => ({ ...item, QuotationId: value }));
    form.setFieldsValue({ items: updatedItems });
  };


  return (
    <div style={{ padding: "24px" }}>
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
      <Card bordered={false}
       title={<Row justify="space-between" align="middle">
        <Col><Title level={4}>Work Order Management</Title>
            <Text type="secondary">
                Manage all External Work orders in the system
            </Text>
      </Col><Col><Space><Input placeholder="Search..." prefix={<SearchOutlined />} style={{ width: 280 }} />
      <Button type="primary" 
      icon={<PlusOutlined />} 
      onClick={() => setIsModalVisible(true)}
      size="large"
                  style={{
                    backgroundColor: '#13c2c2',
                    borderColor: '#13c2c2',
                    fontWeight: 500,
                  }}
      >Create Work Order</Button></Space></Col></Row>}
              headStyle={{borderBottom: "1px solid #f0f0f0",
          backgroundColor: "#ffffff",
          padding: "16px 24px", }}
        bodyStyle={{ padding: "16px 0 0 0", backgroundColor: "#ffffff"  }}
          styles={{
          borderRadius: 8,
          header: { borderBottom: '1px solid #f0f0f0' },
          body: { padding: '16px 0 0 0' }
        }}
      >
        <div className="ag-theme-alpine" style={{ height: "calc(100vh - 220px)", width: "100%"  ,borderRadius: 8,
            boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",}}>
          <AgGridReact 
          ref={gridRef}
           rowData={filteredWorkOrders} 
           columnDefs={columnDefs} 
           pagination={true} 
           paginationPageSize={20} 
           loading={loading} 
           animateRows={true}
            popupParent={document.body}
            suppressCellFocus={true}
            rowSelection="single"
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
              '<span class="ag-overlay-loading-center">Loading work orders...</span>'
            }
            overlayNoRowsTemplate={
              '<span style="ag-overlay-no-rows-center">No work orders found</span>'
            }
            getRowHeight={() => 48}
            suppressRowHoverHighlight={false}
            suppressCellSelection={true}
           />
        </div>
      </Card>

      <Modal title={editingId ? "Edit Work Order" : "Create New Work Order"} open={isModalVisible} onOk={handleSubmit} onCancel={handleCancel} confirmLoading={loading} width={1000}>
        <Form form={form} layout="vertical" onValuesChange={handleFormValuesChange}>
          <Title level={5}>Work Order Details</Title>
          <Row gutter={16}>
            <Col span={8}><Form.Item name="CustomerId" label="Customer" rules={[{ required: true }]}><Select placeholder="Select a customer" showSearch>{customers.map(c => <Option key={c.CustomerId} value={c.CustomerId}>{c.CustomerName}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="SupplierId" label="Supplier" rules={[{ required: true }]}><Select placeholder="Select a supplier" showSearch>{suppliers.map(s => <Option key={s.SupplierId} value={s.SupplierId}>{s.SupplierName}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="StartDate" label="Start Date" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="EndDate" label="End Date" rules={[{ required: true }]}><DatePicker style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={8}><Form.Item name="TypeOfWorkOrder" label="Type Of WorkOrder" initialValue="Service">
                          <Input readOnly/>
                      </Form.Item></Col>
            <Col span={8}><Form.Item name="Status" label="Status" initialValue="Active" rules={[{ required: true }]}><Select placeholder="Select status">{statusOptions.map(opt => <Option key={opt} value={opt}>{opt}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="Priority" label="Priority" initialValue={2} rules={[{ required: true }]}><Select placeholder="Select priority">{priorityOptions.map(opt => <Option key={opt.value} value={opt.value}>{opt.label}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="Currency" label="Currency" initialValue="INR" rules={[{ required: true }]}><Select placeholder="Select currency">{currencyOptions.map(opt => <Option key={opt} value={opt}>{opt}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="PurchaseOrderId" label="Purchase Order"><Select placeholder="Select a PO" allowClear>{purchaseOrders.map(po => <Option key={po.PoId} value={po.PoId}>{`${po.PoId}`}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="QuotationId" label="Quotation ID"><Select placeholder="Select a Quotation" onChange={handleQuotationChange} allowClear>{quotations.map(q => <Option key={q.QId} value={q.QId}>{q.QId}</Option>)}</Select></Form.Item></Col>
            <Col span={8}><Form.Item name="Hsn_SacCode" label="HSN/SAC Code"><Input placeholder="Type HSN/SAC" /></Form.Item></Col>
            <Col span={8}><Form.Item name="CostCenterCode" label="Cost Center Code"><Input placeholder="e.g. CC-01" /></Form.Item></Col>
          </Row>

          <Divider />
          <Title level={5}>Work Order Items</Title>
          <Form.List name="items">
            {(fields, { add, remove }) => (<>
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: 'flex', marginBottom: 8, gap: '16px' }} align="baseline">
                    <Form.Item {...restField} name={[name, 'Description']} rules={[{ required: true }]} style={{flex: 3}}><Input placeholder="Item Description" /></Form.Item>
                    <Form.Item {...restField} name={[name, 'Quantity']} rules={[{ required: true }]} style={{flex: 1}}><InputNumber placeholder="Qty" style={{width: '100%'}} min={0.01}/></Form.Item>
                    <Form.Item {...restField} name={[name, 'Rate']} rules={[{ required: true }]} style={{flex: 1}}><InputNumber placeholder="Rate" style={{width: '100%'}} min={0} /></Form.Item>
                    <Form.Item {...restField} name={[name, 'Amount']} style={{flex: 1}}><InputNumber placeholder="Amount" style={{width: '100%'}} readOnly /></Form.Item>
                    <Form.Item {...restField} name={[name, 'QuotationId']} style={{flex: 2}}><Input placeholder="Quotation ID" readOnly /></Form.Item>
                    <MinusCircleOutlined onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                    <Button type="dashed" onClick={() => {
                        const currentQuotationId = form.getFieldValue('QuotationId');
                        add({ QuotationId: currentQuotationId });
                    }} block icon={<PlusOutlined />}>
                        Add Item
                    </Button>
                </Form.Item>
            </>)}
          </Form.List>
        </Form>
      </Modal>

      <Modal 
        title="Work Order Preview" 
        open={isPreviewModalVisible} 
        onCancel={handlePreviewCancel}
        footer={null}
        width={1100}
        destroyOnClose={true}
      >
        {previewData && <ServiceWorkOrderPDF workOrderData={previewData} />}
      </Modal>
    </div>
  );
};

export default ServiceWorkOrder;