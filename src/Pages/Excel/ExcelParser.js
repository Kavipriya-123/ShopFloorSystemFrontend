// import React, { useState, useCallback, useEffect } from 'react';
// import axios from 'axios'; // Make sure to install axios: npm install axios

// // IMPORTANT: This component assumes the 'xlsx' library is loaded globally.
// // Please add the following script tag to your main public/index.html file:
// // <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>

// // --- Configuration ---
// const API_BASE_URL = 'http://localhost:8090'; 

// // --- CSS-in-JS Styling Object ---
// const styles = {
//     body: {
//         margin: 0,
//         fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
//         backgroundColor: '#f8f9fa',
//         color: '#343a40',
//     },
//     excelManagerContainer: {
//         minHeight: '100vh',
//         padding: '2rem',
//     },
//     excelManagerContent: {
//         maxWidth: '1200px',
//         margin: '0 auto',
//     },
//     managerHeader: {
//         marginBottom: '2.5rem',
//         textAlign: 'center',
//     },
//     managerHeaderH1: {
//         fontSize: '2.5rem',
//         fontWeight: 'bold',
//         color: '#212529',
//         margin: 0,
//     },
//     managerHeaderP: {
//         fontSize: '1.125rem',
//         color: '#6c757d',
//         marginTop: '0.5rem',
//     },
//     cardWrapper: {
//         backgroundColor: '#ffffff',
//         borderRadius: '0.75rem',
//         boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
//     },
//     tabsNav: {
//         borderBottom: '1px solid #dee2e6',
//         display: 'flex',
//         justifyContent: 'center',
//         gap: '2rem',
//         padding: '0 2rem',
//     },
//     tabButton: {
//         display: 'inline-flex',
//         alignItems: 'center',
//         padding: '1rem 0.25rem',
//         border: 'none',
//         background: 'none',
//         cursor: 'pointer',
//         fontSize: '0.95rem',
//         fontWeight: 600,
//         color: '#6c757d',
//         borderBottom: '2px solid transparent',
//         transition: 'all 0.2s ease-in-out',
//     },
//     tabButtonHover: {
//         color: '#495057',
//     },
//     tabButtonActive: {
//         color: '#4f46e5',
//         borderBottomColor: '#4f46e5',
//     },
//     tabButtonSvg: {
//         marginRight: '0.5rem',
//         height: '1.25rem',
//         width: '1.25rem',
//     },
//     tabContent: {
//         padding: '2rem',
//     },
//     uploadSectionLabel: {
//         display: 'block',
//         fontSize: '1.25rem',
//         fontWeight: 600,
//         color: '#343a40',
//         marginBottom: '1rem',
//     },
//     uploadControls: {
//         display: 'flex',
//         alignItems: 'center',
//         gap: '1rem',
//     },
//     uploadControlsSmall: {
//         flexDirection: 'column',
//     },
//     fileInput: {
//         flexGrow: 1,
//         fontSize: '0.875rem',
//         color: '#495057',
//     },
//     saveButton: {
//         padding: '0.65rem 1.5rem',
//         backgroundColor: '#4f46e5',
//         color: 'white',
//         fontWeight: 600,
//         borderRadius: '0.375rem',
//         border: 'none',
//         boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
//         cursor: 'pointer',
//         transition: 'background-color 0.2s, transform 0.1s',
//         whiteSpace: 'nowrap',
//     },
//     saveButtonHover: {
//         backgroundColor: '#4338ca',
//     },
//     statusMessage: {
//         marginTop: '1rem',
//         height: '1.5rem',
//         fontWeight: 500,
//     },
//     loader: {
//         textAlign: 'center',
//         padding: '2rem',
//         color: '#6c757d',
//         fontWeight: 500,
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//         gap: '0.5rem',
//     },
//     spinner: {
//         width: '24px',
//         height: '24px',
//         border: '3px solid rgba(79, 70, 229, 0.2)',
//         borderTopColor: '#4f46e5',
//         borderRadius: '50%',
//         animation: 'spin 1s linear infinite',
//     },
//     mbomList: {
//         display: 'flex',
//         flexDirection: 'column',
//         gap: '2.5rem',
//     },
//     mbomCard: {
//         border: '1px solid #dee2e6',
//         borderRadius: '0.75rem',
//         boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
//         overflow: 'hidden',
//         transition: 'box-shadow 0.3s',
//     },
//     mbomCardHover: {
//         boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.07), 0 4px 6px -2px rgba(0, 0, 0, 0.04)',
//     },
//     mbomCardHeader: {
//         backgroundColor: '#f8f9fa',
//         padding: '1.5rem',
//         borderBottom: '1px solid #dee2e6',
//     },
//     mbomCardHeaderH3: {
//         fontSize: '1.75rem',
//         fontWeight: 'bold',
//         color: '#212529',
//         margin: 0,
//     },
//     mbomCardHeaderP: {
//         fontSize: '1rem',
//         fontWeight: 600,
//         color: '#4f46e5',
//         margin: '0.25rem 0 0',
//     },
//     mbomCardBody: {
//         padding: '1.5rem',
//     },
//     mbomCardBodyH4: {
//         fontSize: '1.125rem',
//         fontWeight: 600,
//         color: '#343a40',
//         margin: '0 0 1rem',
//     },
//     detailsGrid: {
//         display: 'grid',
//         gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
//         gap: '1.5rem 1rem',
//     },
//     detailItemP1: {
//         fontSize: '0.75rem',
//         fontWeight: 600,
//         color: '#6c757d',
//         textTransform: 'uppercase',
//         letterSpacing: '0.05em',
//         margin: '0 0 0.25rem',
//     },
//     detailItemP2: {
//         fontSize: '0.9rem',
//         color: '#212529',
//         margin: 0,
//     },
//     partsListContainer: {
//         padding: '1.5rem',
//         backgroundColor: 'rgba(248, 249, 250, 0.5)',
//     },
//     tableWrapper: {
//         overflowX: 'auto',
//         border: '1px solid #dee2e6',
//         borderRadius: '0.5rem',
//     },
//     partsTable: {
//         width: '100%',
//         borderCollapse: 'collapse',
//     },
//     partsTableTh: {
//         padding: '0.75rem 1rem',
//         textAlign: 'left',
//         fontSize: '0.75rem',
//         whiteSpace: 'nowrap',
//         fontWeight: 600,
//         color: '#495057',
//         textTransform: 'uppercase',
//         backgroundColor: '#f8f9fa',
//     },
//     partsTableTd: {
//         padding: '0.75rem 1rem',
//         textAlign: 'left',
//         fontSize: '0.875rem',
//         whiteSpace: 'nowrap',
//     },
//     partsTableTbodyTr: {
//         borderBottom: '1px solid #e9ecef',
//     },
//     naValue: {
//         color: '#adb5bd',
//     }
// };

