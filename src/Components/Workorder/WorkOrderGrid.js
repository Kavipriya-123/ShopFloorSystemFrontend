import React, { useState, useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import { 
  Button, TextField, Select, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
  FormControl, InputLabel, FormHelperText, Box, Chip, IconButton, Tooltip, 
  LinearProgress, Snackbar, Alert, Paper, Typography, InputAdornment
} from '@mui/material';
import { 
  Edit, Delete, Add, Save, Cancel, 
  CheckCircle, Error, Warning, Info, Search, Close
} from '@mui/icons-material';
import { getWorkOrders, createWorkOrder, updateWorkOrder, deleteWorkOrder } from './WorkOrderApi';

const WorkOrderGrid = () => {
  const [rowData, setRowData] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [currentWorkOrder, setCurrentWorkOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [searchTerm, setSearchTerm] = useState('');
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
      cellRenderer: (params) => {
        const getStatusStyle = (status) => {
          switch(status) {
            case 'Active':
              return {
                backgroundColor: '#d4edda',
                color: '#155724',
                border: 'none'
              };
            case 'Inactive':
              return {
                backgroundColor: '#fff3cd',
                color: '#856404',
                border: 'none'
              };
            case 'Completed':
              return {
                backgroundColor: '#cce7ff',
                color: '#004085',
                border: 'none'
              };
            default:
              return {
                backgroundColor: '#f8f9fa',
                color: '#495057',
                border: 'none'
              };
          }
        };

        return (
          <Chip 
            label={params.value} 
            size="small"
            variant="filled"
            sx={{ 
              borderRadius: '4px',
              fontWeight: 500,
              fontSize: '12px',
              height: '24px',
              ...getStatusStyle(params.value)
            }}
          />
        );
      }
    },
    { 
      field: 'Priority', 
      headerName: 'Priority', 
      sortable: true,
      width: 120,
      cellRenderer: (params) => {
        const getPriorityStyle = (priority) => {
          switch(priority) {
            case 1:
              return {
                backgroundColor: '#f8d7da',
                color: '#721c24',
                border: 'none'
              };
            case 2:
              return {
                backgroundColor: '#fff3cd',
                color: '#856404',
                border: 'none'
              };
            case 3:
              return {
                backgroundColor: '#d4edda',
                color: '#155724',
                border: 'none'
              };
            default:
              return {
                backgroundColor: '#f8f9fa',
                color: '#495057',
                border: 'none'
              };
          }
        };

        return (
          <Chip 
            label={`P${params.value}`} 
            size="small"
            variant="filled"
            sx={{ 
              borderRadius: '4px',
              fontWeight: 500,
              fontSize: '12px',
              height: '24px',
              ...getPriorityStyle(params.value)
            }}
          />
        );
      }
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
      width: 120,
      cellRenderer: (params) => (
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
          <IconButton 
            onClick={() => handleEdit(params.data)}
            sx={{ 
              color: '#1976d2',
              backgroundColor: 'rgba(25, 118, 210, 0.1)',
              '&:hover': {
                backgroundColor: 'rgba(25, 118, 210, 0.2)'
              },
              width: 32,
              height: 32
            }}
            size="small"
          >
            <Edit fontSize="small" />
          </IconButton>
          <IconButton 
            onClick={() => handleDelete(params.data.WorkOrderNo)}
            sx={{ 
              color: '#d32f2f',
              backgroundColor: 'rgba(211, 47, 47, 0.1)',
              '&:hover': {
                backgroundColor: 'rgba(211, 47, 47, 0.2)'
              },
              width: 32,
              height: 32
            }}
            size="small"
          >
            <Delete fontSize="small" />
          </IconButton>
        </Box>
      ),
      sortable: false,
      filter: false
    }
  ]);

  return (
    <Box sx={{ 
      backgroundColor: '#f8f9fa', 
      minHeight: '100vh', 
      p: 3 
    }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: 4, 
          borderRadius: '16px',
          backgroundColor: '#ffffff',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
        }}
      >
        {/* Header Section */}
        <Box sx={{ mb: 4 }}>
          <Typography 
            variant="h4" 
            component="h1" 
            sx={{ 
              fontWeight: 200,
              color: '#2d3748',
              mb: 1
            }}
          >
            Work Order Management
          </Typography>
          <Typography 
            variant="body1" 
            sx={{ 
              color: '#718096',
              mb: 3
            }}
          >
            Manage all work order records in the system
          </Typography>

          {/* Action Bar */}
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2
          }}>
            <TextField
              placeholder="Search work orders..."
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ color: '#718096' }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                minWidth: 300,
                '& .MuiOutlinedInput-root': {
                  borderRadius: '12px',
                  backgroundColor: '#f7fafc'
                }
              }}
            />
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={handleAddNew}
              sx={{
                backgroundColor: '#38b2ac',
                color: 'white',
                borderRadius: '12px',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                py: 1.5,
                '&:hover': {
                  backgroundColor: '#319795'
                }
              }}
            >
              Add Work Order
            </Button>
          </Box>
        </Box>

        {loading && (
          <LinearProgress 
            sx={{ 
              mb: 2,
              borderRadius: '4px',
              backgroundColor: '#e2e8f0'
            }} 
          />
        )}

        {/* Data Grid */}
        <Box
          className="ag-theme-quartz"
          sx={{
            height: '600px',
            width: '100%',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid #e2e8f0',
            '& .ag-header': {
              backgroundColor: '#f7fafc',
              borderBottom: '1px solid #e2e8f0'
            },
            '& .ag-header-cell': {
              fontWeight: 700,
              color: '#000000',
              fontSize: '14px',
              textTransform: 'uppercase'
            },
            '& .ag-cell': {
              fontSize: '14px',
              color: '#333333'
            },
            '& .ag-row': {
              borderBottom: '1px solid #f7fafc'
            },
            '& .ag-row:hover': {
              backgroundColor: '#f7fafc'
            }
          }}
        >
          <AgGridReact
            ref={gridRef}
            rowData={rowData}
            columnDefs={columnDefs}
            pagination={true}
            paginationPageSize={20}
            paginationPageSizeSelector={[10, 20, 50, 100]}
            suppressCellFocus={true}
            animateRows={true}
            onGridReady={(params) => {
              params.api.sizeColumnsToFit();
              console.log("Grid ready with data:", rowData);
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
        </Box>
      </Paper>

      {/* Modal Dialog */}
      <Dialog 
        open={openModal} 
        onClose={() => setOpenModal(false)} 
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '16px',
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)'
          }
        }}
      >
        <DialogTitle 
          sx={{ 
            backgroundColor: '#38b2ac',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 3
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Add sx={{ fontSize: 24 }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 600 }}>
              {currentWorkOrder?.WorkOrderNo ? `Edit Work Order: ${currentWorkOrder.WorkOrderNo}` : 'Create New Work Order'}
            </Typography>
          </Box>
          <IconButton 
            onClick={() => setOpenModal(false)}
            sx={{ color: 'white' }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent 
          dividers 
          sx={{ 
            pt: 3, 
            pb: 3,
            backgroundColor: '#fafafa'
          }}
        >
          {loading && (
            <LinearProgress 
              sx={{ 
                mb: 3,
                borderRadius: '4px'
              }} 
            />
          )}

          {currentWorkOrder && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                  label="WO Number"
                  value={currentWorkOrder.WorkOrderNo || 'Auto-generated'}
                  disabled
                  variant="outlined"
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px'
                    }
                  }}
                />
                
                <TextField
                  label="Product Name"
                  name="ProductName"
                  value={currentWorkOrder.ProductName}
                  onChange={handleInputChange}
                  required
                  variant="outlined"
                  size="small"
                  placeholder="e.g. Server Hardware"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px'
                    }
                  }}
                />
                
                <TextField
                  label="Product Code"
                  name="ProductCode"
                  value={currentWorkOrder.ProductCode}
                  onChange={handleInputChange}
                  variant="outlined"
                  size="small"
                  placeholder="e.g. SRV-001"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px'
                    }
                  }}
                />
                
                <TextField
                  label="Customer Name"
                  name="CustomerName"
                  value={currentWorkOrder.CustomerName}
                  onChange={handleInputChange}
                  required
                  variant="outlined"
                  size="small"
                  placeholder="e.g. ABC Corp"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px'
                    }
                  }}
                />
              </Box>
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px'
                    }
                  }}
                />
                
                <Box sx={{ display: 'flex', gap: 2 }}>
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
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px'
                      }
                    }}
                  />
                  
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
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px'
                      }
                    }}
                  />
                </Box>
                
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl fullWidth required>
                    <InputLabel>Status</InputLabel>
                    <Select
                      name="Status"
                      value={currentWorkOrder.Status}
                      onChange={handleInputChange}
                      size="small"
                      sx={{
                        borderRadius: '8px'
                      }}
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
                      sx={{
                        borderRadius: '8px'
                      }}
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
        
        <DialogActions sx={{ p: 3, backgroundColor: 'white' }}>
          <Button 
            onClick={() => setOpenModal(false)} 
            startIcon={<Cancel />}
            variant="outlined"
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 500,
              color: '#718096',
              borderColor: '#e2e8f0'
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleSave} 
            startIcon={<Save />}
            variant="contained"
            disabled={loading}
            sx={{
              backgroundColor: '#38b2ac',
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              '&:hover': {
                backgroundColor: '#319795'
              }
            }}
          >
            {currentWorkOrder?.WorkOrderNo ? 'Update Work Order' : 'Create Work Order'}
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
          sx={{ 
            width: '100%',
            borderRadius: '12px'
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default WorkOrderGrid;