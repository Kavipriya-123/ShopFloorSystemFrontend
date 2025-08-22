
import React, { useState, useCallback, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { createRoot } from 'react-dom/client'; // React 18+ API
import axios from 'axios';
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import { jsPDF } from 'jspdf';
import BOMTemplate from "../../Components/BOM/BOMTemplate";

// --- CSS-in-JS Styling Object ---
const styles = {
    body: {
        margin: 0,
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
        backgroundColor: '#f8f9fa',
        color: '#343a40',
    },
    excelManagerContainer: {
        minHeight: '100vh',
        padding: '2rem',
    },
    excelManagerContent: {
        maxWidth: '1200px',
        margin: '0 auto',
    },
    managerHeader: {
        marginBottom: '2.5rem',
        textAlign: 'center',
    },
    managerHeaderH1: {
        fontSize: '2.5rem',
        fontWeight: 'bold',
        color: '#212529',
        margin: 0,
    },
    managerHeaderP: {
        fontSize: '1.125rem',
        color: '#6c757d',
        marginTop: '0.5rem',
    },
    cardWrapper: {
        backgroundColor: '#ffffff',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    },
    tabsNav: {
        borderBottom: '1px solid #dee2e6',
        display: 'flex',
        justifyContent: 'center',
        gap: '2rem',
        padding: '0 2rem',
    },
    tabButton: {
        display: 'inline-flex',
        alignItems: 'center',
        padding: '1rem 0.25rem',
        border: 'none',
        background: 'none',
        cursor: 'pointer',
        fontSize: '0.95rem',
        fontWeight: 600,
        color: '#6c757d',
        // Using individual properties instead of shorthand
        borderBottomWidth: '2px',
        borderBottomStyle: 'solid',
        borderBottomColor: 'transparent',
        transition: 'all 0.2s ease-in-out',
    },
    tabButtonHover: {
        color: '#495057',
    },
    tabButtonActive: {
        color: '#4f46e5',
        borderBottomColor: '#4f46e5',
    },
    tabButtonSvg: {
        marginRight: '0.5rem',
        height: '1.25rem',
        width: '1.25rem',
    },
    tabContent: {
        padding: '2rem',
    },
    uploadSectionLabel: {
        display: 'block',
        fontSize: '1.25rem',
        fontWeight: 600,
        color: '#343a40',
        marginBottom: '1rem',
    },
    uploadControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
    },
    uploadControlsSmall: {
        flexDirection: 'column',
    },
    fileInput: {
        flexGrow: 1,
        fontSize: '0.875rem',
        color: '#495057',
    },
    saveButton: {
        padding: '0.65rem 1.5rem',
        backgroundColor: '#4f46e5',
        color: 'white',
        fontWeight: 600,
        borderRadius: '0.375rem',
        border: 'none',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        cursor: 'pointer',
        transition: 'background-color 0.2s, transform 0.1s',
        whiteSpace: 'nowrap',
    },
    saveButtonHover: {
        backgroundColor: '#4338ca',
    },
    statusMessage: {
        marginTop: '1rem',
        height: '1.5rem',
        fontWeight: 500,
    },
    loader: {
        textAlign: 'center',
        padding: '2rem',
        color: '#6c757d',
        fontWeight: 500,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '0.5rem',
    },
    mbomList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2.5rem',
    },
    mbomCard: {
        border: '1px solid #dee2e6',
        borderRadius: '0.75rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        overflow: 'hidden',
        transition: 'box-shadow 0.3s',
    },
    mbomCardHover: {
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
    },
    mbomCardHeader: {
        backgroundColor: '#f8f9fa',
        padding: '1.5rem',
        borderBottom: '1px solid #dee2e6',
    },
    mbomCardHeaderH3: {
        fontSize: '1.75rem',
        fontWeight: 'bold',
        color: '#212529',
        margin: 0,
    },
    mbomCardHeaderP: {
        fontSize: '1rem',
        fontWeight: 600,
        color: '#4f46e5',
        margin: '0.25rem 0 0',
    },
    mbomCardBody: {
        padding: '1.5rem',
    },
    mbomCardBodyH4: {
        fontSize: '1.125rem',
        fontWeight: 600,
        color: '#343a40',
        margin: '0 0 1rem',
    },
    detailsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '1.5rem 1rem',
    },
    detailItemP1: {
        fontSize: '0.75rem',
        fontWeight: 600,
        color: '#6c757d',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        margin: '0 0 0.25rem',
    },
    detailItemP2: {
        fontSize: '0.9rem',
        color: '#212529',
        margin: 0,
    },
    partsListContainer: {
        padding: '1.5rem',
        backgroundColor: 'rgba(248, 249, 250, 0.5)',
    },
    tableWrapper: {
        overflowX: 'auto',
        border: '1px solid #dee2e6',
        borderRadius: '0.5rem',
    },
    partsTable: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    partsTableTh: {
        padding: '0.75rem 1rem',
        textAlign: 'left',
        fontSize: '0.75rem',
        whiteSpace: 'nowrap',
        fontWeight: 600,
        color: '#495057',
        textTransform: 'uppercase',
        backgroundColor: '#f8f9fa',
    },
    partsTableTd: {
        padding: '0.75rem 1rem',
        textAlign: 'left',
        fontSize: '0.875rem',
        whiteSpace: 'nowrap',
    },
    partsTableTbodyTr: {
        borderBottom: '1px solid #e9ecef',
    },
    naValue: {
        color: '#adb5bd',
    },
    loaderSpin: {
        border: '3px solid #ccc',
        borderTopColor: '#333',
        borderRadius: '50%',
        width: '24px',
        height: '24px',
        animation: 'spin 1s linear infinite',
    },
};