// // --- Helper Components ---
// const formatDate = (dateStr) => {
//     if (!dateStr) return <span style={styles.naValue}>N/A</span>;
//     const date = new Date(dateStr);
//     if (isNaN(date.getTime())) return <span style={styles.naValue}>Invalid Date</span>;
//     return new Intl.DateTimeFormat('en-CA').format(date);
// };

// const displayValue = (value) => {
//     return value != null && value !== '' ? value : <span style={styles.naValue}>N/A</span>;
// };

// const DetailItem = ({ label, value }) => (
//     <div>
//         <p style={styles.detailItemP1}>{label}</p>
//         <p style={styles.detailItemP2}>{displayValue(value)}</p>
//     </div>
// );

// const Loader = ({ text = "Loading data..." }) => (
//     <div style={styles.loader}>
//         <div style={styles.spinner}></div>
//         <span>{text}</span>
//     </div>
// );

// // --- Main Component ---
// const ExcelManager = () => {
//     const [parsedData, setParsedData] = useState(null);
//     const [allMboms, setAllMboms] = useState([]);
//     const [fileName, setFileName] = useState('');
//     const [isProcessing, setIsProcessing] = useState(false);
//     const [isLoading, setIsLoading] = useState(true);
//     const [error, setError] = useState(null);
//     const [success, setSuccess] = useState(null);
//     const [activeTab, setActiveTab] = useState('upload');
    
//     // State for hover effects
//     const [isUploadTabHovered, setIsUploadTabHovered] = useState(false);
//     const [isViewTabHovered, setIsViewTabHovered] = useState(false);
//     const [isSaveButtonHovered, setIsSaveButtonHovered] = useState(false);

//     // State for responsive design
//     const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 640);

//     useEffect(() => {
//         // Add a keyframe animation rule to the document's head
//         const styleSheet = document.styleSheets[0] || document.head.appendChild(document.createElement('style')).sheet;
//         const spinAnimation = `@keyframes spin { to { transform: rotate(360deg); } }`;
//         if (![...styleSheet.cssRules].some(rule => rule.name === 'spin')) {
//             styleSheet.insertRule(spinAnimation, styleSheet.cssRules.length);
//         }

//         // Handle responsive layout
//         const handleResize = () => setIsSmallScreen(window.innerWidth < 640);
//         window.addEventListener('resize', handleResize);
        
//         // Apply body styles
//         Object.assign(document.body.style, styles.body);
        
//         return () => window.removeEventListener('resize', handleResize);
//     }, []);


//     const fetchAllMboms = useCallback(async () => {
//         setIsLoading(true);
//         setError(null);
//         try {
//             const response = await axios.get(`${API_BASE_URL}/api/mbom`); 
//             setAllMboms(response.data);
//         } catch (err) {
//             setError(`Network Error: Could not connect to the backend. Please ensure your server at ${API_BASE_URL} is running and configured for CORS.`);
//             console.error(err);
//         } finally {
//             setIsLoading(false);
//         }
//     }, []);

//     useEffect(() => {
//         if (activeTab === 'view') {
//            fetchAllMboms();
//         }
//     }, [fetchAllMboms, activeTab]);

//     const handleFileParse = useCallback(async (e) => {
//         const file = e.target.files[0];
//         if (!file) return;

//         if (typeof window.XLSX === 'undefined') {
//             setError('XLSX library not found. Please ensure it is loaded correctly.');
//             return;
//         }

//         setIsProcessing(true);
//         setFileName(file.name);
//         setParsedData(null);
//         setError(null);
//         setSuccess(null);

//         try {
//             const data = await file.arrayBuffer();
//             const workbook = window.XLSX.read(data, { type: 'array', cellDates: true });
//             const result = {};
//             const sheetNamesToProcess = workbook.SheetNames.slice(2);

//             if (sheetNamesToProcess.length === 0) throw new Error("The Excel file must have at least 3 sheets to process.");

//             sheetNamesToProcess.forEach(sheetName => {
//                 const worksheet = workbook.Sheets[sheetName];
//                 if (!worksheet) return;
//                 const getCellValue = (cellAddress) => (worksheet[cellAddress] ? (worksheet[cellAddress].w || worksheet[cellAddress].v) : undefined);
//                 const header = {
//                     DocNo: getCellValue('N1'), RevNo: getCellValue('N2'), RevDate: getCellValue('N3'),
//                     ProductName: getCellValue('D4'), ProductCode: getCellValue('D5'), SubAssemblyName: getCellValue('D6'),
//                     Model: getCellValue('H4'), ProductRevNo: getCellValue('H5'), SubAssemblyNo: getCellValue('H6'),
//                     BOMRevNo: getCellValue('N4'), BomRevDate: getCellValue('N5'), VeplPartCode: getCellValue('N6'),
//                     PreparedBy: getCellValue('D24'), ApprovedBy: getCellValue('D25'), PreparedByDate: getCellValue('G24'),
//                     ApprovedByDate: getCellValue('G25'),
//                 };
//                 const parts = [];
//                 for (let i = 9; i <= 23; i++) {
//                     const siNo = getCellValue(`A${i}`);
//                     if (!siNo) break;
//                     parts.push({
//                         SINo: siNo, PartNo: getCellValue(`B${i}`), Description: getCellValue(`D${i}`),
//                         Quantity: getCellValue(`E${i}`), Uom: getCellValue(`F${i}`), MatSpecic: getCellValue(`G${i}`),
//                         RawMat: getCellValue(`H${i}`), FinishMat: getCellValue(`J${i}`), CatCode: getCellValue(`M${i}`),
//                         WeightInKg: getCellValue(`N${i}`), Remarks: getCellValue(`O${i}`),
//                     });
//                 }
//                 result[sheetName] = { header, parts };
//             });

