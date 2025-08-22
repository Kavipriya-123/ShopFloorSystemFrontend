// import React, { useState, useEffect } from 'react';

// // Main App component
// export default function ProductWorkOrder() {
//   const [suppliers, setSuppliers] = useState([]);
//   const [customers, setCustomers] = useState([]);
//   const [woNumber, setWoNumber] = useState('Loading...');
//   const [date, setDate] = useState('');
//   const [validUntil, setValidUntil] = useState('');
//   const [selectedVendorId, setSelectedVendorId] = useState('');
//   const [selectedCustomerId, setSelectedCustomerId] = useState('');
//   const [items, setItems] = useState([
//     { hsn: '8541', description: 'Server design and setup', qty: 1, rate: 10000, amount: 10000 },
//     { hsn: '8541', description: 'Server design and hosting', qty: 1, rate: 47344, amount: 47344 },
//     { hsn: '109221', description: 'VMS License', qty: 1, rate: 14000, amount: 14000 }
//   ]);
//   const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
//   const [isLoading, setIsLoading] = useState(false);

//   const TAX_RATE = 0.18;

//   // Calculate totals whenever items change
//   const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
//   const tax = subtotal * TAX_RATE;
//   const total = subtotal + tax;

//   // Fetch initial data for suppliers and customers
//   useEffect(() => {
//     async function initializeForm() {
//       try {
//         const [suppliersResponse, customersResponse] = await Promise.all([
//           fetch('http://localhost:3000/api/suppliers/all'),
//           fetch('http://localhost:3000/api/customers/all')
//         ]);

//         if (!suppliersResponse.ok || !customersResponse.ok) {
//           throw new Error('Failed to fetch suppliers or customers data');
//         }

//         const suppliersData = await suppliersResponse.json();
//         const customersData = await customersResponse.json();

//         setSuppliers(suppliersData.data);
//         setCustomers(customersData.data);
//         setWoNumber('WO' + new Date().getFullYear() + String(new Date().getMonth() + 1).padStart(2, '0') + Math.floor(Math.random() * 10000).toString().padStart(4, '0'));

//       } catch (error) {
//         console.error('Initialization error:', error);
//         setStatusMessage({ text: 'Failed to load data. Please ensure the backend is running.', type: 'error' });
//       }
//     }
//     initializeForm();
//   }, []);

//   const handleAddItem = () => {
//     setItems([...items, { hsn: '', description: '', qty: 0, rate: 0, amount: 0 }]);
//   };

//   const handleRemoveItem = (indexToRemove) => {
//     setItems(items.filter((_, index) => index !== indexToRemove));
//   };

//   const handleItemChange = (e, index, field) => {
//     const newItems = [...items];
//     const value = e.target.value;
//     newItems[index][field] = value;
//     if (field === 'qty' || field === 'rate') {
//       const qty = parseFloat(newItems[index].qty) || 0;
//       const rate = parseFloat(newItems[index].rate) || 0;
//       newItems[index].amount = qty * rate;
//     }
//     setItems(newItems);
//   };