const spinAnimation = `
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;
const styleElement = document.createElement('style');
styleElement.appendChild(document.createTextNode(spinAnimation));
document.head.appendChild(styleElement);

// --- Helper Components ---
const formatDate = (dateStr) => {
    if (!dateStr) return <span style={styles.naValue}>N/A</span>;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return <span style={styles.naValue}>Invalid Date</span>;
    return new Intl.DateTimeFormat('en-CA').format(date);
};
const displayValue = (value) => {
    return value != null && value !== '' ? value : <span style={styles.naValue}>N/A</span>;
};
const DetailItem = ({ label, value }) => (
    <div>
        <p style={styles.detailItemP1}>{label}</p>
        <p style={styles.detailItemP2}>{displayValue(value)}</p>
    </div>
);
const Loader = ({ text = "Loading data..." }) => (
    <div style={styles.loader}>
        <div style={styles.loaderSpin}></div>
        <span>{text}</span>
    </div>
);
// --- Main Component ---
const AssemblyBOMManagement = () => {
    const [parsedData, setParsedData] = useState(null);
    const [allBoms, setAllBoms] = useState([]);
    const [fileName, setFileName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [activeTab, setActiveTab] = useState('upload');
    
    // State for hover effects
    const [isUploadTabHovered, setIsUploadTabHovered] = useState(false);
    const [isViewTabHovered, setIsViewTabHovered] = useState(false);
    const [isSaveButtonHovered, setIsSaveButtonHovered] = useState(false);
    // State for responsive design
    const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 640);
    const API_URL = 'http://localhost:8090';
    const ASSEMBLY_BOM_API_URL = `${API_URL}/assemblyboms`;
    
    useEffect(() => {
        // Handle responsive layout
        const handleResize = () => setIsSmallScreen(window.innerWidth < 640);
        window.addEventListener('resize', handleResize);
        
        // Apply body styles
        Object.assign(document.body.style, styles.body);
        
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    
    // Global Toast configuration for consistent messaging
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
    
    const fetchAllBoms = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${ASSEMBLY_BOM_API_URL}/all`); 
            setAllBoms(response.data.data);
            console.log("Fetched BOMs:", response.data.data);
        } catch (err) {
            setError(`Network Error: Could not connect to the backend. Please ensure your server at ${API_URL} is running and configured for CORS.`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [ASSEMBLY_BOM_API_URL, API_URL]);
    
    useEffect(() => {
        if (activeTab === 'view') {
            fetchAllBoms();
        }
    }, [fetchAllBoms, activeTab]);
    
    const handleFileParse = useCallback(async (e) => {
        const file = e.target.files[0];
        if (!file) return;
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
            // @ts-ignore
            const workbook = window.XLSX.read(data, { type: 'array', cellDates: true });
            
            const result = {};
            // The user wants to parse the sheet named "1.0"
            const sheetName = "1.0"; 
            const worksheet = workbook.Sheets[sheetName];
            if (!worksheet) throw new Error(`The Excel file must have a sheet named "${sheetName}".`);
            const getCellValue = (cellAddress) => (worksheet[cellAddress] ? (worksheet[cellAddress].w || worksheet[cellAddress].v) : undefined);
            
            const header = {
                DocumentNo: getCellValue('D1'), 
                ProductCode: getCellValue('D5'), 
                Model: getCellValue('H4'),
                ProductRevNo: getCellValue('H5'),
                DocNo: getCellValue('N1'),
                RevNo: getCellValue('N2'),
                RevDate: getCellValue('N3'),
                BomRevNo: getCellValue('N4'),
                BomRevDate: getCellValue('N5'),
                PreparedBy: getCellValue('D23'),
                CheckedBy: getCellValue('D24'),
                ApprovedBy: getCellValue('D25'),
            };
            const parts = [];
            // Assuming parts data starts from row 9 and goes to a maximum of 23
            for (let i = 9; i <= 23; i++) {
                const siNo = getCellValue(`A${i}`);
                if (!siNo) break;
                parts.push({
                    SiNo: siNo, 
                    DrawingPartNo: getCellValue(`B${i}`), 
                    Description: getCellValue(`D${i}`),
                    QtyAsly: getCellValue(`E${i}`), 
                    Uom: getCellValue(`F${i}`), 
                    Type: getCellValue(`G${i}`),
                    ProductCode: getCellValue(`H${i}`),
                    CatCode: getCellValue(`M${i}`), 
                    Remarks: getCellValue(`O${i}`),
                });
            }
            result[sheetName] = { header, parts };
            setParsedData(result);
            showToast(`File "${file.name}" parsed successfully. Ready to save.`, 'success');
        } catch (err) {
            showToast(err.message || 'An error occurred during parsing.', 'error');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    }, [showToast]);
    
    const handleSaveToDB = async () => {
        if (!parsedData) {
            showToast('No data to save. Please parse a file first.', 'error');
            return;
        }
        setIsProcessing(true);
        setError(null);
        setSuccess(null);
        try {
            const bomDataToSave = Object.values(parsedData).map(sheetData => {
                const { header, parts } = sheetData;
                return {
                    // Mapping parsed data to the API's expected structure
                    docNo: header.DocNo,
                    revNo: header.RevNo,
                    revDate: header.RevDate,
                    preparedBy: header.PreparedBy,
                    checkedBy: header.CheckedBy,
                    approvedBy: header.ApprovedBy,
                    parts: parts,
                    // Hardcoded values as requested to remove the form fields
                    customerId: 1, 
                    productId: 1, 
                };
            });
            const response = await axios.post(`${ASSEMBLY_BOM_API_URL}/create`, {
                assemblyBomData: bomDataToSave[0],
                parts: bomDataToSave[0].parts
            });
            setSuccess(response.data.message);
            setParsedData(null);
            setFileName('');
            await fetchAllBoms();
            setActiveTab('view');
            showToast(response.data.message, 'success');
        } catch (err) {
            showToast(err.response?.data?.message || 'Network Error: Could not save data. Please check your backend server and CORS configuration.', 'error');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handleExportPDF = async (bomData) => {
        try {
            // Create a new PDF instance
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            // Create a temporary container for the BOM template
            const tempContainer = document.createElement('div');
            tempContainer.style.position = 'absolute';
            tempContainer.style.left = '-9999px';
            document.body.appendChild(tempContainer);
            
            // Render the BOM template into the container
            const bomTemplate = React.createElement(BOMTemplate, {
                selectedBOM: {
                    bomId: bomData.bomId,
                    docNo: bomData.DocNo,
                    revNo: bomData.RevNo,
                    revDate: bomData.RevDate,
                    productCode: bomData.ProductCode,
                    model: bomData.Model,
                    preparedBy: bomData.PreparedBy,
                    checkedBy: bomData.CheckedBy,
                    approvedBy: bomData.ApprovedBy,
                    createdAt: bomData.createdAt,
                    updatedAt: bomData.updatedAt
                },
                parts: bomData.Parts || [],
                formatDate: (dateString) => {
                    if (!dateString) return "";
                    const date = new Date(dateString);
                    return date.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                    });
                },
                calculateTotalParts: () => bomData.Parts ? bomData.Parts.length : 0,
                calculateTotalCost: () => "0.00",
                preparedBy: bomData.PreparedBy,
                checkedBy: bomData.CheckedBy,
                approvedBy: bomData.ApprovedBy,
                comments: bomData.Comments || "No comments provided."
            });
            
            // Check if createRoot is available (React 18+)
            if (typeof createRoot === 'function') {
                // Use React 18 API
                const root = createRoot(tempContainer);
                root.render(bomTemplate);
                
                // Wait for the component to render
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // Convert the rendered component to PDF
                pdf.html(tempContainer, {
                    callback: function(pdf) {
                        // Save the PDF
                        pdf.save(`Assembly_BOM_${bomData.DocNo}.pdf`);
                        
                        // Clean up
                        root.unmount();
                        document.body.removeChild(tempContainer);
                        
                        showToast("PDF exported successfully.", "success");
                    },
                    x: 0,
                    y: 0,
                    width: 210, // A4 width in mm
                    windowWidth: 1200 // Approximate window width for rendering
                });
            } else {
                // Fallback to React 17 API
                ReactDOM.render(bomTemplate, tempContainer);
                
                // Wait for the component to render
                await new Promise(resolve => setTimeout(resolve, 1000));
                
                // Convert the rendered component to PDF
                pdf.html(tempContainer, {
                    callback: function(pdf) {
                        // Save the PDF
                        pdf.save(`Assembly_BOM_${bomData.DocNo}.pdf`);
                        
                        // Clean up
                        ReactDOM.unmountComponentAtNode(tempContainer);
                        document.body.removeChild(tempContainer);
                        
                        showToast("PDF exported successfully.", "success");
                    },
                    x: 0,
                    y: 0,
                    width: 210, // A4 width in mm
                    windowWidth: 1200 // Approximate window width for rendering
                });
            }
        } catch (error) {
            console.error("Error exporting PDF:", error);
            showToast("Failed to export PDF.", "error");
        }
    };
    
    const renderUploadTab = () => (
        <div>
            <label htmlFor="file-upload" style={styles.uploadSectionLabel}>Upload Excel File</label>
            <div style={{ ...styles.uploadControls, ...(isSmallScreen ? styles.uploadControlsSmall : {}) }}>
                <input id="file-upload" type="file" onChange={handleFileParse} accept=".xlsx, .xls" style={styles.fileInput} />
                {parsedData && (
                    <button
                        style={{ ...styles.saveButton, ...(isSaveButtonHovered ? styles.saveButtonHover : {}) }}
                        onClick={handleSaveToDB}
                        disabled={isProcessing}
                        onMouseEnter={() => setIsSaveButtonHovered(true)}
                        onMouseLeave={() => setIsSaveButtonHovered(false)}
                    >
                        {isProcessing ? 'Saving...' : 'Save to Database'}
                    </button>
                )}
            </div>
            <div style={{ ...styles.statusMessage, color: error ? '#dc3545' : success ? '#198754' : '#4f46e5' }}>
                {isProcessing && `Processing "${fileName}"...`}
                {error}
                {success}
            </div>
            
            {parsedData && (
                <div style={{ marginTop: '2rem' }}>
                    {Object.keys(parsedData).map(sheetName => (
                        <div key={sheetName}>
                            <h4 style={styles.mbomCardBodyH4}>Header Details for Sheet: {sheetName}</h4>
                            <div style={styles.detailsGrid}>
                                <DetailItem label="Document No" value={parsedData[sheetName].header.DocNo} />
                                <DetailItem label="Product Code" value={parsedData[sheetName].header.ProductCode} />
                                <DetailItem label="Model" value={parsedData[sheetName].header.Model} />
                                <DetailItem label="Product Rev No" value={parsedData[sheetName].header.ProductRevNo} />
                                <DetailItem label="Doc No" value={parsedData[sheetName].header.DocNo} />
                                <DetailItem label="Rev No" value={parsedData[sheetName].header.RevNo} />
                                <DetailItem label="Rev Date" value={formatDate(parsedData[sheetName].header.RevDate)} />
                                <DetailItem label="BOM Rev No" value={parsedData[sheetName].header.BomRevNo} />
                                <DetailItem label="BOM Rev Date" value={formatDate(parsedData[sheetName].header.BomRevDate)} />
                                <DetailItem label="Prepared By" value={parsedData[sheetName].header.PreparedBy} />
                                <DetailItem label="Checked By" value={parsedData[sheetName].header.CheckedBy} />
                                <DetailItem label="Approved By" value={parsedData[sheetName].header.ApprovedBy} />
                            </div>
                            <h4 style={styles.mbomCardBodyH4}>Parts List ({parsedData[sheetName].parts?.length || 0} items)</h4>
                            <div style={styles.tableWrapper}>
                                <table style={styles.partsTable}>
                                    <thead>
                                        <tr>
                                            {['SI.no', 'Drawing/PartNo', 'Description', 'Qty/Asly', 'UOM', 'Type', 'Product code', 'CAT code', 'Remarks'].map(header => (
                                                <th style={styles.partsTableTh} key={header}>{header}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {parsedData[sheetName].parts?.map((part, index) => (
                                            <tr key={`part-${index}`} style={{ ...styles.partsTableTbodyTr, backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa' }}>
                                                <td style={styles.partsTableTd}>{displayValue(part.SiNo)}</td>
                                                <td style={{ ...styles.partsTableTd, fontWeight: 500, color: '#212529' }}>{displayValue(part.DrawingPartNo)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Description)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.QtyAsly)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Uom)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Type)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.ProductCode)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.CATCode)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Remarks)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
    
    const renderViewTab = () => (
        <div>
            {isLoading ? <Loader /> : error ? <p style={{ ...styles.loader, color: '#dc3545' }}>{error}</p> : allBoms.length === 0 ? (
                <p style={styles.loader}>No Assembly BOM data found in the database.</p>
            ) : (
                <div style={styles.mbomList}>
                    {allBoms.map(bom => (
                        <div key={bom.bomId} style={styles.mbomCard} id={`bom-card-${bom.bomId}`}>
                            <header style={styles.mbomCardHeader}>
                                <h3 style={styles.mbomCardHeaderH3}>{bom.DocNo}</h3>
                                <p style={styles.mbomCardHeaderP}>BOM ID: {bom.BomId}</p>
                                <button style={styles.saveButton} onClick={() => handleExportPDF(bom)}>Export as PDF</button>
                            </header>
                            <section style={styles.mbomCardBody}>
                                <h4 style={styles.mbomCardBodyH4}>Details</h4>
                                <div style={styles.detailsGrid}>
                                    <DetailItem label="Document No" value={bom.DocNo} />
                                    <DetailItem label="Revision No" value={bom.RevNo} />
                                    <DetailItem label="Revision Date" value={formatDate(bom.RevDate)} />
                                    <DetailItem label="Prepared By" value={bom.PreparedBy} />
                                    <DetailItem label="Checked By" value={bom.CheckedBy} />
                                    <DetailItem label="Approved By" value={bom.ApprovedBy} />
                                </div>
                            </section>
                            {bom.Parts && bom.Parts.length > 0 && (
                                <section style={styles.partsListContainer}>
                                    <h4 style={styles.mbomCardBodyH4}>Parts List ({bom.Parts.length} items)</h4>
                                    <div style={styles.tableWrapper}>
                                        <table style={styles.partsTable}>
                                            <thead>
                                                <tr>
                                                    {['SI.no', 'Drawing/PartNo', 'Description', 'Qty/Asly', 'UOM', 'Type', 'Product code', 'CAT code', 'Remarks'].map(header => (
                                                        <th style={styles.partsTableTh} key={header}>{header}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {bom.Parts.map((part, index) => (
                                                    <tr key={`${bom.bomId}-part-${index}`} style={{ ...styles.partsTableTbodyTr, backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa' }}>
                                                        <td style={styles.partsTableTd}>{displayValue(part.SiNo)}</td>
                                                        <td style={{ ...styles.partsTableTd, fontWeight: 500, color: '#212529' }}>{displayValue(part.DrawingPartNo)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.Description)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.QtyAsly)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.Uom)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.Type)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.ProductCode)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.CatCode)}</td>
                                                        <td style={styles.partsTableTd}>{displayValue(part.Remarks)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
    
    const uploadTabStyle = { ...styles.tabButton, ...(activeTab === 'upload' ? styles.tabButtonActive : {}), ...(isUploadTabHovered && activeTab !== 'upload' ? styles.tabButtonHover : {}) };
    const viewTabStyle = { ...styles.tabButton, ...(activeTab === 'view' ? styles.tabButtonActive : {}), ...(isViewTabHovered && activeTab !== 'view' ? styles.tabButtonHover : {}) };
    
    return (
        <div style={styles.excelManagerContainer}>
            <div style={styles.excelManagerContent}>
                <header style={styles.managerHeader}>
                    <h1 style={styles.managerHeaderH1}>Assembly BOM Management</h1>
                    <p style={styles.managerHeaderP}>Upload, parse, and view Assembly Bill of Materials data.</p>
                </header>
                <div style={styles.cardWrapper}>
                    <nav style={styles.tabsNav} aria-label="Tabs">
                        <button
                            style={uploadTabStyle}
                            onClick={() => setActiveTab('upload')}
                            onMouseEnter={() => setIsUploadTabHovered(true)}
                            onMouseLeave={() => setIsUploadTabHovered(false)}
                        >
                            <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
                            <span>Upload Data</span>
                        </button>
                        <button
                            style={viewTabStyle}
                            onClick={() =>setActiveTab('view')}
                            onMouseEnter={() => setIsViewTabHovered(true)}
                            onMouseLeave={() => setIsViewTabHovered(false)}
                        >
                            <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
                            <span>View Stored Data</span>
                        </button>
                    </nav>
                    <div style={styles.tabContent}>
                        {activeTab === 'upload' && renderUploadTab()}
                        {activeTab === 'view' && renderViewTab()}
                    </div>
                </div>
            </div>
            <ToastContainer />
        </div>
    );
};

export default AssemblyBOMManagement;