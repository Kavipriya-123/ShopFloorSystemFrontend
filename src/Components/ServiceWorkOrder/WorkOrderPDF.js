import React, { useRef, useState, useEffect } from 'react';

// --- Helper Components for SVG Icons ---
const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', height: '20px', width: '20px' }}>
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


// --- Main WorkOrder Component ---
const ServiceWorkOrderPDF = ({workOrderData}) => {
  const workOrderRef = useRef(null);
  const [librariesLoaded, setLibrariesLoaded] = useState(false);
  const [notification, setNotification] = useState(null);
  const [signatureName, setSignatureName] = useState(workOrderData.approval.name || "");
  const [fontFamily, setFontFamily] = useState("Arial");

  // --- Dynamically load external libraries & CSS ---
  useEffect(() => {
    // Function to load a script
    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error(`Script load error for ${src}`));
        document.head.appendChild(script);
      });
    };

    // Function to load a stylesheet
    const loadStylesheet = (href) => {
       return new Promise((resolve, reject) => {
        if (document.querySelector(`link[href="${href}"]`)) {
            resolve();
            return;
        }
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
        link.onload = () => resolve();
        link.onerror = () => reject(new Error(`Stylesheet load error for ${href}`));
        document.head.appendChild(link);
       });
    };

    // Load Bootstrap CSS, then jspdf and html2canvas JS
    loadStylesheet('https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css')
        .then(() => Promise.all([
            loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'),
            loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js')
        ]))
        .then(() => {
            setLibrariesLoaded(true);
        })
        .catch(error => {
            console.error("Failed to load external libraries:", error);
            setNotification({ type: 'danger', message: 'Error: Could not load required libraries.' });
            setTimeout(() => setNotification(null), 4000);
        });
  }, []); // Empty dependency array ensures this runs only once on mount

  // --- Mock Data (same as before) ---
 

  const handleDownloadPdf = () => {
    const input = workOrderRef.current;
    if (!input || !librariesLoaded) {
        console.error("PDF libraries not loaded or element not found.");
        return;
    }
    const html2canvas = window.html2canvas;
    const { jsPDF } = window.jspdf;
    html2canvas(input, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        const pdfHeight = pdfWidth / ratio;
        let heightLeft = pdfHeight;
        let position = 0;
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
        while (heightLeft > 0) {
            position = heightLeft - pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
            heightLeft -= pdf.internal.pageSize.getHeight();
        }
        pdf.save(`ServiceWorkOrder-${workOrderData.workOrder.woNo}.pdf`);
    }).catch(err => {
        console.error("Error generating PDF:", err);
        setNotification({ type: 'danger', message: 'An error occurred while generating the PDF.' });
        setTimeout(() => setNotification(null), 4000);
    });
  };

  const handleSave = () => {
    console.log('Saving Work Order Data:', workOrderData);
    setNotification({ type: 'success', message: 'Work order data saved to the console.' });
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <>
      <style>{`
        body { background-color: #f8f9fa; font-family: sans-serif; }
        .work-order-container { font-size: 0.8rem; }
        .work-order-container h1, .work-order-container h2, .work-order-container h3, .work-order-container h4 { color: #333; }
        .work-order-container h2 { font-size: 2.5rem; }
        .work-order-container .company-name { font-size: 1.2rem; }
        .work-order-container .table thead { background-color: #f2f2f2; }
        .notification-alert { position: fixed; top: 20px; right: 20px; z-index: 1050; }
        .btn { display: inline-flex; align-items: center; justify-content: center; }
      `}</style>
      <div className="container my-4">
        {notification && (
            <div className={`alert alert-${notification.type} notification-alert`} role="alert">
                {notification.message}
            </div>
        )}
        <div className="d-flex justify-content-end mb-3">
            <button onClick={handleDownloadPdf} disabled={!librariesLoaded} className="btn btn-success">
                {librariesLoaded ? <DownloadIcon /> : <LoadingSpinner />}
                {librariesLoaded ? 'Download as PDF' : 'Loading...'}
            </button>
        </div>
        <div ref={workOrderRef} className="bg-white p-4 p-md-5 shadow-sm rounded border work-order-container">
            <header className="row pb-3 border-bottom mb-4">
                <div className="col-md-7 d-flex align-items-center">
                    <img src={workOrderData.company.logoUrl} alt="Company Logo" style={{ height: '158px' }} className="me-3" />
                    <div>
                        <h1 className="fw-bold company-name mb-1">{workOrderData.company.name}</h1>
                        <p className="text-muted mb-0" style={{fontSize: '0.75rem'}}>{workOrderData.company.address.join(', ')}</p>
                        <p className="text-muted mb-0" style={{fontSize: '0.75rem'}}><strong>GSTIN:</strong> {workOrderData.company.gstin}</p>
                    </div>
                </div>
                <div className="col-md-5 text-md-end">
                    <h2 className="fw-bold">{workOrderData.workOrder.title}</h2>
                </div>
            </header>
            <section className="row mb-4">
                <div className="col-md-6">
                    <p className="mb-1"><strong>Work Order#:</strong> {workOrderData.workOrder.woNo}</p>
                    <p className="mb-1"><strong>Date:</strong> {workOrderData.workOrder.date}</p>
                    <p className="mb-1"><strong>Reference#:</strong> {workOrderData.workOrder.reference}</p>
                    <p className="mb-1"><strong>Terms:</strong> 100% Advance</p>
                    <p className="mb-1"><strong>HSN/SAC:</strong> {workOrderData.workOrder.hsnSac}</p>
                </div>
                <div className="col-md-6">
                    <p className="mb-1"><strong>Place of Supply:</strong> {workOrderData.workOrder.placeOfSupply}</p>
                    <p className="mb-1"><strong>Contact Person:</strong> {workOrderData.workOrder.contactPerson}</p>
                    <p className="mb-1"><strong>Cost Center Code:</strong> {workOrderData.workOrder.costCenterCode}</p>
                    <p className="mb-1"><strong>Currency:</strong> {workOrderData.workOrder.currency}</p>
                </div>
            </section>
            <section className="row border-top border-bottom py-3 my-3">
                <div className="col-md-6">
                    <h4 className="fw-bold fs-6 mb-2">Supplier:</h4>
                    <p className="fw-bold mb-1">{workOrderData.vendor.name}</p>
                    <p className="mb-1">{workOrderData.vendor.address.join(', ')}</p>
                    <p className="mb-1"><strong>GSTIN:</strong> {workOrderData.vendor.gstin}</p>
                    <p className="mb-1"><strong>Contact:</strong> {workOrderData.vendor.contact}</p>
                    <p className="mb-0"><strong>Email:</strong> {workOrderData.vendor.email}</p>
                </div>
                <div className="col-md-6 mt-3 mt-md-0">
                    <h4 className="fw-bold fs-6 mb-2">Deliver To:</h4>
                    <p className="fw-bold mb-1">{workOrderData.deliverTo.name}</p>
                    <p className="mb-1">{workOrderData.deliverTo.address.join(', ')}</p>
                    <p className="mb-0"><strong>GSTIN:</strong> {workOrderData.deliverTo.gstin}</p>
                </div>
            </section>
            <section className="my-4">
                <table className="table table-bordered">
                    <thead className="table-light">
                        <tr>
                            <th scope="col">#</th>
                            <th scope="col" className="w-50">Item & Description</th>
                            <th scope="col">HSN/SAC</th>
                            <th scope="col" className="text-end">Qty</th>
                            <th scope="col" className="text-end">Rate</th>
                            <th scope="col" className="text-end">Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {workOrderData.items.map((item) => (
                            <tr key={item.sno}>
                                <td>{item.sno}</td>
                                <td>{item.description}</td>
                                <td>{item.hsnSac}</td>
                                <td className="text-end">{item.qty.toFixed(2)}</td>
                                <td className="text-end">{item.rate.toFixed(2)}</td>
                                <td className="text-end">{item.amount.toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>
            <section className="row">
                <div className="col-md-7">
                    <h4 className="fw-bold fs-6">Notes:</h4>
                    {workOrderData.notes.map((note, index) => <p key={index} className="mb-1">{note}</p>)}
                    <h4 className="fw-bold fs-6 mt-3">Payment Terms:</h4>
                    <p>{workOrderData.paymentTerms}</p>
                    <h4 className="fw-bold fs-6 mt-3">Delivery Terms:</h4>
                    <p>{workOrderData.deliveryTerms}</p>
                </div>
                <div className="col-md-5">
                    <div className="d-flex justify-content-between"><span className="fw-semibold">Sub Total:</span><span>{workOrderData.summary.subTotal.toFixed(2)}</span></div>
                    <div className="d-flex justify-content-between"><span className="fw-semibold">CGST (9%):</span><span>{workOrderData.summary.cgst.toFixed(2)}</span></div>
                    <div className="d-flex justify-content-between"><span className="fw-semibold">SGST (9%):</span><span>{workOrderData.summary.sgst.toFixed(2)}</span></div>
                    <div className="d-flex justify-content-between"><span className="fw-semibold">IGST:</span><span>{workOrderData.summary.igst.toFixed(2)}</span></div>
                    <hr/>
                    <div className="d-flex justify-content-between fw-bold fs-5"><span>Total:</span><span>₹ {workOrderData.summary.total.toFixed(2)}</span></div>
                </div>
            </section>
            <footer className="row mt-4 pt-4 border-top">
            <div className="col-md-6">
                <h4 className="fw-bold fs-6 mb-2">Bank Details:</h4>
                {workOrderData.otherInfo.bankDetails.map((detail, i) => <p key={i} className="mb-1">{detail}</p>)}
                <h4 className="fw-bold fs-6 mt-3 mb-2">Terms & Conditions:</h4>
                <ul className="list-unstyled ps-3">
                {workOrderData.otherInfo.termsAndConditions.map((term, i) => <li key={i}>- {term}</li>)}
                </ul>
            </div>

            <div className="col-md-6 d-flex flex-column justify-content-between align-items-end">
                <p className="fw-bold">For {workOrderData.company.name}</p>
                <div className="text-center">

                {/* Input + Font Selector */}
                <div className="no-print" data-html2canvas-ignore="true">
                <input
                    type="text"
                    className="form-control mb-2"
                    placeholder="Type your signature name"
                    value={signatureName}
                    onChange={(e) => setSignatureName(e.target.value)}
                />
                <select
                    className="form-select mb-3"
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                >
                    <option value="Arial">Arial</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Cursive">Cursive</option>
                    <option value="Fantasy">Fantasy</option>
                </select>
                </div>
                {/* Preview */}
                <p
                    className="fw-bold mt-2 mb-0"
                    style={{ fontFamily, fontSize: "1.2rem", minHeight: "2rem" }}
                >
                    {signatureName || "Your Signature"}
                </p>
                <p className="text-muted small">{workOrderData.approval.title}</p>
                <p className="mt-3 text-muted fst-italic">{workOrderData.approval.whatsappApproval}</p>
                </div>
            </div>
            </footer>
        </div>
      </div>
    </>
  );
};

export default ServiceWorkOrderPDF;