//   const validateForm = () => {
//     if (!date || !validUntil || !selectedVendorId || !selectedCustomerId || items.length === 0) {
//       return false;
//     }
//     return true;
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) {
//       setStatusMessage({ text: 'Please fill out all required fields and add at least one item.', type: 'error' });
//       return;
//     }

//     setIsLoading(true);

//     const formData = {
//       date,
//       validUntil,
//       vendorId: selectedVendorId,
//       deliverToId: selectedCustomerId,
//       items,
//       subtotal,
//       tax,
//       total,
//       notes: document.getElementById('notes').value,
//       terms: document.getElementById('terms').value,
//     };

//     try {
//       const response = await fetch('http://localhost:3000/api/workorders', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(formData),
//       });

//       if (response.ok) {
//         const result = await response.json();
//         setStatusMessage({ text: `Work Order saved successfully! WO Number: ${result.woNumber}`, type: 'success' });
//         setWoNumber(result.woNumber);
//       } else {
//         const error = await response.json();
//         setStatusMessage({ text: `Failed to save Work Order: ${error.message}`, type: 'error' });
//       }
//     } catch (error) {
//       console.error('Submission failed:', error);
//       setStatusMessage({ text: 'An error occurred. Please ensure the backend server is running.', type: 'error' });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const handlePrint = () => {
//     window.print();
//   };

//   const vendorDetails = suppliers.find(s => s.SupplierId == selectedVendorId);
//   const customerDetails = customers.find(c => c.CustomerId == selectedCustomerId);

//   return (
//     <>
//       <style>
//         {`
//           body {
//             font-family: 'Inter', sans-serif;
//             background-color: #f9fafb; /* bg-gray-50 */
//             color: #1f2937; /* text-gray-800 */
//             padding: 1.5rem; /* p-6 */
//             min-height: 100vh; /* min-h-screen */
//             display: flex; /* flex */
//             align-items: center; /* items-center */
//             justify-content: center; /* justify-center */
//           }
//           @media (min-width: 640px) { /* sm breakpoint */
//             body {
//               padding: 2.5rem; /* sm:p-10 */
//             }
//           }
//           .work-order-container {
//             background-color: #fff;
//             padding: 2.5rem;
//             border-radius: 1rem; /* rounded-2xl */
//             box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); /* shadow-xl */
//             width: 100%; /* w-full */
//             max-width: 80rem; /* max-w-5xl */
//             border: 1px solid #e5e7eb; /* border border-gray-200 */
//           }
//           .header {
//             display: flex;
//             flex-direction: column; /* flex-col */
//             justify-content: space-between;
//             align-items: center;
//             padding-bottom: 1.5rem; /* pb-6 */
//             margin-bottom: 2rem; /* mb-8 */
//             border-bottom: 2px solid #4f46e5; /* border-b-2 border-indigo-600 */
//           }
//           @media (min-width: 640px) {
//             .header {
//               flex-direction: row; /* sm:flex-row */
//             }
//           }
//           .header-left {
//             display: flex;
//             align-items: center;
//             margin-bottom: 1rem; /* mb-4 */
//             gap: 1rem; /* space-x-4 */
//           }
//           @media (min-width: 640px) {
//             .header-left {
//               margin-bottom: 0; /* sm:mb-0 */
//             }
//           }
//           .logo {
//             border-radius: 0.5rem; /* rounded-lg */
//             box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
//             border: 1px solid #e5e7eb; /* border border-gray-200 */
//           }
//           .header-text h1 {
//             font-size: 1.25rem; /* text-xl */
//             font-weight: 700; /* font-bold */
//             color: #111827; /* text-gray-900 */
//           }
//           .header-text h2 {
//             font-size: 1.125rem; /* text-lg */
//             font-weight: 500; /* font-medium */
//             color: #4b5563; /* text-gray-600 */
//           }
//           .header-right {
//             text-align: right; /* text-right */
//           }
//           .header-right h1 {
//             font-size: 1.875rem; /* text-3xl */
//             font-weight: 800; /* font-extrabold */
//             color: #3730a3; /* text-indigo-800 */
//             letter-spacing: 0.05em; /* tracking-wide */
//           }
//           .form-section {
//             display: grid;
//             grid-template-columns: 1fr;
//             gap: 1.5rem; /* gap-6 */
//             margin-bottom: 2rem; /* mb-8 */
//           }
//           @media (min-width: 768px) {
//             .form-section {
//               grid-template-columns: repeat(3, 1fr); /* md:grid-cols-3 */
//             }
//           }
//           .form-field label {
//             display: block;
//             font-size: 0.875rem; /* text-sm */
//             font-weight: 500; /* font-medium */
//             color: #374151; /* text-gray-700 */
//           }
//           .form-input {
//             margin-top: 0.25rem; /* mt-1 */
//             display: block;
//             width: 100%;
//             border-radius: 0.5rem; /* rounded-lg */
//             border: 1px solid #d1d5db; /* border-gray-300 */
//             box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
//             padding: 0.75rem; /* p-3 */
//             transition-property: all; /* transition-colors */
//             transition-duration: 200ms; /* duration-200 */
//           }
//           .form-input:focus {
//             outline: 2px solid transparent; /* focus:outline-none */
//             outline-offset: 2px;
//             box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5); /* focus:ring-2 focus:ring-indigo-500 */
//             border-color: #6366f1; /* focus:border-indigo-500 */
//           }
//           .form-input-display {
//             background-color: #f3f4f6; /* bg-gray-100 */
//             border-color: #d1d5db; /* border-gray-300 */
//             font-weight: 700; /* font-bold */
//             color: #1f2937; /* text-gray-800 */
//           }
//           .details-section {
//             display: grid;
//             grid-template-columns: 1fr;
//             gap: 2rem; /* gap-8 */
//             margin-bottom: 2rem; /* mb-8 */
//           }
//           @media (min-width: 768px) {
//             .details-section {
//               grid-template-columns: repeat(2, 1fr); /* md:grid-cols-2 */
//             }
//           }
//           .details-card {
//             background-color: #f9fafb; /* bg-gray-50 */
//             padding: 1.5rem; /* p-6 */
//             border-radius: 0.75rem; /* rounded-xl */
//             border: 1px solid #e5e7eb; /* border border-gray-200 */
//           }
//           .details-card h3 {
//             font-size: 1.125rem; /* text-lg */
//             font-weight: 600; /* font-semibold */
//             margin-bottom: 1rem; /* mb-4 */
//             color: #4338ca; /* text-indigo-700 */
//           }
//           .details-card select, .details-card input, .details-card textarea {
//             border-radius: 0.5rem; /* rounded-lg */
//             border: 1px solid #d1d5db; /* border-gray-300 */
//             box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
//             padding: 0.5rem; /* p-2 */
//             width: 100%;
//           }
//           .details-card select:focus, .details-card textarea:focus {
//             outline: 2px solid transparent;
//             outline-offset: 2px;
//             box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5);
//             border-color: #6366f1;
//           }
//           .details-text {
//             margin-top: 1rem; /* mt-4 */
//             font-size: 0.875rem; /* text-sm */
//             color: #4b5563; /* text-gray-600 */
//           }
//           .items-section {
//             margin-bottom: 2rem; /* mb-8 */
//           }
//           .items-section h3 {
//             font-size: 1.125rem; /* text-lg */
//             font-weight: 600; /* font-semibold */
//             margin-bottom: 1rem; /* mb-4 */
//             color: #4338ca; /* text-indigo-700 */
//           }
//           .table-container {
//             overflow-x: auto;
//             border-radius: 0.5rem; /* rounded-lg */
//             box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
//             border: 1px solid #e5e7eb; /* border border-gray-200 */
//           }
//           table {
//             width: 100%;
//             border-collapse: collapse;
//             font-size: 0.875rem; /* text-sm */
//           }
//           thead {
//             background-color: #f3f4f6; /* bg-gray-100 */
//           }
//           th, td {
//             padding: 0.75rem 1rem; /* px-4 py-3 */
//             text-align: left;
//             border-bottom: 1px solid #e5e7eb; /* divide-gray-200 */
//           }
//           th {
//             font-weight: 600;
//             color: #4b5563; /* text-gray-600 */
//             text-transform: uppercase;
//             letter-spacing: 0.05em;
//           }
//           tbody tr:hover {
//             background-color: #f9fafb; /* hover:bg-gray-100 */
//           }
//           .table-input {
//             width: 100%;
//             padding: 0.25rem;
//             border-radius: 0.5rem;
//             border: 1px solid #e5e7eb;
//             font-size: 0.875rem;
//           }
//           .table-input:focus {
//             outline: 1px solid transparent;
//             outline-offset: 1px;
//             box-shadow: 0 0 0 1px #6366f1;
//             border-color: #6366f1;
//           }
//           .table-input-readonly {
//             background-color: #f3f4f6;
//           }
//           .remove-item-btn {
//             color: #ef4444; /* text-red-500 */
//           }
//           .remove-item-btn:hover {
//             color: #b91c1c; /* hover:text-red-700 */
//           }
//           .add-item-btn {
//             margin-top: 1rem; /* mt-4 */
//             padding: 0.75rem 1.5rem; /* px-6 py-3 */
//             background-color: #4f46e5; /* bg-indigo-600 */
//             color: #fff; /* text-white */
//             border-radius: 0.5rem; /* rounded-lg */
//             box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); /* shadow-md */
//             transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
//             transition-duration: 200ms; /* duration-200 */
//           }
//           .add-item-btn:hover {
//             background-color: #4338ca; /* hover:bg-indigo-700 */
//           }
//           .add-item-btn:focus {
//             outline: 2px solid transparent;
//             outline-offset: 2px;
//             box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5); /* focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 */
//             border-color: #6366f1;
//           }
//           .summary-section {
//             display: grid;
//             grid-template-columns: 1fr;
//             gap: 2rem; /* gap-8 */
//             margin-bottom: 2rem; /* mb-8 */
//           }
//           @media (min-width: 768px) {
//             .summary-section {
//               grid-template-columns: repeat(2, 1fr); /* md:grid-cols-2 */
//             }
//           }
//           .summary-card {
//             padding: 1.5rem; /* p-6 */
//             border-radius: 0.75rem; /* rounded-xl */
//             background-color: #f9fafb; /* bg-gray-50 */
//             border: 1px solid #e5e7eb; /* border border-gray-200 */
//             display: flex;
//             flex-direction: column;
//             justify-content: space-between;
//           }
//           .summary-field {
//             display: flex;
//             justify-content: space-between;
//             align-items: center;
//             margin-bottom: 1rem; /* mb-4 */
//           }
//           .summary-field.total {
//             padding-top: 1rem; /* pt-4 */
//             border-top: 2px solid #d1d5db; /* border-t-2 border-gray-300 */
//           }
//           .summary-label {
//             color: #4b5563; /* text-gray-600 */
//             font-weight: 500; /* font-medium */
//           }
//           .summary-value {
//             text-align: right; /* text-right */
//             font-weight: 600; /* font-semibold */
//             color: #1f2937; /* text-gray-800 */
//           }
//           .summary-value.total-text {
//             font-size: 1.5rem; /* text-2xl */
//             font-weight: 700; /* font-bold */
//             color: #4f46e5; /* text-indigo-600 */
//           }
//           .signature-section {
//             margin-top: 3rem; /* mt-12 */
//             display: flex;
//             justify-content: flex-end;
//           }
//           .signature-box {
//             text-align: center;
//           }
//           .signature-box p {
//             margin-bottom: 1rem; /* mb-4 */
//             color: #4b5563; /* text-gray-600 */
//           }
//           .signature-line {
//             border-bottom: 1px solid #6b7280; /* border-gray-400 */
//             width: 16rem; /* w-64 */
//             margin: 0 auto 0.5rem; /* mx-auto mb-2 */
//           }
//           .action-buttons {
//             display: flex;
//             flex-direction: column; /* flex-col */
//             justify-content: center;
//             gap: 1rem; /* space-y-4 */
//             margin-top: 3rem; /* mt-12 */
//           }
//           @media (min-width: 640px) {
//             .action-buttons {
//               flex-direction: row; /* sm:flex-row */
//               gap: 0; /* sm:space-y-0 */
//               margin-left: -0.5rem; /* sm:-space-x-4 */
//               margin-right: -0.5rem;
//             }
//             .action-buttons > * {
//               margin-left: 0.5rem;
//               margin-right: 0.5rem;
//             }
//           }
//           .submit-btn {
//             padding: 0.75rem 2rem; /* px-8 py-3 */
//             background-color: #4f46e5; /* bg-indigo-600 */
//             color: #fff; /* text-white */
//             border-radius: 9999px; /* rounded-full */
//             box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); /* shadow-lg */
//             transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
//             transition-duration: 200ms;
//             display: flex;
//             align-items: center;
//             justify-content: center;
//             gap: 0.5rem; /* space-x-2 */
//           }
//           .submit-btn:hover {
//             background-color: #4338ca; /* hover:bg-indigo-700 */
//           }
//           .submit-btn:focus {
//             outline: 2px solid transparent;
//             outline-offset: 2px;
//             box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5); /* focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 */
//             border-color: #6366f1;
//           }
//           .print-btn {
//             padding: 0.75rem 2rem;
//             background-color: #d1d5db; /* bg-gray-300 */
//             color: #1f2937; /* text-gray-800 */
//             border-radius: 9999px; /* rounded-full */
//             box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
//             transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
//             transition-duration: 200ms;
//           }
//           .print-btn:hover {
//             background-color: #9ca3af; /* hover:bg-gray-400 */
//           }
//           .print-btn:focus {
//             outline: 2px solid transparent;
//             outline-offset: 2px;
//             box-shadow: 0 0 0 2px #6b7280, 0 0 0 4px rgba(107, 114, 128, 0.5); /* focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 */
//           }
//           .status-message {
//             margin-top: 1rem;
//             text-align: center;
//             font-size: 0.875rem;
//             font-weight: 500;
//           }
//           .status-message.error {
//             color: #dc2626; /* text-red-600 */
//           }
//           .status-message.success {
//             color: #16a34a; /* text-green-600 */
//           }
//           @keyframes spin {
//             from {
//               transform: rotate(0deg);
//             }
//             to {
//               transform: rotate(360deg);
//             }
//           }
//           .animate-spin {
//             animation: spin 1s linear infinite;
//           }
//           .hidden {
//             display: none;
//           }
//           @media print {
//             .no-print {
//               display: none;
//             }
//           }
//         `}
//       </style>
//       <div className="work-order-container">
//         <header className="header">
//           <div className="header-left">
//             <img src="https://via.placeholder.com/60x60.png?text=LOGO" alt="Company Logo" className="logo" />
//             <div className="header-text">
//               <h1>Velankani Information Systems</h1>
//               <h2>Velankani Projects</h2>
//             </div>
//           </div>
//           <div className="header-right">
//             <h1>WORK ORDER</h1>
//           </div>
//         </header>

//         {/* Dynamic Form Fields */}
//         <section className="form-section">
//           <div className="form-field">
//             <label htmlFor="woNumber">W.O. Number</label>
//             <div id="woNumberDisplay" className="form-input form-input-display">{woNumber}</div>
//           </div>
//           <div className="form-field">
//             <label htmlFor="date">Date</label>
//             <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className="form-input" />
//           </div>
//           <div className="form-field">
//             <label htmlFor="validUntil">Valid until</label>
//             <input type="date" id="validUntil" value={validUntil} onChange={e => setValidUntil(e.target.value)} className="form-input" />
//           </div>
//         </section>

//         {/* Vendor & Deliver To Sections */}
//         <section className="details-section">
//           <div className="details-card">
//             <h3>Vendor</h3>
//             <label htmlFor="vendorSelect" className="form-field-label">Select Vendor</label>
//             <select id="vendorSelect" value={selectedVendorId} onChange={e => setSelectedVendorId(e.target.value)} className="form-input">
//               <option value="" disabled>Select a vendor</option>
//               {suppliers.map(s => (
//                 <option key={s.SupplierId} value={s.SupplierId}>{s.SupplierName}</option>
//               ))}
//             </select>
//             <div id="vendorDetails" className="details-text">
//               {vendorDetails && (
//                 <>
//                   <p><strong>Location:</strong> {vendorDetails.SupplierLocation}</p>
//                   <p><strong>Phone:</strong> {vendorDetails.ContactNumber}</p>
//                   {vendorDetails.Email && <p><strong>Email:</strong> {vendorDetails.Email}</p>}
//                 </>
//               )}
//             </div>
//           </div>
//           <div className="details-card">
//             <h3>Deliver to</h3>
//             <label htmlFor="deliverToSelect" className="form-field-label">Select Customer</label>
//             <select id="deliverToSelect" value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="form-input">
//               <option value="" disabled>Select a customer</option>
//               {customers.map(c => (
//                 <option key={c.CustomerId} value={c.CustomerId}>{c.CustomerName}</option>
//               ))}
//             </select>
//             <div id="deliverToDetails" className="details-text">
//               {customerDetails && (
//                 <>
//                   <p><strong>Location:</strong> {customerDetails.CustomerLocation}</p>
//                   <p><strong>Phone:</strong> {customerDetails.ContactNumber}</p>
//                   {customerDetails.Email && <p><strong>Email:</strong> {customerDetails.Email}</p>}
//                 </>
//               )}
//             </div>
//           </div>
//         </section>

//         {/* Items Section */}
//         <section className="items-section">
//           <h3>Item & Description</h3>
//           <div className="table-container">
//             <table>
//               <thead>
//                 <tr>
//                   <th>HSN/SAC</th>
//                   <th>Item Description</th>
//                   <th>QTY</th>
//                   <th>Rate</th>
//                   <th>Amount</th>
//                   <th className="no-print">Actions</th>
//                 </tr>
//               </thead>
//               <tbody id="itemsTableBody">
//                 {items.map((item, index) => (
//                   <tr key={index}>
//                     <td><input type="text" value={item.hsn} onChange={e => handleItemChange(e, index, 'hsn')} className="table-input" /></td>
//                     <td><input type="text" value={item.description} onChange={e => handleItemChange(e, index, 'description')} className="table-input" /></td>
//                     <td><input type="number" value={item.qty} onChange={e => handleItemChange(e, index, 'qty')} className="table-input" min="0" /></td>
//                     <td><input type="number" value={item.rate} onChange={e => handleItemChange(e, index, 'rate')} className="table-input" min="0" /></td>
//                     <td><input type="text" value={item.amount.toFixed(2)} readOnly className="table-input table-input-readonly" /></td>
//                     <td className="no-print">
//                       <button type="button" onClick={() => handleRemoveItem(index)} className="remove-item-btn">
//                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//                           <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm6 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
//                         </svg>
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//           <button type="button" onClick={handleAddItem} className="add-item-btn no-print">Add Item</button>
//         </section>

//         {/* Summary & Totals */}
//         <section className="summary-section">
//           <div className="notes-terms-container">
//             <div className="notes-section">
//               <h3>Notes</h3>
//               <textarea id="notes" rows="4" className="form-input"></textarea>
//             </div>
//             <div className="terms-section">
//               <h3>Terms & Conditions</h3>
//               <textarea id="terms" rows="6" className="form-input"></textarea>
//             </div>
//           </div>
//           <div className="summary-card">
//             <div className="summary-field">
//               <span className="summary-label">Subtotal:</span>
//               <span className="summary-value">${subtotal.toFixed(2)}</span>
//             </div>
//             <div className="summary-field">
//               <span className="summary-label">Tax (18% GST):</span>
//               <span className="summary-value">${tax.toFixed(2)}</span>
//             </div>
//             <div className="summary-field total">
//               <span className="summary-label total-label">Total:</span>
//               <span className="summary-value total-text">${total.toFixed(2)}</span>
//             </div>
//           </div>
//         </section>

//         {/* Signature Section */}
//         <section className="signature-section">
//           <div className="signature-box">
//             <p>For Velankani Information Systems Private Limited</p>
//             <div className="signature-line"></div>
//             <p>Authorized Signature</p>
//             <div className="signature-line"></div>
//             <p>Mayank</p>
//             <p>WhatsApp approved by Kiran<br />on 06-05-2025</p>
//           </div>
//         </section>

//         {/* Action Buttons & Status Messages */}
//         <div className="action-buttons no-print">
//           <button type="button" onClick={handleSubmit} disabled={isLoading} className="submit-btn">
//             <span>{isLoading ? 'Saving...' : 'Save Work Order'}</span>
//             {isLoading && (
//               <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
//                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
//                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
//               </svg>
//             )}
//           </button>
//           <button type="button" onClick={handlePrint} className="print-btn">Print</button>
//         </div>

//         {statusMessage.text && (
//           <div className={`status-message ${statusMessage.type}`}>
//             {statusMessage.text}
//           </div>
//         )}
//       </div>
//     </>
//   );
// }

import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Main App component
export default function App() {
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [woNumber, setWoNumber] = useState('Loading...');
  const [date, setDate] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [selectedVendorId, setSelectedVendorId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [items, setItems] = useState([
    { hsn: '8541', description: 'Server design and setup', qty: 1, rate: 10000, amount: 10000 },
    { hsn: '8541', description: 'Server design and hosting', qty: 1, rate: 47344, amount: 47344 },
    { hsn: '109221', description: 'VMS License', qty: 1, rate: 14000, amount: 14000 }
  ]);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState(`TERMS & CONDITIONS\n1. For Adroitec Engineering Solutions Private Limited\n2. Payment 100% Advance\n3. GSTIN 29AAS...C3Z\n4. For Velankani Information Systems Private Limited\n5. This Work Order covers Provision of VMC Subscription only for the below products (Model-Respective) supplied\n6. By Adroitec Engineering Solutions Private Limited to Velankani Information Systems Private Limited\n7. VMC_License`);

  const TAX_RATE = 0.18;

  // Calculate totals whenever items change
  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  // Fetch initial data for suppliers and customers
  useEffect(() => {
    async function initializeForm() {
      try {
        const [suppliersResponse, customersResponse] = await Promise.all([
          fetch('http://localhost:3000/api/suppliers/all'),
          fetch('http://localhost:3000/api/customers/all')
        ]);

        if (!suppliersResponse.ok || !customersResponse.ok) {
          throw new Error('Failed to fetch suppliers or customers data');
        }

        const suppliersData = await suppliersResponse.json();
        const customersData = await customersResponse.json();

        setSuppliers(suppliersData.data);
        setCustomers(customersData.data);
        setWoNumber('WO' + new Date().getFullYear() + String(new Date().getMonth() + 1).padStart(2, '0') + Math.floor(Math.random() * 10000).toString().padStart(4, '0'));

      } catch (error) {
        console.error('Initialization error:', error);
        setStatusMessage({ text: 'Failed to load data. Please ensure the backend is running.', type: 'error' });
      }
    }
    initializeForm();
  }, []);

  const handleAddItem = () => {
    setItems([...items, { hsn: '', description: '', qty: 0, rate: 0, amount: 0 }]);
  };

  const handleRemoveItem = (indexToRemove) => {
    setItems(items.filter((_, index) => index !== indexToRemove));
  };

  const handleItemChange = (e, index, field) => {
    const newItems = [...items];
    const value = e.target.value;
    newItems[index][field] = value;
    if (field === 'qty' || field === 'rate') {
      const qty = parseFloat(newItems[index].qty) || 0;
      const rate = parseFloat(newItems[index].rate) || 0;
      newItems[index].amount = qty * rate;
    }
    setItems(newItems);
  };

  const validateForm = () => {
    if (!date || !validUntil || !selectedVendorId || !selectedCustomerId || items.length === 0) {
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setStatusMessage({ text: 'Please fill out all required fields and add at least one item.', type: 'error' });
      return;
    }

    setIsLoading(true);

    const formData = {
      date,
      validUntil,
      vendorId: selectedVendorId,
      deliverToId: selectedCustomerId,
      items,
      subtotal,
      tax,
      total,
      notes,
      terms,
    };

    try {
      const response = await fetch('http://localhost:3000/api/workorders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const result = await response.json();
        setStatusMessage({ text: `Work Order saved successfully! WO Number: ${result.woNumber}`, type: 'success' });
        setWoNumber(result.woNumber);
      } else {
        const error = await response.json();
        setStatusMessage({ text: `Failed to save Work Order: ${error.message}`, type: 'error' });
      }
    } catch (error) {
      console.error('Submission failed:', error);
      setStatusMessage({ text: 'An error occurred. Please ensure the backend server is running.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGeneratePDF = () => {
    const input = document.getElementById('work-order-container');
    const pdfOptions = {
        margin: [10, 10, 10, 10],
        filename: `WorkOrder_${woNumber}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2canvas(input, {
      scale: 2, // Increase scale for higher resolution
      useCORS: true,
      scrollY: -window.scrollY // Capture from the top
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      // Add a header for the work order
      pdf.setFontSize(20);
      pdf.setTextColor(55, 65, 81);
      pdf.text('Work Order', pdfWidth / 2, 20, { align: 'center' });

      pdf.addImage(imgData, 'JPEG', 0, 30, pdfWidth, pdfHeight);
      pdf.save(`WorkOrder_${woNumber}.pdf`);
    });
  };

  const vendorDetails = suppliers.find(s => s.SupplierId == selectedVendorId);
  const customerDetails = customers.find(c => c.CustomerId == selectedCustomerId);

  return (
    <>
      <style>
        {`
          body {
            font-family: 'Inter', sans-serif;
            background-color: #f9fafb; /* bg-gray-50 */
            color: #1f2937; /* text-gray-800 */
            padding: 1.5rem; /* p-6 */
            min-height: 100vh; /* min-h-screen */
            display: flex; /* flex */
            align-items: center; /* items-center */
            justify-content: center; /* justify-center */
          }
          @media (min-width: 640px) { /* sm breakpoint */
            body {
              padding: 2.5rem; /* sm:p-10 */
            }
          }
          .work-order-container {
            background-color: #fff;
            padding: 2.5rem;
            border-radius: 1rem; /* rounded-2xl */
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); /* shadow-xl */
            width: 100%; /* w-full */
            max-width: 80rem; /* max-w-5xl */
            border: 1px solid #e5e7eb; /* border border-gray-200 */
          }
          .header {
            display: flex;
            flex-direction: column; /* flex-col */
            justify-content: space-between;
            align-items: center;
            padding-bottom: 1.5rem; /* pb-6 */
            margin-bottom: 2rem; /* mb-8 */
            border-bottom: 2px solid #4f46e5; /* border-b-2 border-indigo-600 */
          }
          @media (min-width: 640px) {
            .header {
              flex-direction: row; /* sm:flex-row */
            }
          }
          .header-left {
            display: flex;
            align-items: center;
            margin-bottom: 1rem; /* mb-4 */
            gap: 1rem; /* space-x-4 */
          }
          @media (min-width: 640px) {
            .header-left {
              margin-bottom: 0; /* sm:mb-0 */
            }
          }
          .logo {
            border-radius: 0.5rem; /* rounded-lg */
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
            border: 1px solid #e5e7eb; /* border border-gray-200 */
          }
          .header-text h1 {
            font-size: 1.25rem; /* text-xl */
            font-weight: 700; /* font-bold */
            color: #111827; /* text-gray-900 */
          }
          .header-text h2 {
            font-size: 1.125rem; /* text-lg */
            font-weight: 500; /* font-medium */
            color: #4b5563; /* text-gray-600 */
          }
          .header-right {
            text-align: right; /* text-right */
          }
          .header-right h1 {
            font-size: 1.875rem; /* text-3xl */
            font-weight: 800; /* font-extrabold */
            color: #3730a3; /* text-indigo-800 */
            letter-spacing: 0.05em; /* tracking-wide */
          }
          .form-section {
            display: grid;
            grid-template-columns: 1fr;
            gap: 1.5rem; /* gap-6 */
            margin-bottom: 2rem; /* mb-8 */
          }
          @media (min-width: 768px) {
            .form-section {
              grid-template-columns: repeat(3, 1fr); /* md:grid-cols-3 */
            }
          }
          .form-field label {
            display: block;
            font-size: 0.875rem; /* text-sm */
            font-weight: 500; /* font-medium */
            color: #374151; /* text-gray-700 */
          }
          .form-input {
            margin-top: 0.25rem; /* mt-1 */
            display: block;
            width: 100%;
            border-radius: 0.5rem; /* rounded-lg */
            border: 1px solid #d1d5db; /* border-gray-300 */
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
            padding: 0.75rem; /* p-3 */
            transition-property: all; /* transition-colors */
            transition-duration: 200ms; /* duration-200 */
          }
          .form-input:focus {
            outline: 2px solid transparent; /* focus:outline-none */
            outline-offset: 2px;
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5); /* focus:ring-2 focus:ring-indigo-500 */
            border-color: #6366f1; /* focus:border-indigo-500 */
          }
          .form-input-display {
            background-color: #f3f4f6; /* bg-gray-100 */
            border-color: #d1d5db; /* border-gray-300 */
            font-weight: 700; /* font-bold */
            color: #1f2937; /* text-gray-800 */
          }
          .details-section {
            display: grid;
            grid-template-columns: 1fr;
            gap: 2rem; /* gap-8 */
            margin-bottom: 2rem; /* mb-8 */
          }
          @media (min-width: 768px) {
            .details-section {
              grid-template-columns: repeat(2, 1fr); /* md:grid-cols-2 */
            }
          }
          .details-card {
            background-color: #f9fafb; /* bg-gray-50 */
            padding: 1.5rem; /* p-6 */
            border-radius: 0.75rem; /* rounded-xl */
            border: 1px solid #e5e7eb; /* border border-gray-200 */
          }
          .details-card h3 {
            font-size: 1.125rem; /* text-lg */
            font-weight: 600; /* font-semibold */
            margin-bottom: 1rem; /* mb-4 */
            color: #4338ca; /* text-indigo-700 */
          }
          .details-card select, .details-card input, .details-card textarea {
            border-radius: 0.5rem; /* rounded-lg */
            border: 1px solid #d1d5db; /* border-gray-300 */
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
            padding: 0.5rem; /* p-2 */
            width: 100%;
          }
          .details-card select:focus, .details-card textarea:focus {
            outline: 2px solid transparent;
            outline-offset: 2px;
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5);
            border-color: #6366f1;
          }
          .details-text {
            margin-top: 1rem; /* mt-4 */
            font-size: 0.875rem; /* text-sm */
            color: #4b5563; /* text-gray-600 */
          }
          .items-section {
            margin-bottom: 2rem; /* mb-8 */
          }
          .items-section h3 {
            font-size: 1.125rem; /* text-lg */
            font-weight: 600; /* font-semibold */
            margin-bottom: 1rem; /* mb-4 */
            color: #4338ca; /* text-indigo-700 */
          }
          .table-container {
            overflow-x: auto;
            border-radius: 0.5rem; /* rounded-lg */
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
            border: 1px solid #e5e7eb; /* border border-gray-200 */
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.875rem; /* text-sm */
          }
          thead {
            background-color: #f3f4f6; /* bg-gray-100 */
          }
          th, td {
            padding: 0.75rem 1rem; /* px-4 py-3 */
            text-align: left;
            border-bottom: 1px solid #e5e7eb; /* divide-gray-200 */
          }
          th {
            font-weight: 600;
            color: #4b5563; /* text-gray-600 */
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          tbody tr:hover {
            background-color: #f9fafb; /* hover:bg-gray-100 */
          }
          .table-input {
            width: 100%;
            padding: 0.25rem;
            border-radius: 0.5rem;
            border: 1px solid #e5e7eb;
            font-size: 0.875rem;
          }
          .table-input:focus {
            outline: 1px solid transparent;
            outline-offset: 1px;
            box-shadow: 0 0 0 1px #6366f1;
            border-color: #6366f1;
          }
          .table-input-readonly {
            background-color: #f3f4f6;
          }
          .remove-item-btn {
            color: #ef4444; /* text-red-500 */
          }
          .remove-item-btn:hover {
            color: #b91c1c; /* hover:text-red-700 */
          }
          .add-item-btn {
            margin-top: 1rem; /* mt-4 */
            padding: 0.75rem 1.5rem; /* px-6 py-3 */
            background-color: #4f46e5; /* bg-indigo-600 */
            color: #fff; /* text-white */
            border-radius: 0.5rem; /* rounded-lg */
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06); /* shadow-md */
            transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
            transition-duration: 200ms; /* duration-200 */
          }
          .add-item-btn:hover {
            background-color: #4338ca; /* hover:bg-indigo-700 */
          }
          .add-item-btn:focus {
            outline: 2px solid transparent;
            outline-offset: 2px;
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5); /* focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 */
            border-color: #6366f1;
          }
          .summary-section {
            display: grid;
            grid-template-columns: 1fr;
            gap: 2rem; /* gap-8 */
            margin-bottom: 2rem; /* mb-8 */
          }
          @media (min-width: 768px) {
            .summary-section {
              grid-template-columns: repeat(2, 1fr); /* md:grid-cols-2 */
            }
          }
          .summary-card {
            padding: 1.5rem; /* p-6 */
            border-radius: 0.75rem; /* rounded-xl */
            background-color: #f9fafb; /* bg-gray-50 */
            border: 1px solid #e5e7eb; /* border border-gray-200 */
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .summary-field {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1rem; /* mb-4 */
          }
          .summary-field.total {
            padding-top: 1rem; /* pt-4 */
            border-top: 2px solid #d1d5db; /* border-t-2 border-gray-300 */
          }
          .summary-label {
            color: #4b5563; /* text-gray-600 */
            font-weight: 500; /* font-medium */
          }
          .summary-value {
            text-align: right; /* text-right */
            font-weight: 600; /* font-semibold */
            color: #1f2937; /* text-gray-800 */
          }
          .summary-value.total-text {
            font-size: 1.5rem; /* text-2xl */
            font-weight: 700; /* font-bold */
            color: #4f46e5; /* text-indigo-600 */
          }
          .signature-section {
            margin-top: 3rem; /* mt-12 */
            display: flex;
            justify-content: flex-end;
          }
          .signature-box {
            text-align: center;
          }
          .signature-box p {
            margin-bottom: 1rem; /* mb-4 */
            color: #4b5563; /* text-gray-600 */
          }
          .signature-line {
            border-bottom: 1px solid #6b7280; /* border-gray-400 */
            width: 16rem; /* w-64 */
            margin: 0 auto 0.5rem; /* mx-auto mb-2 */
          }
          .action-buttons {
            display: flex;
            flex-direction: column; /* flex-col */
            justify-content: center;
            gap: 1rem; /* space-y-4 */
            margin-top: 3rem; /* mt-12 */
          }
          @media (min-width: 640px) {
            .action-buttons {
              flex-direction: row; /* sm:flex-row */
              gap: 0; /* sm:space-y-0 */
              margin-left: -0.5rem; /* sm:-space-x-4 */
              margin-right: -0.5rem;
            }
            .action-buttons > * {
              margin-left: 0.5rem;
              margin-right: 0.5rem;
            }
          }
          .submit-btn {
            padding: 0.75rem 2rem; /* px-8 py-3 */
            background-color: #4f46e5; /* bg-indigo-600 */
            color: #fff; /* text-white */
            border-radius: 9999px; /* rounded-full */
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); /* shadow-lg */
            transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
            transition-duration: 200ms;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem; /* space-x-2 */
          }
          .submit-btn:hover {
            background-color: #4338ca; /* hover:bg-indigo-700 */
          }
          .submit-btn:focus {
            outline: 2px solid transparent;
            outline-offset: 2px;
            box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.5); /* focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 */
            border-color: #6366f1;
          }
          .print-btn {
            padding: 0.75rem 2rem;
            background-color: #d1d5db; /* bg-gray-300 */
            color: #1f2937; /* text-gray-800 */
            border-radius: 9999px; /* rounded-full */
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
            transition-property: background-color, border-color, color, fill, stroke, opacity, box-shadow, transform;
            transition-duration: 200ms;
          }
          .print-btn:hover {
            background-color: #9ca3af; /* hover:bg-gray-400 */
          }
          .print-btn:focus {
            outline: 2px solid transparent;
            outline-offset: 2px;
            box-shadow: 0 0 0 2px #6b7280, 0 0 0 4px rgba(107, 114, 128, 0.5); /* focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 */
            border-color: #6366f1;
          }
          .status-message {
            margin-top: 1rem;
            text-align: center;
            font-size: 0.875rem;
            font-weight: 500;
          }
          .status-message.error {
            color: #dc2626; /* text-red-600 */
          }
          .status-message.success {
            color: #16a34a; /* text-green-600 */
          }
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
          .animate-spin {
            animation: spin 1s linear infinite;
          }
          .hidden {
            display: none;
          }
          @media print {
            .no-print {
              display: none;
            }
          }
        `}
      </style>
      <div id="work-order-container" className="work-order-container">
        <header className="header">
          <div className="header-left">
            <img src="https://via.placeholder.com/60x60.png?text=LOGO" alt="Company Logo" className="logo" />
            <div className="header-text">
              <h1>Velankani Information Systems</h1>
              <h2>Velankani Projects</h2>
            </div>
          </div>
          <div className="header-right">
            <h1>WORK ORDER</h1>
          </div>
        </header>
        
        {/* Action Buttons & Status Messages */}
        <div className="action-buttons no-print">
          <button type="button" onClick={handleSubmit} disabled={isLoading} className="submit-btn">
            <span>{isLoading ? 'Saving...' : 'Save Work Order'}</span>
            {isLoading && (
              <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
          </button>
          <button type="button" onClick={handleGeneratePDF} className="print-btn">Generate PDF</button>
        </div>
        
        {statusMessage.text && (
          <div className={`status-message ${statusMessage.type}`}>
            {statusMessage.text}
          </div>
        )}
        
        {/* Dynamic Form Fields */}
        <section className="form-section">
          <div className="form-field">
            <label htmlFor="woNumber">W.O. Number</label>
            <div id="woNumberDisplay" className="form-input form-input-display">{woNumber}</div>
          </div>
          <div className="form-field">
            <label htmlFor="date">Date</label>
            <input type="date" id="date" value={date} onChange={e => setDate(e.target.value)} className="form-input" />
          </div>
          <div className="form-field">
            <label htmlFor="validUntil">Valid until</label>
            <input type="date" id="validUntil" value={validUntil} onChange={e => setValidUntil(e.target.value)} className="form-input" />
          </div>
        </section>

        {/* Vendor & Deliver To Sections */}
        <section className="details-section">
          <div className="details-card">
            <h3>Vendor</h3>
            <label htmlFor="vendorSelect" className="form-field-label">Select Vendor</label>
            <select id="vendorSelect" value={selectedVendorId} onChange={e => setSelectedVendorId(e.target.value)} className="form-input">
              <option value="" disabled>Select a vendor</option>
              {suppliers.map(s => (
                <option key={s.SupplierId} value={s.SupplierId}>{s.SupplierName}</option>
              ))}
            </select>
            <div id="vendorDetails" className="details-text">
              {vendorDetails && (
                <>
                  <p><strong>Location:</strong> {vendorDetails.SupplierLocation}</p>
                  <p><strong>Phone:</strong> {vendorDetails.ContactNumber}</p>
                  {vendorDetails.Email && <p><strong>Email:</strong> {vendorDetails.Email}</p>}
                </>
              )}
            </div>
          </div>
          <div className="details-card">
            <h3>Deliver to</h3>
            <label htmlFor="deliverToSelect" className="form-field-label">Select Customer</label>
            <select id="deliverToSelect" value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="form-input">
              <option value="" disabled>Select a customer</option>
              {customers.map(c => (
                <option key={c.CustomerId} value={c.CustomerId}>{c.CustomerName}</option>
              ))}
            </select>
            <div id="deliverToDetails" className="details-text">
              {customerDetails && (
                <>
                  <p><strong>Location:</strong> {customerDetails.CustomerLocation}</p>
                  <p><strong>Phone:</strong> {customerDetails.ContactNumber}</p>
                  {customerDetails.Email && <p><strong>Email:</strong> {customerDetails.Email}</p>}
                </>
              )}
            </div>
          </div>
        </section>

        {/* Items Section */}
        <section className="items-section">
          <h3>Item & Description</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>HSN/SAC</th>
                  <th>Item Description</th>
                  <th>QTY</th>
                  <th>Rate</th>
                  <th>Amount</th>
                  <th className="no-print">Actions</th>
                </tr>
              </thead>
              <tbody id="itemsTableBody">
                {items.map((item, index) => (
                  <tr key={index}>
                    <td><input type="text" value={item.hsn} onChange={e => handleItemChange(e, index, 'hsn')} className="table-input" /></td>
                    <td><input type="text" value={item.description} onChange={e => handleItemChange(e, index, 'description')} className="table-input" /></td>
                    <td><input type="number" value={item.qty} onChange={e => handleItemChange(e, index, 'qty')} className="table-input" min="0" /></td>
                    <td><input type="number" value={item.rate} onChange={e => handleItemChange(e, index, 'rate')} className="table-input" min="0" /></td>
                    <td><input type="text" value={item.amount.toFixed(2)} readOnly className="table-input table-input-readonly" /></td>
                    <td className="no-print">
                      <button type="button" onClick={() => handleRemoveItem(index)} className="remove-item-btn">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm6 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={handleAddItem} className="add-item-btn no-print">Add Item</button>
        </section>

        {/* Summary & Totals */}
        <section className="summary-section">
          <div className="notes-terms-container">
            <div className="notes-section">
              <h3>Notes</h3>
              <textarea id="notes" rows="4" className="form-input" value={notes} onChange={e => setNotes(e.target.value)}></textarea>
            </div>
            <div className="terms-section">
              <h3>Terms & Conditions</h3>
              <textarea id="terms" rows="6" className="form-input" value={terms} onChange={e => setTerms(e.target.value)}></textarea>
            </div>
          </div>
          <div className="summary-card">
            <div className="summary-field">
              <span className="summary-label">Subtotal:</span>
              <span className="summary-value">${subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-field">
              <span className="summary-label">Tax (18% GST):</span>
              <span className="summary-value">${tax.toFixed(2)}</span>
            </div>
            <div className="summary-field total">
              <span className="summary-label total-label">Total:</span>
              <span className="summary-value total-text">${total.toFixed(2)}</span>
            </div>
          </div>
        </section>

        {/* Signature Section */}
        <section className="signature-section">
          <div className="signature-box">
            <p>For Velankani Information Systems Private Limited</p>
            <div className="signature-line"></div>
            <p>Authorized Signature</p>
            <div className="signature-line"></div>
            <p>Mayank</p>
            <p>WhatsApp approved by Kiran<br />on 06-05-2025</p>
          </div>
        </section>

        {/* Final Action Buttons at the bottom */}
        <div className="action-buttons no-print">
          <button type="button" onClick={handleSubmit} disabled={isLoading} className="submit-btn">
            <span>{isLoading ? 'Saving...' : 'Save Work Order'}</span>
            {isLoading && (
              <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
          </button>
          <button type="button" onClick={handleGeneratePDF} className="print-btn">Generate PDF</button>
        </div>
        
      </div>
    </>
  );
}
