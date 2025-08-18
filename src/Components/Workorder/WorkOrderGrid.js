import React, { useState, useEffect, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import {
    Button, TextField, Select, MenuItem, Dialog, DialogTitle, DialogContent, DialogActions,
    FormControl, InputLabel, Box, Chip, IconButton,
    LinearProgress, Snackbar, Alert, Paper, Typography, InputAdornment, Autocomplete
} from '@mui/material';
import {
    Edit, Delete, Add, Save, Cancel,
    Search, Close, NotificationsActive
} from '@mui/icons-material';
import { getWorkOrders, createWorkOrder, updateWorkOrder, deleteWorkOrder, getCustomers, getProducts } from './WorkOrderApi';

const WorkOrderGrid = () => {
    const [rowData, setRowData] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [currentWorkOrder, setCurrentWorkOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const gridRef = useRef();

    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    
    // Notification state
    const [notificationQueue, setNotificationQueue] = useState([]);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Load initial data and check for active work orders
    useEffect(() => {
        const loadInitialData = async () => {
            setLoading(true);
            try {
                const [workOrdersData, customersData, productsData] = await Promise.all([
                    getWorkOrders(),
                    getCustomers(),
                    getProducts()
                ]);

                const workOrders = Array.isArray(workOrdersData) ? workOrdersData : workOrdersData.data || [];
                setRowData(workOrders);
                setCustomers(Array.isArray(customersData) ? customersData : customersData.data || []);
                setProducts(Array.isArray(productsData) ? productsData : productsData.data || []);

                // Check for active work orders for the current user
                checkForUserActiveWorkOrders(workOrders);

            } catch (error) {
                console.error('Error loading initial data:', error);
                setSnackbar({ open: true, message: 'Failed to load necessary data', severity: 'error' });
            } finally {
                setLoading(false);
            }
        };

        loadInitialData();
    }, []);

    // Check for active work orders created by the current user
    const checkForUserActiveWorkOrders = (workOrders) => {
        try {
            const user = JSON.parse(localStorage.getItem("user"));
            if (!user?.employeeId) {
                console.log("No user found in localStorage, skipping notifications.");
                return;
            }

            // Filter work orders created by this user with status 'Active'
            const userActiveOrders = workOrders.filter(wo => 
                wo.CreatedBy === user.employeeId && 
                wo.Status === 'Active'
            );

            if (userActiveOrders.length > 0) {
                // Create notification messages
                const notifications = [
                    { 
                        message: `You have ${userActiveOrders.length} active work order(s) that you created.`, 
                        severity: 'info',
                        persist: true // This notification should stay longer
                    },
                    ...userActiveOrders.map(wo => ({
                        message: `Active Work Order #${wo.WorkOrderNo} for ${wo.ProductName} (${wo.CustomerName})`,
                        severity: 'warning'
                    }))
                ];
                
                setNotificationQueue(notifications);
            }
        } catch (e) {
            console.error("Error checking user work orders:", e);
        }
    };

    // Handle notification queue
    useEffect(() => {
        if (notificationQueue.length > 0 && !snackbar.open) {
            const [firstNotification, ...rest] = notificationQueue;
            setSnackbar({ 
                ...firstNotification, 
                open: true,
                autoHideDuration: firstNotification.persist ? 10000 : 6000
            });
            setNotificationQueue(rest);
        }
    }, [notificationQueue, snackbar.open]);

    const fetchWorkOrders = async () => {
        setLoading(true);
        try {
            const workOrdersData = await getWorkOrders();
            const workOrders = Array.isArray(workOrdersData) ? workOrdersData : workOrdersData.data || [];
            setRowData(workOrders);
            
            // Re-check for active work orders after refresh
            checkForUserActiveWorkOrders(workOrders);
        } catch (error) {
            console.error('Error loading work orders:', error);
            setSnackbar({ open: true, message: 'Failed to load work orders', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSnackbar = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setSnackbar(prev => ({ ...prev, open: false }));
    };

    const handleAddNew = () => {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.employeeId) {
            setSnackbar({ open: true, message: 'User information not found. Please log in again.', severity: 'error' });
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
                await createWorkOrder(currentWorkOrder);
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
        if (window.confirm('Are you sure you want to delete this work order?')) {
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
        }
    };

    const handleEdit = (workOrder) => {
        const formattedWorkOrder = {
            ...workOrder,
            StartDate: workOrder.StartDate ? new Date(workOrder.StartDate).toISOString().split('T')[0] : '',
            EndDate: workOrder.EndDate ? new Date(workOrder.EndDate).toISOString().split('T')[0] : '',
        };
        setCurrentWorkOrder(formattedWorkOrder);
        setOpenModal(true);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCurrentWorkOrder(prev => ({ ...prev, [name]: value }));
    };
    
    const handleAutocompleteChange = (name, newValue) => {
        setCurrentWorkOrder(prev => {
            let updated = { ...prev };
            if (name === 'CustomerName') {
                updated.CustomerName = newValue ? newValue.CustomerName : '';
            } else if (name === 'ProductName') {
                updated.ProductName = newValue ? newValue.Name : '';
                updated.ProductCode = newValue ? newValue.Code : '';
            }
            return updated;
        });
    };

    const [columnDefs] = useState([
        { field: 'WorkOrderNo', headerName: 'WO #', width: 120 },
        { field: 'ProductName', headerName: 'Product', flex: 1, minWidth: 150 },
        { field: 'CustomerName', headerName: 'Customer', flex: 1, minWidth: 150 },
        { field: 'Status', headerName: 'Status', width: 120,
            cellRenderer: (params) => {
                const styles = {
                    'Active': { backgroundColor: '#d4edda', color: '#155724' },
                    'Inactive': { backgroundColor: '#fff3cd', color: '#856404' },
                    'Completed': { backgroundColor: '#cce7ff', color: '#004085' },
                };
                return <Chip label={params.value} size="small" sx={{...styles[params.value], border: 'none', borderRadius: '4px', fontWeight: 500 }} />;
            }
        },
        { field: 'Priority', headerName: 'Priority', width: 120,
            cellRenderer: (params) => {
                const styles = {
                    1: { backgroundColor: '#f8d7da', color: '#721c24' },
                    2: { backgroundColor: '#fff3cd', color: '#856404' },
                    3: { backgroundColor: '#d4edda', color: '#155724' },
                };
                return <Chip label={`P${params.value}`} size="small" sx={{...styles[params.value], border: 'none', borderRadius: '4px', fontWeight: 500 }} />;
            }
        },
        { field: 'StartDate', headerName: 'Start Date', width: 150, valueFormatter: p => p.value ? new Date(p.value).toLocaleDateString() : '' },
        { field: 'EndDate', headerName: 'End Date', width: 150, valueFormatter: p => p.value ? new Date(p.value).toLocaleDateString() : '' },
        { field: 'CreatedByEmployee.Name', headerName: 'Created By', width: 150 },
        {
            field: 'actions', headerName: 'Actions', width: 120, sortable: false, filter: false,
            cellRenderer: (params) => (
                <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
                    <IconButton onClick={() => handleEdit(params.data)} color="primary" size="small"><Edit fontSize="small" /></IconButton>
                    <IconButton onClick={() => handleDelete(params.data.WorkOrderNo)} color="error" size="small"><Delete fontSize="small" /></IconButton>
                </Box>
            )
        }
    ]);
    
    const onFilterTextBoxChanged = () => {
        gridRef.current.api.setQuickFilter(searchTerm);
    };

    useEffect(() => {
        if(gridRef.current && gridRef.current.api) {
            onFilterTextBoxChanged();
        }
    }, [searchTerm]);

    return (
        <Box sx={{ p: 3, backgroundColor: '#f8f9fa' }}>
            <Paper elevation={3} sx={{ p: 4, borderRadius: '16px' }}>
                <Box sx={{ mb: 4 }}>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 700, color: '#2d3748', mb: 1 }}>
                        Work Order Management
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                        <TextField
                            placeholder="Search..."
                            variant="outlined"
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (<InputAdornment position="start"><Search /></InputAdornment>),
                            }}
                            sx={{ minWidth: 300, '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
                        />
                        <Button variant="contained" startIcon={<Add />} onClick={handleAddNew} sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}>
                            Add Work Order
                        </Button>
                    </Box>
                </Box>
                
                {loading && <LinearProgress sx={{ mb: 2 }} />}

                <Box className="ag-theme-quartz" sx={{ height: '600px', width: '100%' }}>
                    <AgGridReact
                        ref={gridRef}
                        rowData={rowData}
                        columnDefs={columnDefs}
                        pagination={true}
                        paginationPageSize={20}
                        paginationPageSizeSelector={[10, 20, 50]}
                        onGridReady={(params) => params.api.sizeColumnsToFit()}
                        defaultColDef={{ resizable: true, sortable: true, filter: true }}
                    />
                </Box>
            </Paper>

            <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Add />
                    {currentWorkOrder?.WorkOrderNo ? `Edit Work Order: ${currentWorkOrder.WorkOrderNo}` : 'Create New Work Order'}
                </DialogTitle>
                <DialogContent dividers>
                    {currentWorkOrder && (
                        <Box component="form" sx={{ display: 'grid', gridTemplateColumns: { md: '1fr 1fr' }, gap: 2, pt: 1 }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <TextField label="WO Number" value={currentWorkOrder.WorkOrderNo || 'Auto-generated'} disabled fullWidth />
                                <Autocomplete
                                    options={products}
                                    getOptionLabel={(option) => option.Name || ''}
                                    value={products.find(p => p.Name === currentWorkOrder.ProductName) || null}
                                    onChange={(event, newValue) => handleAutocompleteChange('ProductName', newValue)}
                                    isOptionEqualToValue={(option, value) => option.Name === value.Name}
                                    renderInput={(params) => <TextField {...params} label="Product Name" required />}
                                />
                                <TextField label="Product Code" name="ProductCode" value={currentWorkOrder.ProductCode} disabled fullWidth />
                                <Autocomplete
                                    options={customers}
                                    getOptionLabel={(option) => option.CustomerName || ''}
                                    value={customers.find(c => c.CustomerName === currentWorkOrder.CustomerName) || null}
                                    onChange={(event, newValue) => handleAutocompleteChange('CustomerName', newValue)}
                                    isOptionEqualToValue={(option, value) => option.CustomerName === value.CustomerName}
                                    renderInput={(params) => <TextField {...params} label="Customer Name" required />}
                                />
                            </Box>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <TextField label="Total Quantity" name="TotalQuantity" type="number" value={currentWorkOrder.TotalQuantity} onChange={handleInputChange} inputProps={{ min: 1 }} required fullWidth />
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField label="Start Date" name="StartDate" type="date" value={currentWorkOrder.StartDate} onChange={handleInputChange} InputLabelProps={{ shrink: true }} required fullWidth />
                                    <TextField label="End Date" name="EndDate" type="date" value={currentWorkOrder.EndDate} onChange={handleInputChange} InputLabelProps={{ shrink: true }} required fullWidth />
                                </Box>
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <FormControl fullWidth required>
                                        <InputLabel>Status</InputLabel>
                                        <Select name="Status" value={currentWorkOrder.Status} onChange={handleInputChange}>
                                            <MenuItem value="Active">Active</MenuItem>
                                            <MenuItem value="Inactive">Inactive</MenuItem>
                                            <MenuItem value="Completed">Completed</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <FormControl fullWidth required>
                                        <InputLabel>Priority</InputLabel>
                                        <Select name="Priority" value={currentWorkOrder.Priority} onChange={handleInputChange}>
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
                    <Button onClick={() => setOpenModal(false)} startIcon={<Cancel />}>Cancel</Button>
                    <Button onClick={handleSave} startIcon={<Save />} variant="contained" disabled={loading}>
                        {currentWorkOrder?.WorkOrderNo ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={snackbar.open}
                autoHideDuration={snackbar.autoHideDuration || 6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                TransitionProps={{ 
                    onExited: () => {
                        if (notificationQueue.length > 0) {
                            const [firstNotification, ...rest] = notificationQueue;
                            setSnackbar({ 
                                ...firstNotification, 
                                open: true,
                                autoHideDuration: firstNotification.persist ? 10000 : 6000
                            });
                            setNotificationQueue(rest);
                        }
                    }
                }}
            >
                <Alert
                    onClose={handleCloseSnackbar}
                    severity={snackbar.severity || 'success'}
                    sx={{ width: '100%' }}
                    iconMapping={{
                        warning: <NotificationsActive fontSize="inherit" />,
                        info: <NotificationsActive fontSize="inherit" />
                    }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default WorkOrderGrid;