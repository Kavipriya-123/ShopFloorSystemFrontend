import React, { useRef, useState, useEffect } from 'react';

// --- Helper Components ---
const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', height: '20px', width: '20px' }}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="7 10 12 15 17 10" />
        <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
);

const LoadingSpinner = () => (
    <div className="spinner-border spinner-border-sm text-light me-2" role="status">
        <span className="visually-hidden">Loading...</span>
    </div>
);

// --- Main Service WorkOrder PDF Component ---
const ServiceWorkOrderPDF = ({ workOrderData }) => {
    const workOrderRef = useRef(null);
    const [librariesLoaded, setLibrariesLoaded] = useState(false);
    
    // --- State for Interactive Signature ---
    const [signatureName, setSignatureName] = useState(workOrderData.approval.name || "");
    const [fontFamily, setFontFamily] = useState("Cursive"); // Default to a script-like font

    // --- Dynamically load external libraries for PDF generation ---
    useEffect(() => {
        const loadScript = (src) => new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) return resolve();
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = () => reject(new Error(`Script load error for ${src}`));
            document.head.appendChild(script);
        });

        const loadStylesheet = (href) => new Promise((resolve, reject) => {
            if (document.querySelector(`link[href="${href}"]`)) return resolve();
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.onload = resolve;
            link.onerror = () => reject(new Error(`Stylesheet load error for ${href}`));
            document.head.appendChild(link);
        });

        loadStylesheet('https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css')
            .then(() => Promise.all([
                loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'),
                loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js')
            ]))
            .then(() => setLibrariesLoaded(true))
            .catch(error => console.error("Failed to load external libraries:", error));
    }, []);

    // --- PDF Download Handler ---
    const handleDownloadPdf = () => {
        const input = workOrderRef.current;
        if (!input || !librariesLoaded) {
            console.error("PDF generation library not loaded or element not found.");
            return;
        }
        const { jsPDF } = window.jspdf;
        window.html2canvas(input, { scale: 2.5, useCORS: true }).then((canvas) => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4', true);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
            pdf.save(`ServiceWorkOrder-${workOrderData.workOrder.woNo.replace(/\//g, '_')}.pdf`);
        });
    };

    // --- Helper to format numbers as Indian currency ---
    const formatCurrency = (value) => {
        const num = parseFloat(value) || 0;
        return new Intl.NumberFormat('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(num);
    };

    const validItems = workOrderData.items || [];

    return (
        <div style={{ backgroundColor: '#f8f9fa', padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '15px', gap: '10px' }}>
                <button
                    onClick={handleDownloadPdf}
                    disabled={!librariesLoaded}
                    className="btn btn-primary d-flex align-items-center"
                >
                    {librariesLoaded ? <DownloadIcon /> : <LoadingSpinner />}
                    {librariesLoaded ? 'Download PDF' : 'Loading...'}
                </button>
            </div>

            <div
                ref={workOrderRef}
                style={{
                    fontFamily: "'Helvetica Neue', 'Arial', sans-serif",
                    padding: "30px",
                    backgroundColor: "#ffffff",
                    color: "#333",
                    fontSize: "12px",
                    lineHeight: "1.5",
                    boxShadow: '0 0 15px rgba(0,0,0,0.05)',
                    border: '1px solid #dee2e6'
                }}
            >
                {/* Header Section */}
                <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "3px solid #162c53ff", paddingBottom: "15px", marginBottom: "25px" }}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <img src={workOrderData.company.logoUrl} alt="Company Logo" style={{ height: "80px", marginRight: "20px" }} />
                        <div>
                            <div style={{ fontSize: "20px", fontWeight: "bold", color: "#162c53ff", marginBottom: "5px" }}>{workOrderData.company.name}</div>
                            <div style={{ fontSize: "11px" }}>
                                {workOrderData.company.address.join(', ')}<br />
                                <strong>GSTIN:</strong> {workOrderData.company.gstin}
                            </div>
                        </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                        <h1 style={{ fontSize: "28px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0" }}>{workOrderData.workOrder.title || 'SERVICE WORK ORDER'}</h1>
                        <div style={{ fontSize: "11px", color: "#666" }}>
                            Generated on: {new Date().toLocaleDateString("en-IN", { day: '2-digit', month: 'short', year: 'numeric' })}
                        </div>
                    </div>
                </header>

                {/* Details Grid Section */}
                <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px", marginBottom: "25px" }}>
                    {/* Work Order Details */}
                    <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px", backgroundColor: "#f8f9fa" }}>
                        <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Work Order Details</h3>
                        <p style={{ margin: "0 0 8px 0" }}><strong>Order ID:</strong> {workOrderData.workOrder.woNo || "N/A"}</p>
                        <p style={{ margin: "0 0 8px 0" }}><strong>Date:</strong> {workOrderData.workOrder.date}</p>
                        <p style={{ margin: "0 0 8px 0" }}><strong>Reference:</strong> {workOrderData.workOrder.reference || "N/A"}</p>
                        <p style={{ margin: "0 0 8px 0" }}><strong>Cost Center:</strong> {workOrderData.workOrder.costCenterCode || "N/A"}</p>
                    </div>

                    {/* Vendor Details */}
                    <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px" }}>
                        <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Vendor (Supplier)</h3>
                        <p style={{ fontWeight: "bold", margin: "0 0 5px 0" }}>{workOrderData.vendor.name}</p>
                        <p style={{ margin: "0 0 3px 0" }}>{workOrderData.vendor.address.join(', ')}</p>
                        <p style={{ margin: "0 0 3px 0" }}><strong>GSTIN:</strong> {workOrderData.vendor.gstin}</p>
                        <p style={{ margin: "0 0 3px 0" }}><strong>Email:</strong> {workOrderData.vendor.email}</p>
                    </div>

                    {/* Delivery Details */}
                    <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px" }}>
                        <h3 style={{ fontSize: "14px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 10px 0", borderBottom: "1px solid #ddd", paddingBottom: "5px" }}>Deliver To</h3>
                        <p style={{ fontWeight: "bold", margin: "0 0 5px 0" }}>{workOrderData.deliverTo.name}</p>
                        <p style={{ margin: "0 0 3px 0" }}>{workOrderData.deliverTo.address.join(', ')}</p>
                        <p style={{ margin: "0 0 3px 0" }}><strong>GSTIN:</strong> {workOrderData.deliverTo.gstin}</p>
                    </div>
                </section>

                {/* Items Table */}
                <section style={{ marginBottom: "25px" }}>
                    <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 15px 0", borderBottom: "2px solid #162c53ff", paddingBottom: "8px" }}>Order Items</h3>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ backgroundColor: "#162c53ff", color: "white" }}>
                                {["S.No", "Item & Description", "HSN/SAC", "Qty", "Rate (₹)", "Amount (₹)"].map(header => (
                                    <th key={header} style={{ border: "1px solid #ddd", padding: "10px 8px", textAlign: header.includes("Rate") || header.includes("Amount") ? "right" : "left", fontSize: "11px", fontWeight: "bold" }}>{header}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {validItems.length > 0 ? (
                                validItems.map((item, index) => (
                                    <tr key={item.sno} style={{ backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white" }}>
                                        <td style={{ border: "1px solid #ddd", padding: "8px", textAlign: "center", fontSize: "11px" }}>{item.sno}</td>
                                        <td style={{ border: "1px solid #ddd", padding: "8px", fontSize: "11px", fontWeight: "500", whiteSpace: 'pre-wrap' }}>{item.description}</td>
                                        <td style={{ border: "1px solid #ddd", padding: "8px", fontSize: "11px" }}>{item.hsnSac}</td>
                                        <td style={{ border: "1px solid #ddd", padding: "8px", textAlign: "center", fontSize: "11px" }}>{item.qty.toFixed(2)}</td>
                                        <td style={{ border: "1px solid #ddd", padding: "8px", textAlign: "right", fontSize: "11px" }}>{formatCurrency(item.rate)}</td>
                                        <td style={{ border: "1px solid #ddd", padding: "8px", textAlign: "right", fontSize: "11px", fontWeight: "600", color: "#162c53ff" }}>{formatCurrency(item.amount)}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ border: "1px solid #ddd", padding: "20px", textAlign: "center", color: "#999" }}>No items in this work order.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </section>

                {/* Summary & Notes Section */}
                <section style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "25px", marginBottom: "25px" }}>
                     {/* Notes & Terms */}
                    <div>
                         <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px", marginBottom: "15px" }}>
                             <h4 style={{ fontSize: "12px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 8px 0" }}>Notes:</h4>
                             <div style={{ fontSize: "11px", lineHeight: "1.5" }}>
                                {workOrderData.notes.map((note, index) => <p key={index} style={{margin: '0 0 4px 0'}}>{note}</p>)}
                             </div>
                         </div>
                         <div style={{ border: "1px solid #e0e0e0", borderRadius: "6px", padding: "15px" }}>
                             <h4 style={{ fontSize: "12px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 8px 0" }}>Payment Terms:</h4>
                             <p style={{ fontSize: "11px", margin: 0 }}>{workOrderData.paymentTerms}</p>
                         </div>
                    </div>
                    {/* Financial Summary */}
                    <div style={{ border: "2px solid #162c53ff", borderRadius: "8px", padding: "20px", backgroundColor: "#f8f9fa" }}>
                        <h3 style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 15px 0", textAlign: "center", borderBottom: "1px solid #162c53ff", paddingBottom: "8px" }}>Order Summary</h3>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #e0e0e0" }}>
                            <span>Sub Total:</span>
                            <span style={{ fontWeight: "600" }}>₹ {formatCurrency(workOrderData.summary.subTotal)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #e0e0e0" }}>
                            <span>CGST (9%):</span>
                            <span style={{ fontWeight: "600" }}>₹ {formatCurrency(workOrderData.summary.cgst)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #e0e0e0" }}>
                            <span>SGST (9%):</span>
                            <span style={{ fontWeight: "600" }}>₹ {formatCurrency(workOrderData.summary.sgst)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
                            <span>IGST:</span>
                            <span style={{ fontWeight: "600" }}>₹ {formatCurrency(workOrderData.summary.igst)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderTop: "2px solid #162c53ff", marginTop: "8px" }}>
                            <span style={{ fontSize: "16px", fontWeight: "bold", color: "#162c53ff" }}>Grand Total:</span>
                            <span style={{ fontSize: "18px", fontWeight: "bold", color: "#162c53ff" }}>₹ {formatCurrency(workOrderData.summary.total)}</span>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer style={{ borderTop: "3px solid #162c53ff", paddingTop: "15px", display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ fontSize: "10px", color: "#444", maxWidth: '60%' }}>
                         <h4 style={{ fontSize: "12px", fontWeight: "bold", color: "#162c53ff", margin: "0 0 8px 0" }}>Bank Details:</h4>
                         {workOrderData.otherInfo.bankDetails.map((detail, i) => <p key={i} style={{ margin: '0 0 3px 0' }}>{detail}</p>)}
                         
                         <h4 style={{ fontSize: "12px", fontWeight: "bold", color: "#162c53ff", margin: "15px 0 8px 0" }}>Terms & Conditions:</h4>
                         <ul style={{ paddingLeft: "15px", margin: 0 }}>
                            {workOrderData.otherInfo.termsAndConditions.map((term, i) => <li key={i} style={{ marginBottom: '4px'}}>{term}</li>)}
                         </ul>
                    </div>
                     <div style={{ textAlign: "center", color: "#333", minWidth: '250px' }}>
                        <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>For {workOrderData.company.name}</p>
                        
                        {/* --- INTERACTIVE SIGNATURE BLOCK --- */}
                        <div data-html2canvas-ignore="true" style={{ marginBottom: '10px' }}>
                             <input
                                 type="text"
                                 className="form-control form-control-sm mb-2"
                                 placeholder="Type signature name..."
                                 value={signatureName}
                                 onChange={(e) => setSignatureName(e.target.value)}
                             />
                             <select
                                 className="form-select form-select-sm"
                                 value={fontFamily}
                                 onChange={(e) => setFontFamily(e.target.value)}
                             >
                                 <option value="Cursive">Cursive</option>
                                 <option value="Brush Script MT, Cursive">Brush Script</option>
                                 <option value="Segoe Script, Cursive">Segoe Script</option>
                                 <option value="Verdana">Verdana</option>
                                 <option value="Arial">Arial</option>
                                 <option value="Times New Roman">Times New Roman</option>
                             </select>
                        </div>

                        <div style={{ minHeight: '50px', borderBottom: '1px solid #ccc', marginBottom: '5px', paddingBottom: '5px' }}>
                             <p style={{ fontFamily, fontSize: "22px", margin: '10px 0 0 0' }}>
                                 {signatureName || "Authorized Signatory"}
                             </p>
                        </div>
                        {/* --- END INTERACTIVE SIGNATURE BLOCK --- */}

                        <p style={{ fontWeight: 'bold', margin: '0', fontSize: '11px' }}>{signatureName}</p>
                        <p style={{ fontSize: '10px', color: '#666' }}>{workOrderData.approval.title}</p>
                        <p style={{ marginTop: '10px', fontStyle: 'italic', fontSize: '10px', color: '#555' }}>
                            {workOrderData.approval.whatsappApproval}
                        </p>
                     </div>
                </footer>
            </div>
        </div>
    );
};

export default ServiceWorkOrderPDF;