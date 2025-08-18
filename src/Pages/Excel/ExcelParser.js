import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios'; // Make sure to install axios: npm install axios

// IMPORTANT: This component assumes the 'xlsx' library is loaded globally.
// Please add the following script tag to your main public/index.html file:
// <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>

// --- Configuration ---
const API_BASE_URL = 'http://localhost:8090'; 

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
        borderBottom: '2px solid transparent',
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
    spinner: {
        width: '24px',
        height: '24px',
        border: '3px solid rgba(79, 70, 229, 0.2)',
        borderTopColor: '#4f46e5',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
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
    }
};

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
        <div style={styles.spinner}></div>
        <span>{text}</span>
    </div>
);

// --- Main Component ---
const ExcelManager = () => {
    const [parsedData, setParsedData] = useState(null);
    const [allMboms, setAllMboms] = useState([]);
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

    useEffect(() => {
        // Add a keyframe animation rule to the document's head
        const styleSheet = document.styleSheets[0] || document.head.appendChild(document.createElement('style')).sheet;
        const spinAnimation = `@keyframes spin { to { transform: rotate(360deg); } }`;
        if (![...styleSheet.cssRules].some(rule => rule.name === 'spin')) {
            styleSheet.insertRule(spinAnimation, styleSheet.cssRules.length);
        }

        // Handle responsive layout
        const handleResize = () => setIsSmallScreen(window.innerWidth < 640);
        window.addEventListener('resize', handleResize);
        
        // Apply body styles
        Object.assign(document.body.style, styles.body);
        
        return () => window.removeEventListener('resize', handleResize);
    }, []);


    const fetchAllMboms = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/api/mbom`); 
            setAllMboms(response.data);
        } catch (err) {
            setError(`Network Error: Could not connect to the backend. Please ensure your server at ${API_BASE_URL} is running and configured for CORS.`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'view') {
           fetchAllMboms();
        }
    }, [fetchAllMboms, activeTab]);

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
            const workbook = window.XLSX.read(data, { type: 'array', cellDates: true });
            const result = {};
            const sheetNamesToProcess = workbook.SheetNames.slice(2);

            if (sheetNamesToProcess.length === 0) throw new Error("The Excel file must have at least 3 sheets to process.");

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

    const handleSaveToDB = async () => {
        if (!parsedData) {
            setError('No data to save. Please parse a file first.');
            return;
        }
        setIsProcessing(true);
        setError(null);
        setSuccess(null);
        try {
            const response = await axios.post(`${API_BASE_URL}/api/mbom`, parsedData);
            setSuccess(response.data.message);
            setParsedData(null);
            setFileName('');
            await fetchAllMboms();
            setActiveTab('view');
        } catch (err) {
            setError(err.response?.data?.message || 'Network Error: Could not save data. Please check your backend server and CORS configuration.');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };

    // Dynamic styles for hover effects
    const uploadTabStyle = {
        ...styles.tabButton,
        ...(activeTab === 'upload' ? styles.tabButtonActive : {}),
        ...(isUploadTabHovered && activeTab !== 'upload' ? styles.tabButtonHover : {})
    };
    const viewTabStyle = {
        ...styles.tabButton,
        ...(activeTab === 'view' ? styles.tabButtonActive : {}),
        ...(isViewTabHovered && activeTab !== 'view' ? styles.tabButtonHover : {})
    };
    const saveButtonStyle = {
        ...styles.saveButton,
        ...(isSaveButtonHovered ? styles.saveButtonHover : {})
    };
    const uploadControlsStyle = {
        ...styles.uploadControls,
        ...(isSmallScreen ? styles.uploadControlsSmall : {})
    };


    return (
        <div style={styles.excelManagerContainer}>
            <div style={styles.excelManagerContent}>
                <header style={styles.managerHeader}>
                    <h1 style={styles.managerHeaderH1}>MBOM Data Management</h1>
                    <p style={styles.managerHeaderP}>Upload, parse, and view Manufacturing Bill of Materials data.</p>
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
                            onClick={() => setActiveTab('view')}
                            onMouseEnter={() => setIsViewTabHovered(true)}
                            onMouseLeave={() => setIsViewTabHovered(false)}
                        >
                            <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
                            <span>View Stored Data</span>
                        </button>
                    </nav>

                    <div style={styles.tabContent}>
                        {activeTab === 'upload' && (
                            <div>
                                <label htmlFor="file-upload" style={styles.uploadSectionLabel}>Upload Excel File</label>
                                <div style={uploadControlsStyle}>
                                    <input id="file-upload" type="file" onChange={handleFileParse} accept=".xlsx, .xls" style={styles.fileInput} />
                                    {parsedData && (
                                        <button
                                            style={saveButtonStyle}
                                            onClick={handleSaveToDB}
                                            disabled={isProcessing}
                                            onMouseEnter={() => setIsSaveButtonHovered(true)}
                                            onMouseLeave={() => setIsSaveButtonHovered(false)}
                                        >
                                            {isProcessing ? 'Saving...' : 'Save to Database'}
                                        </button>
                                    )}
                                </div>
                                <div style={{...styles.statusMessage, color: error ? '#dc3545' : success ? '#198754' : '#4f46e5'}}>
                                    {isProcessing && `Processing "${fileName}"...`}
                                    {error}
                                    {success}
                                </div>
                            </div>
                        )}

                        {activeTab === 'view' && (
                            <div>
                                {isLoading ? <Loader /> : error ? <p style={{...styles.loader, color: '#dc3545'}}>{error}</p> : allMboms.length === 0 ? (
                                    <p style={styles.loader}>No MBOM data found in the database.</p>
                                ) : (
                                    <div style={styles.mbomList}>
                                        {allMboms.map(mbom => (
                                            <div key={mbom.MbomId} style={styles.mbomCard}>
                                                <header style={styles.mbomCardHeader}>
                                                    <h3 style={styles.mbomCardHeaderH3}>{mbom.ProductName}</h3>
                                                    <p style={styles.mbomCardHeaderP}>{mbom.SubAssemblyName} (Sheet: {mbom.SheetName})</p>
                                                </header>
                                                
                                                <section style={styles.mbomCardBody}>
                                                    <h4 style={styles.mbomCardBodyH4}>Header Details</h4>
                                                    <div style={styles.detailsGrid}>
                                                        <DetailItem label="Document No" value={mbom.DocNo} />
                                                        <DetailItem label="Product Code" value={mbom.ProductCode} />
                                                        <DetailItem label="Sub-Assembly No" value={mbom.SubAssemblyNo} />
                                                        <DetailItem label="Model" value={mbom.Model} />
                                                        <DetailItem label="Revision No" value={mbom.RevNo} />
                                                        <DetailItem label="BOM Rev No" value={mbom.BOMRevNo} />
                                                        <DetailItem label="Revision Date" value={formatDate(mbom.RevDate)} />
                                                        <DetailItem label="BOM Rev Date" value={formatDate(mbom.BomRevDate)} />
                                                        <DetailItem label="Prepared By" value={mbom.PreparedBy} />
                                                        <DetailItem label="Approved By" value={mbom.ApprovedBy} />
                                                        <DetailItem label="Prepared Date" value={formatDate(mbom.PreparedByDate)} />
                                                        <DetailItem label="Approved Date" value={formatDate(mbom.ApprovedByDate)} />
                                                    </div>
                                                </section>

                                                <section style={styles.partsListContainer}>
                                                    <h4 style={styles.mbomCardBodyH4}>Parts List ({mbom.MbomParts?.length || 0} items)</h4>
                                                    <div style={styles.tableWrapper}>
                                                        <table style={styles.partsTable}>
                                                            <thead>
                                                                <tr>
                                                                    {['SI No', 'Part No', 'Description', 'Qty', 'UOM', 'Material', 'Finish Mat', 'Cat Code', 'Weight (Kg)', 'Remarks'].map(header => (
                                                                        <th style={styles.partsTableTh} key={header}>{header}</th>
                                                                    ))}
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {mbom.MbomParts?.map((part, index) => (
                                                                    <tr key={part.MbomPartId} style={{...styles.partsTableTbodyTr, backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa'}}>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.SINo)}</td>
                                                                        <td style={{...styles.partsTableTd, fontWeight: 500, color: '#212529' }}>{displayValue(part.PartNo)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.Description)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.Quantity)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.Uom)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.MatSpecic)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.FinishMat)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.CatCode)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.WeightInKg)}</td>
                                                                        <td style={styles.partsTableTd}>{displayValue(part.Remarks)}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </section>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExcelManager;
