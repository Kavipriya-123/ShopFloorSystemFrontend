import axios from 'axios';

const API_URL = 'http://localhost:8090/workorders';

// Get all work orders with optional query parameters
export const getWorkOrders = async (params = {}) => {
    try {
        const response = await axios.get(`${API_URL}/all`, {
            params: {
                status: params.status,
                priority: params.priority,
                startDate: params.startDate,
                endDate: params.endDate,
                page: params.page,
                limit: params.limit
            }
        });
        return response.data; // Returns { success, message, data }
    } catch (error) {
        console.error('Error fetching work orders:', error.response?.data?.message || error.message);
        throw error;
    }
};



// Get single work order by WorkOrderNo
export const getWorkOrder = async (workOrderNo) => {
    try {
        const response = await axios.get(`${API_URL}/all`, {
            params: { workOrderNo }
        });
        if (response.data.data && response.data.data.length > 0) {
            return response.data.data[0]; // Return the first matching work order
        }
        throw new Error('Work order not found');
    } catch (error) {
        console.error('Error fetching work order:', error.response?.data?.message || error.message);
        throw error;
    }
};

// Create new work order
export const createWorkOrder = async (workOrderData) => {
    try {
        const response = await axios.post(`${API_URL}/create`, workOrderData);
        return response.data.data; // Returns the created work order
    } catch (error) {
        console.error('Error creating work order:', error.response?.data?.message || error.message);
        throw error;
    }
};

// Update work order
export const updateWorkOrder = async (workOrderNo, updateData) => {
    try {
        const response = await axios.put(`${API_URL}/${workOrderNo}`, updateData);
        return response.data.data; // Returns the updated work order
    } catch (error) {
        console.error('Error updating work order:', error.response?.data?.message || error.message);
        throw error;
    }
};

// Delete work order
export const deleteWorkOrder = async (workOrderNo) => {
    try {
        const response = await axios.delete(`${API_URL}/${workOrderNo}`);
        return response.data; // Returns { success, message }
    } catch (error) {
        console.error('Error deleting work order:', error.response?.data?.message || error.message);
        throw error;
    }
};

// Additional utility functions
export const getActiveWorkOrders = async () => {
    return getWorkOrders({ status: 'Active' });
};

export const getCompletedWorkOrders = async () => {
    return getWorkOrders({ status: 'Completed' });
};

export const getCustomers = async () => {
    try {
        // Make a GET request to the customer endpoint.
        const response = await axios.get(`http://localhost:8090/customers/all`);

        // Your backend wraps the data in a specific structure, so we need to check for it.
        if (response.data && response.data.success) {
            // Return the array of customers.
            return response.data.data;
        } else {
            // If the structure is not as expected, throw an error.
            throw new Error('Failed to fetch customers or data format is incorrect.');
        }
    } catch (error) {
        // Log the detailed error to the console for debugging.
        console.error('Error fetching customers:', error.response?.data?.message || error.message);
        // Re-throw the error so the component that called this function can handle it.
        throw error;
    }
};

/**
 * Fetches a list of all products from the backend.
 * Based on your backend code, this function calls the '/products/all' endpoint.
 * @returns {Promise<Array>} A promise that resolves to an array of product objects.
 * @throws {Error} Throws an error if the API call fails or the data format is unexpected.
 */
export const getProducts = async () => {
    try {
        // Make a GET request to the product endpoint.
        const response = await axios.get(`http://localhost:8090/products/all`);

        // Check for the expected data structure from your backend.
        if (response.data && response.data.success) {
            // Return the array of products.
            return response.data.data;
        } else {
            // If the structure is wrong, throw an error.
            throw new Error('Failed to fetch products or data format is incorrect.');
        }
    } catch (error) {
        // Log the detailed error for easier debugging.
        console.error('Error fetching products:', error.response?.data?.message || error.message);
        // Re-throw the error for the calling component.
        throw error;
    }
};


export default {
    getWorkOrders,
    getWorkOrder,
    createWorkOrder,
    updateWorkOrder,
    deleteWorkOrder,
    getActiveWorkOrders,
    getCompletedWorkOrders,
    getCustomers,
    getProducts
};