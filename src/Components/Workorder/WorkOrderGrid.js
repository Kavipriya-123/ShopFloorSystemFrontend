import React, { useState, useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import { 
  Button, TextField, Select, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, FormHelperText, Box, Chip, IconButton, Tooltip, 
  LinearProgress, Snackbar, Alert, Paper, Typography
} from '@mui/material';
import { 
  Edit, Delete, Add, Save, Cancel, 
  CheckCircle, Error, Warning, Info 
} from '@mui/icons-material';
import { getWorkOrders, createWorkOrder, updateWorkOrder, deleteWorkOrder } from './WorkOrderApi';

const WorkOrderGrid = () => {
  const [rowData, setRowData] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [currentWorkOrder, setCurrentWorkOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const gridRef = useRef();

  // Status and priority styling
  const statusColors = {
    Active: 'success',
    Inactive: 'warning',
    Completed: 'info'
  };

  const priorityColors = {
    1: 'error',
    2: 'warning',
    3: 'success'
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

const fetchWorkOrders = async () => {
  setLoading(true);
  try {
    const response = await getWorkOrders();
    console.log("API Response:", response); // Debug log
    
    // Check if data exists in the expected structure
    if (response.data && Array.isArray(response.data.data)) {
      setRowData(response.data.data);
    } else if (Array.isArray(response.data)) {
      // Handle case where data is directly in response.data array
      setRowData(response.data);
    } else {
      console.error("Unexpected data structure:", response);
      setSnackbar({ open: true, message: 'Data format error', severity: 'error' });
    }
  } catch (error) {
    console.error('Error loading work orders:', error);
    setSnackbar({ open: true, message: 'Failed to load work orders', severity: 'error' });
  } finally {
    setLoading(false);
  }
};

const handleAddNew = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  
  if (!user?.employeeId) {
    setSnackbar({
      open: true,
      message: 'User information not found. Please log in again.',
      severity: 'error'
    });
    return;
  }

  setCurrentWorkOrder({
    ProductName: '',
    ProductCode: '',
    CustomerName: '',
    Level: '',
    TotalQuantity: 1,
    StartDate: new Date().toISOString().split('T')[0],
    EndDate: new Date().toISOString().split('T')[0],
    Status: 'Active',
    Priority: 2,
    CreatedBy: user.employeeId 
  });
  setOpenModal(true);
};

  const handleSave = async () => {
    if (!currentWorkOrder) return;
    
    setLoading(true);
    try {
      if (currentWorkOrder.WorkOrderNo) {
        await updateWorkOrder(currentWorkOrder.WorkOrderNo, currentWorkOrder);
        setSnackbar({ open: true, message: 'Work order updated successfully', severity: 'success' });
      } else {
        const response = await createWorkOrder(currentWorkOrder);
        setCurrentWorkOrder(response.data);
        setSnackbar({ open: true, message: 'Work order created successfully', severity: 'success' });
      }
      fetchWorkOrders();
      setOpenModal(false);
    } catch (error) {
      console.error('Error saving work order:', error);
      setSnackbar({ open: true, message: error.response?.data?.message || 'Failed to save work order', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (workOrderNo) => {
    setLoading(true);
    try {
      await deleteWorkOrder(workOrderNo);
      setSnackbar({ open: true, message: 'Work order deleted successfully', severity: 'success' });
      fetchWorkOrders();
    } catch (error) {
      console.error('Error deleting work order:', error);
      setSnackbar({ open: true, message: error.response?.data?.message || 'Failed to delete work order', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (workOrder) => {
    setCurrentWorkOrder({ ...workOrder });
    setOpenModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setCurrentWorkOrder(prev => {
      const updated = { ...prev, [name]: value };
      
      if (name === 'TotalQuantity' || name === 'FinishedQuantity') {
        const total = parseInt(updated.TotalQuantity) || 0;
        const finished = parseInt(updated.FinishedQuantity) || 0;
        updated.RemainingQuantity = Math.max(0, total - finished);
        
        if (updated.RemainingQuantity === 0) {
          updated.Status = 'Completed';
        }
      }
      
      return updated;
    });
  };

  const [columnDefs] = useState([
    { 
      field: 'WorkOrderNo', 
      headerName: 'WO #', 
      sortable: true, 
      filter: true,
      width: 120,
      cellClass: 'bold-cell'
    },
    { 
      field: 'ProductName', 
      headerName: 'Product', 
      sortable: true,
      flex: 1,
      minWidth: 150
    },
    { 
      field: 'CustomerName', 
      headerName: 'Customer', 
      sortable: true,
      flex: 1,
      minWidth: 150
    },
    { 
      field: 'Status', 
      headerName: 'Status', 
      sortable: true,
      width: 120,
      cellRenderer: (params) => (
        <Chip 
          label={params.value} 
          size="small" 
          color={statusColors[params.value] || 'default'}
          variant="outlined"
        />
      )
    },
    { 
      field: 'Priority', 
      headerName: 'Priority', 
      sortable: true,
      width: 120,
      cellRenderer: (params) => (
        <Chip 
          label={`P${params.value}`} 
          size="small" 
          color={priorityColors[params.value] || 'default'}
        />
      )
    },
    { 
      field: 'StartDate',
      headerName: 'Start Date',
      width: 150,
      valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : ''
    },
    { 
      field: 'EndDate',
      headerName: 'End Date',
      width: 150,
      valueFormatter: (params) => params.value ? new Date(params.value).toLocaleDateString() : ''
    },
    { 
      field: 'CreatedByEmployee.Name',
      headerName: 'Created By',
      width: 150
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      cellRenderer: (params) => (
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Edit">
            <IconButton 
              onClick={() => handleEdit(params.data)}
              color="primary"
              size="small"
            >
              <Edit fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton 
              onClick={() => handleDelete(params.data.WorkOrderNo)}
              color="error"
              size="small"
            >
              <Delete fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
      sortable: false,
      filter: false
    }
  ]);

  return (
    <Paper elevation={3} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
          Work Order Management
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Add />}
          onClick={handleAddNew}
        >
          New Work Order
        </Button>
      </Box>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      <div 
        className="ag-theme-quartz"
        style={{ 
          height: '600px', // Fixed height for reliable rendering
          width: '100%',
          '--ag-grid-size': '4px',
          '--ag-list-item-height': '28px'
        }}
      >
        <AgGridReact
          ref={gridRef}
          rowData={rowData}
          columnDefs={columnDefs}
          pagination={true}
          paginationPageSize={10}
          paginationPageSizeSelector={[10, 20, 50, 100]}
          suppressCellFocus={true}
          animateRows={true}
          onGridReady={(params) => {
            params.api.sizeColumnsToFit();
            console.log("Grid ready with data:", rowData); // Debug log
          }}
          onFirstDataRendered={(params) => {
            params.api.sizeColumnsToFit();
          }}
          defaultColDef={{
            resizable: true,
            sortable: true,
            filter: true,
          }}
          theme="quartz"
        />
      </div>

      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white' }}>
          {currentWorkOrder?.WorkOrderNo ? `Edit Work Order: ${currentWorkOrder.WorkOrderNo}` : 'Create New Work Order'}
        </DialogTitle>
        
        <DialogContent dividers sx={{ pt: 2 }}>
          {loading && <LinearProgress sx={{ mb: 2 }} />}

          {currentWorkOrder && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <FormControl fullWidth>
                  <TextField
                    label="WO Number"
                    value={currentWorkOrder.WorkOrderNo || 'Auto-generated'}
                    disabled
                    variant="outlined"
                    size="small"
                  />
                </FormControl>
                
                <FormControl fullWidth required>
                  <TextField
                    label="Product Name"
                    name="ProductName"
                    value={currentWorkOrder.ProductName}
                    onChange={handleInputChange}
                    required
                    variant="outlined"
                    size="small"
                  />
                </FormControl>
                
                <FormControl fullWidth>
                  <TextField
                    label="Product Code"
                    name="ProductCode"
                    value={currentWorkOrder.ProductCode}
                    onChange={handleInputChange}
                    variant="outlined"
                    size="small"
                  />
                </FormControl>
                
                <FormControl fullWidth required>
                  <TextField
                    label="Customer Name"
                    name="CustomerName"
                    value={currentWorkOrder.CustomerName}
                    onChange={handleInputChange}
                    required
                    variant="outlined"
                    size="small"
                  />
                </FormControl>
              </Box>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <FormControl fullWidth required>
                  <TextField
                    label="Total Quantity"
                    name="TotalQuantity"
                    type="number"
                    value={currentWorkOrder.TotalQuantity}
                    onChange={handleInputChange}
                    inputProps={{ min: 1 }}
                    required
                    variant="outlined"
                    size="small"
                  />
                </FormControl>
                
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl fullWidth required>
                    <TextField
                      label="Start Date"
                      name="StartDate"
                      type="date"
                      value={currentWorkOrder.StartDate.split('T')[0]}
                      onChange={handleInputChange}
                      InputLabelProps={{ shrink: true }}
                      required
                      variant="outlined"
                      size="small"
                    />
                  </FormControl>
                  
                  <FormControl fullWidth required>
                    <TextField
                      label="End Date"
                      name="EndDate"
                      type="date"
                      value={currentWorkOrder.EndDate.split('T')[0]}
                      onChange={handleInputChange}
                      InputLabelProps={{ shrink: true }}
                      required
                      variant="outlined"
                      size="small"
                    />
                  </FormControl>
                </Box>
                
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl fullWidth required>
                    <InputLabel>Status</InputLabel>
                    <Select
                      name="Status"
                      value={currentWorkOrder.Status}
                      onChange={handleInputChange}
                      size="small"
                    >
                      <MenuItem value="Active">Active</MenuItem>
                      <MenuItem value="Inactive">Inactive</MenuItem>
                      <MenuItem value="Completed">Completed</MenuItem>
                    </Select>
                  </FormControl>
                  
                  <FormControl fullWidth required>
                    <InputLabel>Priority</InputLabel>
                    <Select
                      name="Priority"
                      value={currentWorkOrder.Priority}
                      onChange={handleInputChange}
                      size="small"
                    >
                      <MenuItem value={1}>High (1)</MenuItem>
                      <MenuItem value={2}>Medium (2)</MenuItem>
                      <MenuItem value={3}>Low (3)</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 2 }}>
          <Button 
            onClick={() => setOpenModal(false)} 
            startIcon={<Cancel />}
            variant="outlined"
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            startIcon={<Save />}
            color="primary" 
            variant="contained"
            disabled={loading}
          >
            {currentWorkOrder?.WorkOrderNo ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert 
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Paper>
  );
};

export default WorkOrderGrid;