//             setParsedData(result);
//             setSuccess(`File "${file.name}" parsed successfully. Ready to save.`);
//         } catch (err) {
//             setError(err.message || 'An error occurred during parsing.');
//             console.error(err);
//         } finally {
//             setIsProcessing(false);
//         }
//     }, []);

//     const handleSaveToDB = async () => {
//         if (!parsedData) {
//             setError('No data to save. Please parse a file first.');
//             return;
//         }
//         setIsProcessing(true);
//         setError(null);
//         setSuccess(null);
//         try {
//             const response = await axios.post(`${API_BASE_URL}/api/mbom`, parsedData);
//             setSuccess(response.data.message);
//             setParsedData(null);
//             setFileName('');
//             await fetchAllMboms();
//             setActiveTab('view');
//         } catch (err) {
//             setError(err.response?.data?.message || 'Network Error: Could not save data. Please check your backend server and CORS configuration.');
//             console.error(err);
//         } finally {
//             setIsProcessing(false);
//         }
//     };

//     // Dynamic styles for hover effects
//     const uploadTabStyle = {
//         ...styles.tabButton,
//         ...(activeTab === 'upload' ? styles.tabButtonActive : {}),
//         ...(isUploadTabHovered && activeTab !== 'upload' ? styles.tabButtonHover : {})
//     };
//     const viewTabStyle = {
//         ...styles.tabButton,
//         ...(activeTab === 'view' ? styles.tabButtonActive : {}),
//         ...(isViewTabHovered && activeTab !== 'view' ? styles.tabButtonHover : {})
//     };
//     const saveButtonStyle = {
//         ...styles.saveButton,
//         ...(isSaveButtonHovered ? styles.saveButtonHover : {})
//     };
//     const uploadControlsStyle = {
//         ...styles.uploadControls,
//         ...(isSmallScreen ? styles.uploadControlsSmall : {})
//     };


//     return (
//         <div style={styles.excelManagerContainer}>
//             <div style={styles.excelManagerContent}>
//                 <header style={styles.managerHeader}>
//                     <h1 style={styles.managerHeaderH1}>MBOM Data Management</h1>
//                     <p style={styles.managerHeaderP}>Upload, parse, and view Manufacturing Bill of Materials data.</p>
//                 </header>

//                 <div style={styles.cardWrapper}>
//                     <nav style={styles.tabsNav} aria-label="Tabs">
//                         <button
//                             style={uploadTabStyle}
//                             onClick={() => setActiveTab('upload')}
//                             onMouseEnter={() => setIsUploadTabHovered(true)}
//                             onMouseLeave={() => setIsUploadTabHovered(false)}
//                         >
//                             <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
//                             <span>Upload Data</span>
//                         </button>
//                         <button
//                             style={viewTabStyle}
//                             onClick={() => setActiveTab('view')}
//                             onMouseEnter={() => setIsViewTabHovered(true)}
//                             onMouseLeave={() => setIsViewTabHovered(false)}
//                         >
//                             <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
//                             <span>View Stored Data</span>
//                         </button>
//                     </nav>

//                     <div style={styles.tabContent}>
//                         {activeTab === 'upload' && (
//                             <div>
//                                 <label htmlFor="file-upload" style={styles.uploadSectionLabel}>Upload Excel File</label>
//                                 <div style={uploadControlsStyle}>
//                                     <input id="file-upload" type="file" onChange={handleFileParse} accept=".xlsx, .xls" style={styles.fileInput} />
//                                     {parsedData && (
//                                         <button
//                                             style={saveButtonStyle}
//                                             onClick={handleSaveToDB}
//                                             disabled={isProcessing}
//                                             onMouseEnter={() => setIsSaveButtonHovered(true)}
//                                             onMouseLeave={() => setIsSaveButtonHovered(false)}
//                                         >
//                                             {isProcessing ? 'Saving...' : 'Save to Database'}
//                                         </button>
//                                     )}
//                                 </div>
//                                 <div style={{...styles.statusMessage, color: error ? '#dc3545' : success ? '#198754' : '#4f46e5'}}>
//                                     {isProcessing && `Processing "${fileName}"...`}
//                                     {error}
//                                     {success}
//                                 </div>
//                             </div>
//                         )}

//                         {activeTab === 'view' && (
//                             <div>
//                                 {isLoading ? <Loader /> : error ? <p style={{...styles.loader, color: '#dc3545'}}>{error}</p> : allMboms.length === 0 ? (
//                                     <p style={styles.loader}>No MBOM data found in the database.</p>
//                                 ) : (
//                                     <div style={styles.mbomList}>
//                                         {allMboms.map(mbom => (
//                                             <div key={mbom.MbomId} style={styles.mbomCard}>
//                                                 <header style={styles.mbomCardHeader}>
//                                                     <h3 style={styles.mbomCardHeaderH3}>{mbom.ProductName}</h3>
//                                                     <p style={styles.mbomCardHeaderP}>{mbom.SubAssemblyName} (Sheet: {mbom.SheetName})</p>
//                                                 </header>
                                                
//                                                 <section style={styles.mbomCardBody}>
//                                                     <h4 style={styles.mbomCardBodyH4}>Header Details</h4>
//                                                     <div style={styles.detailsGrid}>
//                                                         <DetailItem label="Document No" value={mbom.DocNo} />
//                                                         <DetailItem label="Product Code" value={mbom.ProductCode} />
//                                                         <DetailItem label="Sub-Assembly No" value={mbom.SubAssemblyNo} />
//                                                         <DetailItem label="Model" value={mbom.Model} />
//                                                         <DetailItem label="Revision No" value={mbom.RevNo} />
//                                                         <DetailItem label="BOM Rev No" value={mbom.BOMRevNo} />
//                                                         <DetailItem label="Revision Date" value={formatDate(mbom.RevDate)} />
//                                                         <DetailItem label="BOM Rev Date" value={formatDate(mbom.BomRevDate)} />
//                                                         <DetailItem label="Prepared By" value={mbom.PreparedBy} />
//                                                         <DetailItem label="Approved By" value={mbom.ApprovedBy} />
//                                                         <DetailItem label="Prepared Date" value={formatDate(mbom.PreparedByDate)} />
//                                                         <DetailItem label="Approved Date" value={formatDate(mbom.ApprovedByDate)} />
//                                                     </div>
//                                                 </section>

