import React, { useState, useCallback, useEffect } from 'react';
// import * as XLSX from 'xlsx'; // This line is removed to prevent the build error.
import axios from 'axios'; // Make sure to install axios: npm install axios

// IMPORTANT: To fix the build error, this component now assumes the 'xlsx' library is loaded globally.
// Please add the following script tag to your main public/index.html file, inside the <head> or <body> tag:
// <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>

// Define the absolute base URL for your backend API to prevent "Invalid URL" errors.
// Change this to your actual backend server address if it's different.
const API_BASE_URL = 'http://localhost:8090'; 


// Helper to format date strings or return an empty string
const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-CA').format(date); // YYYY-MM-DD format
};

// Main Component
const ExcelManager = () => {
    // State management
    const [parsedData, setParsedData] = useState(null);
    const [allMboms, setAllMboms] = useState([]);
    const [fileName, setFileName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [activeTab, setActiveTab] = useState('upload'); // 'upload' or 'view'

    // Fetch all existing MBOMs from the database on component mount
    const fetchAllMboms = useCallback(async () => {
        setIsLoading(true);
        setError(null); // Clear previous errors
        try {
            // Use the full URL for the API call
            const response = await axios.get(`${API_BASE_URL}/api/mbom`); 
            setAllMboms(response.data);
        } catch (err) {
            // --- FIX --- More descriptive error message for network/CORS issues.
            setError('Network Error: Could not connect to the backend. Please ensure your server at http://localhost:8080 is running and that it is configured to accept requests from this page (CORS).');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAllMboms();
    }, [fetchAllMboms]);

    // Handles the file parsing logic
    const handleFileParse = useCallback(async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check if the XLSX library is available
        if (typeof window.XLSX === 'undefined') {
            setError('XLSX library not found. Please ensure it is loaded correctly.');
            return;
        }

        setIsProcessing(true);
        setFileName(file.name);
        setParsedData(null);
        setError(null);
        setSuccess(null);

        try {
            const data = await file.arrayBuffer();
            // Use the globally available XLSX object
            const workbook = window.XLSX.read(data, { type: 'array', cellDates: true });
            const result = {};
            const sheetNamesToProcess = workbook.SheetNames.slice(2);

            if (sheetNamesToProcess.length === 0) {
                throw new Error("The Excel file must have at least 3 sheets to process.");
            }

            sheetNamesToProcess.forEach(sheetName => {
                const worksheet = workbook.Sheets[sheetName];
                if (!worksheet) return;

                const getCellValue = (cellAddress) => (worksheet[cellAddress] ? (worksheet[cellAddress].w || worksheet[cellAddress].v) : undefined);

                const header = {
                    DocNo: getCellValue('N1'), RevNo: getCellValue('N2'), RevDate: getCellValue('N3'),
                    ProductName: getCellValue('D4'), ProductCode: getCellValue('D5'), SubAssemblyName: getCellValue('D6'),
                    Model: getCellValue('H4'), ProductRevNo: getCellValue('H5'), SubAssemblyNo: getCellValue('H6'),
                    BOMRevNo: getCellValue('N4'), BomRevDate: getCellValue('N5'), VeplPartCode: getCellValue('N6'),
                    PreparedBy: getCellValue('D24'), ApprovedBy: getCellValue('D25'), PreparedByDate: getCellValue('G24'),
                    ApprovedByDate: getCellValue('G25'),
                };

                const parts = [];
                for (let i = 9; i <= 23; i++) {
                    const siNo = getCellValue(`A${i}`);
                    if (!siNo) break;
                    parts.push({
                        SINo: siNo, PartNo: getCellValue(`B${i}`), Description: getCellValue(`D${i}`),
                        Quantity: getCellValue(`E${i}`), Uom: getCellValue(`F${i}`), MatSpecic: getCellValue(`G${i}`),
                        RawMat: getCellValue(`H${i}`), FinishMat: getCellValue(`J${i}`), CatCode: getCellValue(`M${i}`),
                        WeightInKg: getCellValue(`N${i}`), Remarks: getCellValue(`O${i}`),
                    });
                }
                result[sheetName] = { header, parts };
            });

            setParsedData(result);
            setSuccess(`File "${file.name}" parsed successfully. Ready to save.`);
        } catch (err) {
            setError(err.message || 'An error occurred during parsing.');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    }, []);

    // Handles submitting the parsed data to the backend
    const handleSaveToDB = async () => {
        if (!parsedData) {
            setError('No data to save. Please parse a file first.');
            return;
        }
        setIsProcessing(true);
        setError(null);
        setSuccess(null);
        try {
            // Use the full URL for the API call
            const response = await axios.post(`${API_BASE_URL}/api/mbom`, parsedData);
            setSuccess(response.data.message);
            setParsedData(null); // Clear parsed data after successful save
            setFileName('');
            await fetchAllMboms(); // Refresh the list of MBOMs
            setActiveTab('view'); // Switch to the view tab
        } catch (err) {
            // --- FIX --- More descriptive error message for network/CORS issues.
            setError(err.response?.data?.message || 'Network Error: Could not save data. Please ensure your backend server is running and that CORS is configured correctly.');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };

    // Render logic
    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900">MBOM Data Management</h1>
                    <p className="text-lg text-gray-600 mt-1">Upload, parse, and view Manufacturing Bill of Materials data.</p>
                </header>

                {/* Tabs */}
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button onClick={() => setActiveTab('upload')} className={`${activeTab === 'upload' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            Upload Data
                        </button>
                        <button onClick={() => setActiveTab('view')} className={`${activeTab === 'view' ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'} whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}>
                            View Stored Data
                        </button>
                    </nav>
                </div>

                {/* Content based on active tab */}
                <div className="mt-8">
                    {activeTab === 'upload' && (
                        <div className="bg-white p-8 rounded-lg shadow-md">
                            <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-2">
                                Upload Excel File
                            </label>
                            <div className="flex items-center space-x-4">
                                <input id="file-upload" type="file" onChange={handleFileParse} accept=".xlsx, .xls" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                                {parsedData && !isProcessing && (
                                    <button onClick={handleSaveToDB} className="px-6 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50" disabled={isProcessing}>
                                        {isProcessing ? 'Saving...' : 'Save to Database'}
                                    </button>
                                )}
                            </div>
                            {fileName && <p className="text-sm text-gray-500 mt-2">Selected file: {fileName}</p>}
                            {isProcessing && <p className="text-indigo-600 mt-4">Processing...</p>}
                            {error && <p className="text-red-600 mt-4">{error}</p>}
                            {success && <p className="text-green-600 mt-4">{success}</p>}
                        </div>
                    )}

                    {activeTab === 'view' && (
                        <div className="bg-white p-8 rounded-lg shadow-md">
                            {isLoading ? (
                                <p>Loading data...</p>
                            ) : error ? ( // Display error here as well
                                <p className="text-red-600">{error}</p>
                            ) : allMboms.length === 0 ? (
                                <p>No MBOM data found in the database.</p>
                            ) : (
                                <div className="space-y-8">
                                    {allMboms.map(mbom => (
                                        <div key={mbom.MbomId} className="border border-gray-200 rounded-lg p-6">
                                            <h3 className="text-xl font-semibold text-gray-800">{mbom.SheetName} - <span className="text-indigo-600">{mbom.ProductName}</span></h3>
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-sm">
                                                <div><strong className="text-gray-600">Doc No:</strong> {mbom.DocNo}</div>
                                                <div><strong className="text-gray-600">Rev No:</strong> {mbom.RevNo}</div>
                                                <div><strong className="text-gray-600">Rev Date:</strong> {formatDate(mbom.RevDate)}</div>
                                                <div><strong className="text-gray-600">Model:</strong> {mbom.Model}</div>
                                            </div>
                                            <div className="mt-6">
                                                <h4 className="font-semibold text-gray-700 mb-2">Parts List</h4>
                                                <div className="overflow-x-auto">
                                                    <table className="min-w-full divide-y divide-gray-200">
                                                        <thead className="bg-gray-50">
                                                            <tr>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SI No</th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Part No</th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="bg-white divide-y divide-gray-200">
                                                            {mbom.MbomParts?.map(part => (
                                                                <tr key={part.MbomPartId}>
                                                                    <td className="px-4 py-2 whitespace-nowrap text-sm">{part.SINo}</td>
                                                                    <td className="px-4 py-2 whitespace-nowrap text-sm">{part.PartNo}</td>
                                                                    <td className="px-4 py-2 whitespace-nowrap text-sm">{part.Description}</td>
                                                                    <td className="px-4 py-2 whitespace-nowrap text-sm">{part.Quantity}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ExcelManager;