//                                                 <section style={styles.partsListContainer}>
//                                                     <h4 style={styles.mbomCardBodyH4}>Parts List ({mbom.MbomParts?.length || 0} items)</h4>
//                                                     <div style={styles.tableWrapper}>
//                                                         <table style={styles.partsTable}>
//                                                             <thead>
//                                                                 <tr>
//                                                                     {['SI No', 'Part No', 'Description', 'Qty', 'UOM', 'Material', 'Finish Mat', 'Cat Code', 'Weight (Kg)', 'Remarks'].map(header => (
//                                                                         <th style={styles.partsTableTh} key={header}>{header}</th>
//                                                                     ))}
//                                                                 </tr>
//                                                             </thead>
//                                                             <tbody>
//                                                                 {mbom.MbomParts?.map((part, index) => (
//                                                                     <tr key={part.MbomPartId} style={{...styles.partsTableTbodyTr, backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa'}}>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.SINo)}</td>
//                                                                         <td style={{...styles.partsTableTd, fontWeight: 500, color: '#212529' }}>{displayValue(part.PartNo)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.Description)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.Quantity)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.Uom)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.MatSpecic)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.FinishMat)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.CatCode)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.WeightInKg)}</td>
//                                                                         <td style={styles.partsTableTd}>{displayValue(part.Remarks)}</td>
//                                                                     </tr>
//                                                                 ))}
//                                                             </tbody>
//                                                         </table>
//                                                     </div>
//                                                 </section>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}
//                             </div>
//                         )}
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default ExcelManager;






import React, { useState, useCallback, useEffect } from 'react';
import axios from 'axios';
import dayjs from "dayjs";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import MBOMTemplate from "../../Components/MBOM/MBOMTemplate"; // You'll need to create this component
import * as XLSX from 'xlsx'; // Proper import instead of window.XLSX
import logo from "../../Assets/logo.png";

// --- Configuration ---
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8090';
const MBOM_API_URL = `${API_BASE_URL}/api/mbom`;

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
        marginRight: '0.5rem',
    },
    pdfButton: {
        padding: '0.5rem 1rem',
        backgroundColor: '#28a745',
        color: 'white',
        fontWeight: 600,
        borderRadius: '0.375rem',
        border: 'none',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        cursor: 'pointer',
        transition: 'background-color 0.2s',
        whiteSpace: 'nowrap',
        fontSize: '0.875rem',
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
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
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
    previewModal: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: '8px',
        maxWidth: '90vw',
        maxHeight: '90vh',
        overflow: 'auto',
        position: 'relative',
    },
    modalHeader: {
        padding: '1rem',
        borderBottom: '1px solid #dee2e6',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px 8px 0 0',
    },
    closeButton: {
        backgroundColor: '#dc3545',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        padding: '0.5rem 1rem',
        cursor: 'pointer',
        fontWeight: 600,
    },
    downloadButton: {
        backgroundColor: '#28a745',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        padding: '0.5rem 1rem',
        cursor: 'pointer',
        fontWeight: 600,
        marginRight: '0.5rem',
    },
};

// Add spin animation
const spinAnimation = `
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;
const styleElement = document.createElement('style');
styleElement.appendChild(document.createTextNode(spinAnimation));
if (!document.head.querySelector('style[data-spin-animation]')) {
    styleElement.setAttribute('data-spin-animation', 'true');
    document.head.appendChild(styleElement);
}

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
const ExcelParser = () => {
    // State management
    const [parsedData, setParsedData] = useState(null);
    const [allMboms, setAllMboms] = useState([]);
    const [fileName, setFileName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [activeTab, setActiveTab] = useState('upload');
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [selectedMbomForPreview, setSelectedMbomForPreview] = useState(null);
    
    // State for hover effects
    const [isUploadTabHovered, setIsUploadTabHovered] = useState(false);
    const [isViewTabHovered, setIsViewTabHovered] = useState(false);
    const [isSaveButtonHovered, setIsSaveButtonHovered] = useState(false);

    // State for responsive design
    const [isSmallScreen, setIsSmallScreen] = useState(window.innerWidth < 640);

    useEffect(() => {
        // Handle responsive layout
        const handleResize = () => setIsSmallScreen(window.innerWidth < 640);
        window.addEventListener('resize', handleResize);
        
        // Apply body styles
        Object.assign(document.body.style, styles.body);
        
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Global Toast configuration for consistent messaging
    const showToast = useCallback((message, type = "success") => {
        toast[type](message, {
            position: "bottom-right",
            autoClose: 3000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            progress: undefined,
        });
    }, []);

    const fetchAllMboms = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await axios.get(MBOM_API_URL);
            setAllMboms(response.data.data || response.data);
            console.log("Fetched MBOMs:", response.data.data || response.data);
        } catch (err) {
            const errorMessage = err.response?.data?.message || 
                               `Network Error: Could not connect to the backend. Please ensure your server at ${API_BASE_URL} is running and configured for CORS.`;
            setError(errorMessage);
            console.error('Fetch MBOMs error:', err);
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

        // Validate file type
        if (!file.name.match(/\.(xlsx|xls)$/i)) {
            showToast('Please select a valid Excel file (.xlsx or .xls)', 'error');
            return;
        }

        setIsProcessing(true);
        setFileName(file.name);
        setParsedData(null);
        setError(null);
        setSuccess(null);

        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data, { type: 'array', cellDates: true });
            const result = {};
            const sheetNamesToProcess = workbook.SheetNames.slice(2);

            if (sheetNamesToProcess.length === 0) {
                throw new Error("The Excel file must have at least 3 sheets to process.");
            }

            let totalParts = 0;

            sheetNamesToProcess.forEach(sheetName => {
                const worksheet = workbook.Sheets[sheetName];
                if (!worksheet) return;
                
                const getCellValue = (cellAddress) => (worksheet[cellAddress] ? (worksheet[cellAddress].w || worksheet[cellAddress].v) : undefined);
                
                const header = {
                    DocNo: getCellValue('N1'), 
                    RevNo: getCellValue('N2'), 
                    RevDate: getCellValue('N3'),
                    ProductName: getCellValue('D4'), 
                    ProductCode: getCellValue('D5'), 
                    SubAssemblyName: getCellValue('D6'),
                    Model: getCellValue('H4'), 
                    ProductRevNo: getCellValue('H5'), 
                    SubAssemblyNo: getCellValue('H6'),
                    BOMRevNo: getCellValue('N4'), 
                    BomRevDate: getCellValue('N5'), 
                    VeplPartCode: getCellValue('N6'),
                    PreparedBy: getCellValue('D24'), 
                    ApprovedBy: getCellValue('D25'), 
                    PreparedByDate: getCellValue('G24'),
                    ApprovedByDate: getCellValue('G25'),
                };
                
                const parts = [];
                for (let i = 9; i <= 23; i++) {
                    const siNo = getCellValue(`A${i}`);
                    if (!siNo) break;
                    parts.push({
                        SINo: siNo, 
                        PartNo: getCellValue(`B${i}`), 
                        Description: getCellValue(`D${i}`),
                        Quantity: getCellValue(`E${i}`), 
                        Uom: getCellValue(`F${i}`), 
                        MatSpecic: getCellValue(`G${i}`),
                        RawMat: getCellValue(`H${i}`), 
                        FinishMat: getCellValue(`J${i}`), 
                        CatCode: getCellValue(`M${i}`),
                        WeightInKg: getCellValue(`N${i}`), 
                        Remarks: getCellValue(`O${i}`),
                    });
                }
                
                totalParts += parts.length;
                result[sheetName] = { header, parts };
            });

            setParsedData(result);
            showToast(`File "${file.name}" parsed successfully. Found ${totalParts} total parts across ${sheetNamesToProcess.length} sheets.`, 'success');
            
        } catch (err) {
            const errorMessage = err.message || 'An error occurred during parsing.';
            setError(errorMessage);
            showToast(errorMessage, 'error');
            console.error('Parse error:', err);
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
            const response = await axios.post(MBOM_API_URL, parsedData);
            const message = response.data.message || 'MBOM data saved successfully!';
            setSuccess(message);
            setParsedData(null);
            setFileName('');
            
            // Clear file input
            const fileInput = document.getElementById('file-upload');
            if (fileInput) fileInput.value = '';
            
            await fetchAllMboms();
            setActiveTab('view');
            showToast(message, 'success');
            
        } catch (err) {
            const errorMessage = err.response?.data?.message || 
                               'Network Error: Could not save data. Please check your backend server and CORS configuration.';
            setError(errorMessage);
            showToast(errorMessage, 'error');
            console.error('Save error:', err);
        } finally {
            setIsProcessing(false);
        }
    };

    // Handle PDF preview
    const handlePreviewMBOM = (mbomData) => {
        setSelectedMbomForPreview(mbomData);
        setShowPreviewModal(true);
    };

    // Handle PDF download using browser's print functionality
    const handleDownloadPDF = () => {
        if (!selectedMbomForPreview) {
            showToast('No MBOM selected for download', 'error');
            return;
        }
        
        try {
            const printWindow = window.open('', '_blank', 'width=1200,height=800');
            
            if (!printWindow) {
                showToast('Please allow popups to download PDF', 'error');
                return;
            }

            const mbomHTML = generateMBOMHTML(selectedMbomForPreview);
            
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Manufacturing BOM - ${selectedMbomForPreview.DocNo || selectedMbomForPreview.ProductName || 'Unknown'}</title>
                    <meta charset="utf-8">
                    <style>
                        @page {
                            size: A4;
                            margin: 0.5in;
                        }
                        @media print {
                            body { 
                                margin: 0; 
                                -webkit-print-color-adjust: exact;
                                print-color-adjust: exact;
                            }
                            .no-print { display: none !important; }
                        }
                        body {
                            font-family: Arial, sans-serif;
                            line-height: 1.4;
                            color: #333;
                            margin: 0;
                            padding: 20px;
                        }
                        table {
                            border-collapse: collapse;
                            width: 100%;
                        }
                        th, td {
                            border: 1px solid #ddd;
                            padding: 6px 4px;
                            text-align: left;
                            font-size: 9px;
                        }
                        th {
                            background-color: #162c53 !important;
                            color: white !important;
                            font-weight: bold;
                        }
                        .header-section {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 20px;
                            margin-bottom: 20px;
                        }
                        .company-header {
                            border-bottom: 2px solid #162c53;
                            padding-bottom: 15px;
                            margin-bottom: 20px;
                            display: flex;
                            justify-content: space-between;
                            align-items: flex-start;
                        }
                        .company-info {
                            display: flex;
                            align-items: center;
                        }
                        .detail-box {
                            border: 1px solid #e0e0e0;
                            border-radius: 4px;
                            padding: 12px;
                            background-color: #f8f9fa;
                        }
                        .detail-box h3 {
                            font-size: 12px;
                            font-weight: bold;
                            color: #162c53;
                            margin: 0 0 8px 0;
                            border-bottom: 1px solid #ddd;
                            padding-bottom: 4px;
                        }
                        .detail-item {
                            margin-bottom: 6px;
                            font-size: 10px;
                        }
                        .summary-section {
                            display: grid;
                            grid-template-columns: 2fr 1fr;
                            gap: 20px;
                            margin-bottom: 20px;
                        }
                        .parts-title {
                            font-size: 14px;
                            font-weight: bold;
                            color: #162c53;
                            margin: 0 0 10px 0;
                            border-bottom: 2px solid #162c53;
                            padding-bottom: 6px;
                        }
                    </style>
                </head>
                <body>
                    ${mbomHTML}
                    <script>
                        window.onload = function() {
                            setTimeout(() => {
                                window.print();
                            }, 500);
                        };
                        
                        window.onafterprint = function() {
                            window.close();
                        };
                    </script>
                </body>
                </html>
            `);
            
            printWindow.document.close();
            showToast('PDF generation started', 'success');
            
        } catch (error) {
            console.error('Error downloading PDF:', error);
            showToast('Failed to generate PDF', 'error');
        }
    };

    // Generate MBOM HTML for PDF
    const generateMBOMHTML = (mbomData) => {
        const formatDateForHTML = (dateString) => {
            if (!dateString) return "N/A";
            try {
                const date = new Date(dateString);
                return date.toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                });
            } catch {
                return "N/A";
            }
        };

        const parts = mbomData.MbomParts || [];
        const totalQuantity = parts.reduce((sum, part) => {
            const qty = parseFloat(part.Quantity) || 0;
            return sum + qty;
        }, 0);
        
        const totalWeight = parts.reduce((sum, part) => {
            const weight = parseFloat(part.WeightInKg) || 0;
            return sum + weight;
        }, 0);
        
        return `
            <div class="company-header">
                <div class="company-info">
                    <img src="${logo}"
                         alt="Company Logo"
                         style="height: 80px; margin-right: 15px;"
                    />
                    <div>
                        <div style="font-size: 16px; font-weight: bold; color: #162c53; margin-bottom: 5px;">
                            Velankani Information Systems
                        </div>
                        <div style="font-size: 12px; font-weight: 600;">
                            Private Limited - Projects
                        </div>
                        <div style="font-size: 10px; margin-top: 5px;">
                            #43, Electronics City, Phase 1, Hosur Main Road,<br>
                            Bengaluru, Karnataka 560100, India<br>
                            GSTIN: 29AABCV0552G1ZF
                        </div>
                    </div>
                </div>
                <div style="text-align: right;">
                    <h1 style="font-size: 15px; font-weight: bold; color: #162c53; margin: 0 0 10px 0;">
                        MANUFACTURING BILL OF MATERIALS
                    </h1>
                    <div style="font-size: 10px; color: #666;">
                        Generated on: ${new Date().toLocaleDateString("en-IN")}
                    </div>
                </div>
            </div>

            <div class="header-section">
                <div class="detail-box">
                    <h3>Product Details</h3>
                    <div class="detail-item"><strong>MBOM ID:</strong> ${mbomData.MbomId || 'N/A'}</div>
                    <div class="detail-item"><strong>Product Name:</strong> ${mbomData.ProductName || 'N/A'}</div>
                    <div class="detail-item"><strong>Product Code:</strong> ${mbomData.ProductCode || 'N/A'}</div>
                    <div class="detail-item"><strong>Sub-Assembly:</strong> ${mbomData.SubAssemblyName || 'N/A'}</div>
                    <div class="detail-item"><strong>Sub-Assembly No:</strong> ${mbomData.SubAssemblyNo || 'N/A'}</div>
                    <div class="detail-item"><strong>Sheet Name:</strong> ${mbomData.SheetName || 'N/A'}</div>
                    <div class="detail-item"><strong>Model:</strong> ${mbomData.Model || 'N/A'}</div>
                </div>
                <div class="detail-box">
                    <h3>Document Details</h3>
                    <div class="detail-item"><strong>Document No:</strong> ${mbomData.DocNo || 'N/A'}</div>
                    <div class="detail-item"><strong>Revision No:</strong> ${mbomData.RevNo || 'N/A'}</div>
                    <div class="detail-item"><strong>Revision Date:</strong> ${formatDateForHTML(mbomData.RevDate)}</div>
                    <div class="detail-item"><strong>BOM Rev No:</strong> ${mbomData.BOMRevNo || 'N/A'}</div>
                    <div class="detail-item"><strong>BOM Rev Date:</strong> ${formatDateForHTML(mbomData.BomRevDate)}</div>
                    <div class="detail-item"><strong>VEPL Part Code:</strong> ${mbomData.VeplPartCode || 'N/A'}</div>
                </div>
            </div>

            <div class="header-section">
                <div class="detail-box">
                    <h3>Approval Details</h3>
                    <div class="detail-item"><strong>Prepared By:</strong> ${mbomData.PreparedBy || 'N/A'}</div>
                    <div class="detail-item"><strong>Approved By:</strong> ${mbomData.ApprovedBy || 'N/A'}</div>
                    <div class="detail-item"><strong>Prepared Date:</strong> ${formatDateForHTML(mbomData.PreparedByDate)}</div>
                    <div class="detail-item"><strong>Approved Date:</strong> ${formatDateForHTML(mbomData.ApprovedByDate)}</div>
                </div>
                <div class="detail-box" style="border: 2px solid #162c53;">
                    <h3 style="text-align: center;">MBOM Summary</h3>
                    <div style="margin-bottom: 8px;">
                        <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #e0e0e0;">
                            <span style="font-size: 10px; font-weight: 500;">Total Parts:</span>
                            <span style="font-size: 10px; font-weight: 600;">${parts.length}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #e0e0e0;">
                            <span style="font-size: 10px; font-weight: 500;">Total Quantity:</span>
                            <span style="font-size: 10px; font-weight: 600;">${totalQuantity}</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding: 4px 0; border-bottom: 1px solid #e0e0e0;">
                            <span style="font-size: 10px; font-weight: 500;">Total Weight:</span>
                            <span style="font-size: 10px; font-weight: 600;">${totalWeight.toFixed(2)} kg</span>
                        </div>
                    </div>
                </div>
            </div>

            <div style="margin-bottom: 20px;">
                <h3 class="parts-title">Parts List (${parts.length} items)</h3>
                <table>
                    <thead>
                        <tr>
                            <th>SI No</th>
                            <th>Part Number</th>
                            <th>Description</th>
                            <th>Qty</th>
                            <th>UOM</th>
                            <th>Material</th>
                            <th>Raw Mat</th>
                            <th>Finish Mat</th>
                            <th>Cat Code</th>
                            <th>Weight (kg)</th>
                            <th>Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${parts.length > 0 ? parts.map((part, index) => `
                            <tr style="background-color: ${index % 2 === 0 ? '#f9f9f9' : 'white'};">
                                <td style="text-align: center;">${part.SINo || index + 1}</td>
                                <td style="font-weight: 500;">${part.PartNo || '-'}</td>
                                <td>${part.Description || '-'}</td>
                                <td style="text-align: center; font-weight: 500;">${part.Quantity || '0'}</td>
                                <td style="text-align: center;">${part.Uom || 'pcs'}</td>
                                <td>${part.MatSpecic || '-'}</td>
                                <td>${part.RawMat || '-'}</td>
                                <td>${part.FinishMat || '-'}</td>
                                <td>${part.CatCode || '-'}</td>
                                <td style="text-align: center;">${part.WeightInKg || '0'}</td>
                                <td style="color: #666;">${part.Remarks || '-'}</td>
                            </tr>
                        `).join('') : `
                            <tr>
                                <td colspan="11" style="text-align: center; padding: 15px; color: #999; font-style: italic;">
                                    No parts added to this MBOM
                                </td>
                            </tr>
                        `}
                    </tbody>
                </table>
            </div>

            <div class="summary-section">
                <div class="detail-box">
                    <h3>Comments & Notes</h3>
                    <div style="font-size: 10px; line-height: 1.4; min-height: 40px;">
                        ${mbomData.comments || mbomData.Comments || 'Manufacturing BOM for production and assembly reference.'}
                    </div>
                </div>
                <div class="detail-box">
                    <h3>Additional Information</h3>
                    <div style="font-size: 10px; line-height: 1.4;">
                        <div class="detail-item"><strong>Created:</strong> ${formatDateForHTML(mbomData.createdAt)}</div>
                        <div class="detail-item"><strong>Updated:</strong> ${formatDateForHTML(mbomData.updatedAt)}</div>
                        <div class="detail-item"><strong>Status:</strong> Active</div>
                    </div>
                </div>
            </div>

            <div class="detail-box" style="margin-bottom: 15px;">
                <h3>MBOM Terms & Conditions</h3>
                <div style="font-size: 9px; line-height: 1.4; color: #444;">
                    <p style="margin: 0 0 3px 0;"><strong>1.</strong> This Manufacturing Bill of Materials is for production reference only and subject to change without notice.</p>
                    <p style="margin: 0 0 3px 0;"><strong>2.</strong> All dimensions, specifications, and quantities are approximate and must be verified before production.</p>
                    <p style="margin: 0 0 3px 0;"><strong>3.</strong> Alternative components may be used if specified parts are unavailable, subject to engineering approval.</p>
                    <p style="margin: 0 0 3px 0;"><strong>4.</strong> Material specifications and finish requirements must be strictly followed.</p>
                    <p style="margin: 0 0 3px 0;"><strong>5.</strong> Weight calculations are estimates and may vary based on actual material properties.</p>
                    <p style="margin: 0 0 3px 0;"><strong>6.</strong> This MBOM must be verified and approved before manufacturing begins.</p>
                </div>
            </div>

            <div style="border-top: 2px solid #162c53; padding-top: 10px; text-align: center; font-size: 9px; color: #666;">
                <div style="margin-bottom: 3px;">
                    <strong>Manufacturing Bill of Materials - Confidential Document</strong>
                </div>
                <div>This is a computer generated MBOM and does not require a signature.</div>
                <div style="margin-top: 6px; font-size: 8px;">
                    For any queries regarding this MBOM, please contact the engineering department.
                </div>
            </div>
        `;
    };

    // Render Upload Tab
    const renderUploadTab = () => (
        <div>
            <label htmlFor="file-upload" style={styles.uploadSectionLabel}>Upload Excel File</label>
            <div style={{ ...styles.uploadControls, ...(isSmallScreen ? styles.uploadControlsSmall : {}) }}>
                <input 
                    id="file-upload" 
                    type="file" 
                    onChange={handleFileParse} 
                    accept=".xlsx, .xls" 
                    style={styles.fileInput}
                    disabled={isProcessing}
                />
                {parsedData && (
                    <button
                        style={{ 
                            ...styles.saveButton, 
                            ...(isSaveButtonHovered ? styles.saveButtonHover : {}),
                            ...(isProcessing ? { opacity: 0.7, cursor: 'not-allowed' } : {})
                        }}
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
                {isProcessing && fileName && `Processing "${fileName}"...`}
                {error}
                {success}
            </div>
            
            {parsedData && (
                <div style={{ marginTop: '2rem' }}>
                    {Object.keys(parsedData).map(sheetName => (
                        <div key={sheetName} style={{ marginBottom: '2rem' }}>
                            <h4 style={styles.mbomCardBodyH4}>Header Details for Sheet: {sheetName}</h4>
                            <div style={styles.detailsGrid}>
                                <DetailItem label="Document No" value={parsedData[sheetName].header.DocNo} />
                                <DetailItem label="Product Name" value={parsedData[sheetName].header.ProductName} />
                                <DetailItem label="Product Code" value={parsedData[sheetName].header.ProductCode} />
                                <DetailItem label="Sub-Assembly Name" value={parsedData[sheetName].header.SubAssemblyName} />
                                <DetailItem label="Sub-Assembly No" value={parsedData[sheetName].header.SubAssemblyNo} />
                                <DetailItem label="Model" value={parsedData[sheetName].header.Model} />
                                <DetailItem label="Product Rev No" value={parsedData[sheetName].header.ProductRevNo} />
                                <DetailItem label="Revision No" value={parsedData[sheetName].header.RevNo} />
                                <DetailItem label="Revision Date" value={formatDate(parsedData[sheetName].header.RevDate)} />
                                <DetailItem label="BOM Rev No" value={parsedData[sheetName].header.BOMRevNo} />
                                <DetailItem label="BOM Rev Date" value={formatDate(parsedData[sheetName].header.BomRevDate)} />
                                <DetailItem label="VEPL Part Code" value={parsedData[sheetName].header.VeplPartCode} />
                                <DetailItem label="Prepared By" value={parsedData[sheetName].header.PreparedBy} />
                                <DetailItem label="Approved By" value={parsedData[sheetName].header.ApprovedBy} />
                                <DetailItem label="Prepared Date" value={formatDate(parsedData[sheetName].header.PreparedByDate)} />
                                <DetailItem label="Approved Date" value={formatDate(parsedData[sheetName].header.ApprovedByDate)} />
                            </div>
                            <h4 style={styles.mbomCardBodyH4}>Parts List ({parsedData[sheetName].parts?.length || 0} items)</h4>
                            <div style={styles.tableWrapper}>
                                <table style={styles.partsTable}>
                                    <thead>
                                        <tr>
                                            {['SI No', 'Part No', 'Description', 'Qty', 'UOM', 'Mat Specific', 'Raw Mat', 'Finish Mat', 'Cat Code', 'Weight (Kg)', 'Remarks'].map(header => (
                                                <th style={styles.partsTableTh} key={header}>{header}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {parsedData[sheetName].parts?.length > 0 ? parsedData[sheetName].parts.map((part, index) => (
                                            <tr key={`part-${index}`} style={{ ...styles.partsTableTbodyTr, backgroundColor: index % 2 === 0 ? '#fff' : '#f8f9fa' }}>
                                                <td style={styles.partsTableTd}>{displayValue(part.SINo)}</td>
                                                <td style={{ ...styles.partsTableTd, fontWeight: 500, color: '#212529' }}>{displayValue(part.PartNo)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Description)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Quantity)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Uom)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.MatSpecic)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.RawMat)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.FinishMat)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.CatCode)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.WeightInKg)}</td>
                                                <td style={styles.partsTableTd}>{displayValue(part.Remarks)}</td>
                                            </tr>
                                        )) : (
                                            <tr>
                                                <td colSpan="11" style={{ ...styles.partsTableTd, textAlign: 'center', color: '#6c757d', fontStyle: 'italic' }}>
                                                    No parts found in this sheet
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
    
    // Render View Tab
    const renderViewTab = () => (
        <div>
            {isLoading ? (
                <Loader text="Loading MBOMs..." />
            ) : error ? (
                <div style={{ ...styles.loader, color: '#dc3545', flexDirection: 'column', gap: '1rem' }}>
                    <p>{error}</p>
                    <button 
                        onClick={fetchAllMboms}
                        style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#4f46e5',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.25rem',
                            cursor: 'pointer'
                        }}
                    >
                        Retry
                    </button>
                </div>
            ) : allMboms.length === 0 ? (
                <div style={styles.loader}>
                    <p>No MBOM data found in the database.</p>
                    <button 
                        onClick={() => setActiveTab('upload')}
                        style={{
                            padding: '0.5rem 1rem',
                            backgroundColor: '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.25rem',
                            cursor: 'pointer',
                            marginLeft: '1rem'
                        }}
                    >
                        Upload First MBOM
                    </button>
                </div>
            ) : (
                <div style={styles.mbomList}>
                    {allMboms.map(mbom => (
                        <div key={mbom.MbomId} style={styles.mbomCard}>
                            <header style={styles.mbomCardHeader}>
                                <div>
                                    <h3 style={styles.mbomCardHeaderH3}>{mbom.ProductName}</h3>
                                    <p style={styles.mbomCardHeaderP}>{mbom.SubAssemblyName} (Sheet: {mbom.SheetName})</p>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button 
                                        style={styles.pdfButton} 
                                        onClick={() => handlePreviewMBOM(mbom)}
                                    >
                                        Preview PDF
                                    </button>
                                </div>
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
                                                {['SI No', 'Part No', 'Description', 'Qty', 'UOM', 'Material', 'Raw Mat', 'Finish Mat', 'Cat Code', 'Weight (Kg)', 'Remarks'].map(header => (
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
                                                    <td style={styles.partsTableTd}>{displayValue(part.RawMat)}</td>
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
    );

    // Preview Modal Component
    const PreviewModal = () => (
        showPreviewModal && selectedMbomForPreview && (
            <div style={styles.previewModal}>
                <div style={styles.modalContent}>
                    <div style={styles.modalHeader}>
                        <h4 style={{ margin: 1 }}>MBOM Preview - {selectedMbomForPreview.ProductName || selectedMbomForPreview.DocNo}</h4>
                        <div>
                            <button 
                                style={styles.downloadButton}
                                onClick={handleDownloadPDF}
                            >
                                Download PDF
                            </button>
                            <button 
                                style={styles.closeButton}
                                onClick={() => {
                                    setShowPreviewModal(false);
                                    setSelectedMbomForPreview(null);
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                    <div style={{ padding: '1rem', maxHeight: '80vh', overflow: 'auto' }}>
                        <MBOMTemplate
                            selectedMBOM={selectedMbomForPreview}
                            parts={selectedMbomForPreview.MbomParts || []}
                            formatDate={(dateString) => {
                                if (!dateString) return "";
                                try {
                                    const date = new Date(dateString);
                                    return date.toLocaleDateString("en-IN", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                    });
                                } catch {
                                    return "N/A";
                                }
                            }}
                            calculateTotalParts={() => selectedMbomForPreview.MbomParts ? selectedMbomForPreview.MbomParts.length : 0}
                            calculateTotalWeight={() => {
                                const parts = selectedMbomForPreview.MbomParts || [];
                                return parts.reduce((sum, part) => sum + (parseFloat(part.WeightInKg) || 0), 0).toFixed(2);
                            }}
                            preparedBy={selectedMbomForPreview.PreparedBy}
                            approvedBy={selectedMbomForPreview.ApprovedBy}
                            comments={selectedMbomForPreview.Comments || selectedMbomForPreview.comments || "Manufacturing BOM for production and assembly reference."}
                        />
                    </div>
                </div>
            </div>
        )
    );
    
    // Tab button styles with hover effects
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

    return (
        <div style={styles.ExcelParserContainer}>
            <div style={styles.ExcelParserContent}>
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
                            <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                            <span>Upload Data</span>
                        </button>
                        <button
                            style={viewTabStyle}
                            onClick={() => setActiveTab('view')}
                            onMouseEnter={() => setIsViewTabHovered(true)}
                            onMouseLeave={() => setIsViewTabHovered(false)}
                        >
                            <svg style={styles.tabButtonSvg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.022 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                            </svg>
                            <span>View Stored Data</span>
                        </button>
                    </nav>

                    <div style={styles.tabContent}>
                        {activeTab === 'upload' && renderUploadTab()}
                        {activeTab === 'view' && renderViewTab()}
                    </div>
                </div>
            </div>
            <PreviewModal />
            <ToastContainer />
        </div>
    );
};

export default ExcelParser;