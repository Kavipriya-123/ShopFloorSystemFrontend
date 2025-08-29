// import React from "react";
// import logo from "../../Assets/logo.png";

// const MBOMTemplate = ({
//   selectedMBOM,
//   parts = [],
//   formatDate,
//   calculateTotalParts,
//   calculateTotalWeight,
//   preparedBy,
//   approvedBy,
//   comments
// }) => {
//   // Default format function if not provided
//   const defaultFormatDate = (dateString) => {
//     if (!dateString) return "";
//     const date = new Date(dateString);
//     return date.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "2-digit",
//       year: "numeric",
//     });
//   };

//   const formatFn = formatDate || defaultFormatDate;

//   // Default calculation functions if not provided
//   const defaultCalculateTotalParts = (parts) => {
//     return parts.reduce((total, part) => total + (part.quantity || 0), 0);
//   };

//   const defaultCalculateTotalWeight = (parts) => {
//     return parts.reduce((total, part) => total + ((part.quantity || 0) * (part.weight || 0)), 0);
//   };

//   const totalParts = calculateTotalParts ? calculateTotalParts(parts) : defaultCalculateTotalParts(parts);
//   const totalWeight = calculateTotalWeight ? calculateTotalWeight(parts) : defaultCalculateTotalWeight(parts);

//   return (
//     <div
//       className="mbom-template-content"
//       style={{
//         fontFamily: "Arial, sans-serif",
//         padding: "20px",
//         backgroundColor: "#ffffff",
//         color: "#000000",
//         fontSize: "12px",
//         lineHeight: "1.4",
//         maxWidth: "210mm",
//         margin: "0 auto",
//         minHeight: "297mm",
//         boxSizing: "border-box"
//       }}
//     >
//       {/* Header Section */}
//       <div
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "flex-start",
//           borderBottom: "2px solid #162c53",
//           paddingBottom: "15px",
//           marginBottom: "20px",
//         }}
//       >
//         <div style={{ display: "flex", alignItems: "center" }}>
//           <img
//             src={logo}
//             alt="Company Logo"
//             style={{ height: "80px", marginRight: "15px" }}
//           />
//           <div>
//             <div
//               style={{
//                 fontSize: "16px",
//                 fontWeight: "bold",
//                 color: "#162c53",
//                 marginBottom: "5px",
//               }}
//             >
//               Velankani Information Systems
//             </div>
//             <div style={{ fontSize: "12px", fontWeight: "600" }}>
//               Private Limited - Projects
//             </div>
//             <div style={{ fontSize: "10px", marginTop: "5px" }}>
//               #43, Electronics City, Phase 1, Hosur Main Road,
//               <br />
//               Bengaluru, Karnataka 560100, India
//               <br />
//               GSTIN: 29AABCV0552G1ZF
//             </div>
//           </div>
//         </div>
//         <div style={{ textAlign: "right" }}>
//           <h1
//             style={{
//               fontSize: "15px",
//               fontWeight: "bold",
//               color: "#162c53",
//               margin: "0",
//               marginBottom: "10px",
//             }}
//           >
//             MANUFACTURING BILL OF MATERIALS
//           </h1>
//           <div style={{ fontSize: "10px", color: "#666" }}>
//             Generated on: {new Date().toLocaleDateString("en-IN")}
//           </div>
//         </div>
//       </div>

//       {/* Product & Document Details Section */}
//       <div
//         style={{
//           display: "grid",
//           gridTemplateColumns: "1fr 1fr",
//           gap: "20px",
//           marginBottom: "20px",
//         }}
//       >
//         {/* Product Information */}
//         <div
//           style={{
//             border: "1px solid #e0e0e0",
//             borderRadius: "4px",
//             padding: "12px",
//             backgroundColor: "#f8f9fa",
//           }}
//         >
//           <h3
//             style={{
//               fontSize: "12px",
//               fontWeight: "bold",
//               color: "#162c53",
//               margin: "0 0 8px 0",
//               borderBottom: "1px solid #ddd",
//               paddingBottom: "4px",
//             }}
//           >
//             Product Details
//           </h3>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>MBOM ID:</strong> {selectedMBOM?.MbomId || selectedMBOM?.mbomId || "N/A"}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Product Name:</strong> {selectedMBOM?.ProductName || selectedMBOM?.productName || "N/A"}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Product Code:</strong> {selectedMBOM?.ProductCode || selectedMBOM?.productCode || "N/A"}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Sub-Assembly:</strong> {selectedMBOM?.SubAssembly || selectedMBOM?.subAssembly || "N/A"}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Version:</strong> {selectedMBOM?.Version || selectedMBOM?.version || "1.0"}
//           </div>
//           <div style={{ fontSize: "10px" }}>
//             <strong>Status:</strong> {selectedMBOM?.Status || selectedMBOM?.status || "Active"}
//           </div>
//         </div>

//         {/* Document Information */}
//         <div
//           style={{
//             border: "1px solid #e0e0e0",
//             borderRadius: "4px",
//             padding: "12px",
//             backgroundColor: "#f8f9fa",
//           }}
//         >
//           <h3
//             style={{
//               fontSize: "12px",
//               fontWeight: "bold",
//               color: "#162c53",
//               margin: "0 0 8px 0",
//               borderBottom: "1px solid #ddd",
//               paddingBottom: "4px",
//             }}
//           >
//             Document Information
//           </h3>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Created Date:</strong> {formatFn(selectedMBOM?.CreatedDate || selectedMBOM?.createdDate)}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Last Modified:</strong> {formatFn(selectedMBOM?.LastModified || selectedMBOM?.lastModified)}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Prepared By:</strong> {preparedBy || selectedMBOM?.PreparedBy || selectedMBOM?.preparedBy || "N/A"}
//           </div>
//           <div style={{ marginBottom: "6px", fontSize: "10px" }}>
//             <strong>Approved By:</strong> {approvedBy || selectedMBOM?.ApprovedBy || selectedMBOM?.approvedBy || "N/A"}
//           </div>
//           <div style={{ fontSize: "10px" }}>
//             <strong>Total Parts:</strong> {totalParts}
//           </div>
//         </div>
//       </div>

//       {/* Parts List Section */}
//       <div style={{ marginBottom: "20px" }}>
//         <h3
//           style={{
//             fontSize: "12px",
//             fontWeight: "bold",
//             color: "#162c53",
//             margin: "0 0 10px 0",
//             borderBottom: "2px solid #162c53",
//             paddingBottom: "4px",
//           }}
//         >
//           Parts List
//         </h3>
        
//         {parts.length > 0 ? (
//           <div style={{ border: "1px solid #e0e0e0", borderRadius: "4px", overflow: "hidden" }}>
//             {/* Table Header */}
//             <div
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "40px 1fr 100px 80px 80px 100px 120px",
//                 backgroundColor: "#162c53",
//                 color: "white",
//                 fontWeight: "bold",
//                 fontSize: "10px",
//                 padding: "8px 0",
//               }}
//             >
//               <div style={{ padding: "0 8px" }}>S.No</div>
//               <div style={{ padding: "0 8px" }}>Part Name</div>
//               <div style={{ padding: "0 8px" }}>Part Code</div>
//               <div style={{ padding: "0 8px", textAlign: "center" }}>Quantity</div>
//               <div style={{ padding: "0 8px", textAlign: "center" }}>Unit</div>
//               <div style={{ padding: "0 8px", textAlign: "center" }}>Weight (kg)</div>
//               <div style={{ padding: "0 8px" }}>Description</div>
//             </div>
            
//             {/* Table Rows */}
//             {parts.map((part, index) => (
//               <div
//                 key={index}
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "40px 1fr 100px 80px 80px 100px 120px",
//                   backgroundColor: index % 2 === 0 ? "#f8f9fa" : "#ffffff",
//                   fontSize: "10px",
//                   padding: "6px 0",
//                   borderTop: "1px solid #e0e0e0",
//                 }}
//               >
//                 <div style={{ padding: "0 8px", textAlign: "center" }}>{index + 1}</div>
//                 <div style={{ padding: "0 8px" }}>{part.partName || part.PartName || "N/A"}</div>
//                 <div style={{ padding: "0 8px" }}>{part.partCode || part.PartCode || "N/A"}</div>
//                 <div style={{ padding: "0 8px", textAlign: "center" }}>{part.quantity || part.Quantity || 0}</div>
//                 <div style={{ padding: "0 8px", textAlign: "center" }}>{part.unit || part.Unit || "pcs"}</div>
//                 <div style={{ padding: "0 8px", textAlign: "center" }}>{part.weight || part.Weight || 0}</div>
//                 <div style={{ padding: "0 8px" }}>{part.description || part.Description || "N/A"}</div>
//               </div>
//             ))}
            
//             {/* Summary Row */}
//             <div
//               style={{
//                 display: "grid",
//                 gridTemplateColumns: "40px 1fr 100px 80px 80px 100px 120px",
//                 backgroundColor: "#162c53",
//                 color: "white",
//                 fontWeight: "bold",
//                 fontSize: "10px",
//                 padding: "8px 0",
//                 borderTop: "2px solid #162c53",
//               }}
//             >
//               <div style={{ padding: "0 8px" }}></div>
//               <div style={{ padding: "0 8px" }}>TOTAL</div>
//               <div style={{ padding: "0 8px" }}></div>
//               <div style={{ padding: "0 8px", textAlign: "center" }}>{totalParts}</div>
//               <div style={{ padding: "0 8px" }}></div>
//               <div style={{ padding: "0 8px", textAlign: "center" }}>{totalWeight.toFixed(2)}</div>
//               <div style={{ padding: "0 8px" }}></div>
//             </div>
//           </div>
//         ) : (
//           <div
//             style={{
//               border: "1px solid #e0e0e0",
//               borderRadius: "4px",
//               padding: "20px",
//               textAlign: "center",
//               color: "#666",
//               fontSize: "11px",
//             }}
//           >
//             No parts available for this MBOM
//           </div>
//         )}
//       </div>

//       {/* Comments Section */}
//       {comments && (
//         <div style={{ marginBottom: "20px" }}>
//           <h3
//             style={{
//               fontSize: "12px",
//               fontWeight: "bold",
//               color: "#162c53",
//               margin: "0 0 8px 0",
//               borderBottom: "1px solid #ddd",
//               paddingBottom: "4px",
//             }}
//           >
//             Comments
//           </h3>
//           <div
//             style={{
//               border: "1px solid #e0e0e0",
//               borderRadius: "4px",
//               padding: "12px",
//               backgroundColor: "#f8f9fa",
//               fontSize: "10px",
//               minHeight: "40px",
//             }}
//           >
//             {comments}
//           </div>
//         </div>
//       )}

//       {/* Footer Section */}
//       <div
//         style={{
//           marginTop: "auto",
//           paddingTop: "20px",
//           borderTop: "1px solid #e0e0e0",
//           display: "grid",
//           gridTemplateColumns: "1fr 1fr 1fr",
//           gap: "20px",
//           fontSize: "10px",
//         }}
//       >
//         <div>
//           <div style={{ fontWeight: "bold", marginBottom: "30px" }}>Prepared By:</div>
//           <div style={{ borderBottom: "1px solid #000", width: "120px", marginBottom: "5px" }}></div>
//           <div>{preparedBy || "Name & Signature"}</div>
//           <div>Date: {formatFn(new Date().toISOString())}</div>
//         </div>
        
//         <div>
//           <div style={{ fontWeight: "bold", marginBottom: "30px" }}>Reviewed By:</div>
//           <div style={{ borderBottom: "1px solid #000", width: "120px", marginBottom: "5px" }}></div>
//           <div>Name & Signature</div>
//           <div>Date: ___________</div>
//         </div>
        
//         <div>
//           <div style={{ fontWeight: "bold", marginBottom: "30px" }}>Approved By:</div>
//           <div style={{ borderBottom: "1px solid #000", width: "120px", marginBottom: "5px" }}></div>
//           <div>{approvedBy || "Name & Signature"}</div>
//           <div>Date: ___________</div>
//         </div>
//       </div>

//       {/* Document Footer */}
//       <div
//         style={{
//           marginTop: "20px",
//           textAlign: "center",
//           fontSize: "8px",
//           color: "#666",
//           borderTop: "1px solid #e0e0e0",
//           paddingTop: "10px",
//         }}
//       >
//         This document is computer generated and does not require a signature.
//         <br />
//         Page 1 of 1 | Document Version: {selectedMBOM?.Version || selectedMBOM?.version || "1.0"}
//       </div>
//     </div>
//   );
// };

// export default MBOMTemplate;





import React from "react";
import logo from "../../Assets/logo.png";

const MBOMTemplate = ({
  selectedMBOM,
  parts = [],
  formatDate,
  calculateTotalParts,
  calculateTotalWeight,
  preparedBy,
  approvedBy,
  comments
}) => {
  // Default format function if not provided
  const defaultFormatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatFn = formatDate || defaultFormatDate;

  // Default calculation functions if not provided
  const defaultCalculateTotalParts = (parts) => {
    if (!Array.isArray(parts)) return 0;
    return parts.reduce((total, part) => {
      const quantity = parseFloat(part?.quantity || part?.Quantity || 0);
      return total + (isNaN(quantity) ? 0 : quantity);
    }, 0);
  };

  const defaultCalculateTotalWeight = (parts) => {
    if (!Array.isArray(parts)) return 0;
    return parts.reduce((total, part) => {
      const quantity = parseFloat(part?.quantity || part?.Quantity || 0);
      const weight = parseFloat(part?.weight || part?.Weight || 0);
      const partWeight = (isNaN(quantity) ? 0 : quantity) * (isNaN(weight) ? 0 : weight);
      return total + (isNaN(partWeight) ? 0 : partWeight);
    }, 0);
  };

  const totalParts = calculateTotalParts ? calculateTotalParts(parts) : defaultCalculateTotalParts(parts);
  const rawTotalWeight = calculateTotalWeight ? calculateTotalWeight(parts) : defaultCalculateTotalWeight(parts);
  
  // Ensure totalWeight is a valid number, handle both string and number inputs
  const totalWeight = typeof rawTotalWeight === 'string' ? parseFloat(rawTotalWeight) : rawTotalWeight;
  const safeTotal = isNaN(totalWeight) ? 0 : totalWeight;

  return (
    <div
      className="mbom-template-content"
      style={{
        fontFamily: "Arial, sans-serif",
        padding: "20px",
        backgroundColor: "#ffffff",
        color: "#000000",
        fontSize: "12px",
        lineHeight: "1.4",
        maxWidth: "210mm",
        margin: "0 auto",
        minHeight: "297mm",
        boxSizing: "border-box"
      }}
    >
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          borderBottom: "2px solid #162c53",
          paddingBottom: "15px",
          marginBottom: "20px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <img
            src={logo}
            alt="Company Logo"
            style={{ height: "80px", marginRight: "15px" }}
          />
          <div>
            <div
              style={{
                fontSize: "16px",
                fontWeight: "bold",
                color: "#162c53",
                marginBottom: "5px",
              }}
            >
              Velankani Information Systems
            </div>
            <div style={{ fontSize: "12px", fontWeight: "600" }}>
              Private Limited - Projects
            </div>
            <div style={{ fontSize: "10px", marginTop: "5px" }}>
              #43, Electronics City, Phase 1, Hosur Main Road,
              <br />
              Bengaluru, Karnataka 560100, India
              <br />
              GSTIN: 29AABCV0552G1ZF
            </div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <h1
            style={{
              fontSize: "15px",
              fontWeight: "bold",
              color: "#162c53",
              margin: "0",
              marginBottom: "10px",
            }}
          >
            MANUFACTURING BILL OF MATERIALS
          </h1>
          <div style={{ fontSize: "10px", color: "#666" }}>
            Generated on: {new Date().toLocaleDateString("en-IN")}
          </div>
        </div>
      </div>

      {/* Product & Document Details Section */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "20px",
          marginBottom: "20px",
        }}
      >
        {/* Product Information */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "4px",
            padding: "12px",
            backgroundColor: "#f8f9fa",
          }}
        >
          <h3
            style={{
              fontSize: "12px",
              fontWeight: "bold",
              color: "#162c53",
              margin: "0 0 8px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "4px",
            }}
          >
            Product Details
          </h3>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>MBOM ID:</strong> {selectedMBOM?.MbomId || selectedMBOM?.mbomId || "N/A"}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Product Name:</strong> {selectedMBOM?.ProductName || selectedMBOM?.productName || "N/A"}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Product Code:</strong> {selectedMBOM?.ProductCode || selectedMBOM?.productCode || "N/A"}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Sub-Assembly:</strong> {selectedMBOM?.SubAssembly || selectedMBOM?.subAssembly || "N/A"}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Version:</strong> {selectedMBOM?.Version || selectedMBOM?.version || "1.0"}
          </div>
          <div style={{ fontSize: "10px" }}>
            <strong>Status:</strong> {selectedMBOM?.Status || selectedMBOM?.status || "Active"}
          </div>
        </div>

        {/* Document Information */}
        <div
          style={{
            border: "1px solid #e0e0e0",
            borderRadius: "4px",
            padding: "12px",
            backgroundColor: "#f8f9fa",
          }}
        >
          <h3
            style={{
              fontSize: "12px",
              fontWeight: "bold",
              color: "#162c53",
              margin: "0 0 8px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "4px",
            }}
          >
            Document Information
          </h3>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Created Date:</strong> {formatFn(selectedMBOM?.CreatedDate || selectedMBOM?.createdDate)}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Last Modified:</strong> {formatFn(selectedMBOM?.LastModified || selectedMBOM?.lastModified)}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Prepared By:</strong> {preparedBy || selectedMBOM?.PreparedBy || selectedMBOM?.preparedBy || "N/A"}
          </div>
          <div style={{ marginBottom: "6px", fontSize: "10px" }}>
            <strong>Approved By:</strong> {approvedBy || selectedMBOM?.ApprovedBy || selectedMBOM?.approvedBy || "N/A"}
          </div>
          <div style={{ fontSize: "10px" }}>
            <strong>Total Parts:</strong> {totalParts}
          </div>
        </div>
      </div>

      {/* Parts List Section */}
      <div style={{ marginBottom: "20px" }}>
        <h3
          style={{
            fontSize: "12px",
            fontWeight: "bold",
            color: "#162c53",
            margin: "0 0 10px 0",
            borderBottom: "2px solid #162c53",
            paddingBottom: "4px",
          }}
        >
          Parts List
        </h3>
        
        {parts.length > 0 ? (
          <div style={{ border: "1px solid #e0e0e0", borderRadius: "4px", overflow: "hidden" }}>
            {/* Table Header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "40px 1fr 100px 80px 80px 100px 120px",
                backgroundColor: "#162c53",
                color: "white",
                fontWeight: "bold",
                fontSize: "10px",
                padding: "8px 0",
              }}
            >
              <div style={{ padding: "0 8px" }}>S.No</div>
              <div style={{ padding: "0 8px" }}>Part Name</div>
              <div style={{ padding: "0 8px" }}>Part Code</div>
              <div style={{ padding: "0 8px", textAlign: "center" }}>Quantity</div>
              <div style={{ padding: "0 8px", textAlign: "center" }}>Unit</div>
              <div style={{ padding: "0 8px", textAlign: "center" }}>Weight (kg)</div>
              <div style={{ padding: "0 8px" }}>Description</div>
            </div>
            
            {/* Table Rows */}
            {parts.map((part, index) => (
              <div
                key={index}
                style={{
                  display: "grid",
                  gridTemplateColumns: "40px 1fr 100px 80px 80px 100px 120px",
                  backgroundColor: index % 2 === 0 ? "#f8f9fa" : "#ffffff",
                  fontSize: "10px",
                  padding: "6px 0",
                  borderTop: "1px solid #e0e0e0",
                }}
              >
                <div style={{ padding: "0 8px", textAlign: "center" }}>{index + 1}</div>
                <div style={{ padding: "0 8px" }}>{part.Description || part.description || part.partName || part.PartName || "N/A"}</div>
                <div style={{ padding: "0 8px" }}>{part.PartNo || part.partNo || part.partCode || part.PartCode || "N/A"}</div>
                <div style={{ padding: "0 8px", textAlign: "center" }}>{parseFloat(part.quantity || part.Quantity || 0)}</div>
                <div style={{ padding: "0 8px", textAlign: "center" }}>{part.unit || part.Unit || part.Uom || "pcs"}</div>
                <div style={{ padding: "0 8px", textAlign: "center" }}>{parseFloat(part.weight || part.Weight || part.WeightInKg || 0).toFixed(2)}</div>
                <div style={{ padding: "0 8px" }}>{part.description || part.Description || "N/A"}</div>
              </div>
            ))}
            
            {/* Summary Row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "40px 1fr 100px 80px 80px 100px 120px",
                backgroundColor: "#162c53",
                color: "white",
                fontWeight: "bold",
                fontSize: "10px",
                padding: "8px 0",
                borderTop: "2px solid #162c53",
              }}
            >
              <div style={{ padding: "0 8px" }}></div>
              <div style={{ padding: "0 8px" }}>TOTAL</div>
              <div style={{ padding: "0 8px" }}></div>
              <div style={{ padding: "0 8px", textAlign: "center" }}>{totalParts}</div>
              <div style={{ padding: "0 8px" }}></div>
              <div style={{ padding: "0 8px", textAlign: "center" }}>{safeTotal.toFixed(2)}</div>
              <div style={{ padding: "0 8px" }}></div>
            </div>
          </div>
        ) : (
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "4px",
              padding: "20px",
              textAlign: "center",
              color: "#666",
              fontSize: "11px",
            }}
          >
            No parts available for this MBOM
          </div>
        )}
      </div>

      {/* Comments Section */}
      {comments && (
        <div style={{ marginBottom: "20px" }}>
          <h3
            style={{
              fontSize: "12px",
              fontWeight: "bold",
              color: "#162c53",
              margin: "0 0 8px 0",
              borderBottom: "1px solid #ddd",
              paddingBottom: "4px",
            }}
          >
            Comments
          </h3>
          <div
            style={{
              border: "1px solid #e0e0e0",
              borderRadius: "4px",
              padding: "12px",
              backgroundColor: "#f8f9fa",
              fontSize: "10px",
              minHeight: "40px",
            }}
          >
            {comments}
          </div>
        </div>
      )}

      {/* Footer Section */}
      <div
        style={{
          marginTop: "auto",
          paddingTop: "20px",
          borderTop: "1px solid #e0e0e0",
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: "20px",
          fontSize: "10px",
        }}
      >
        <div>
          <div style={{ fontWeight: "bold", marginBottom: "30px" }}>Prepared By:</div>
          <div style={{ borderBottom: "1px solid #000", width: "120px", marginBottom: "5px" }}></div>
          <div>{preparedBy || "Name & Signature"}</div>
          <div>Date: {formatFn(new Date().toISOString())}</div>
        </div>
        
        <div>
          <div style={{ fontWeight: "bold", marginBottom: "30px" }}>Reviewed By:</div>
          <div style={{ borderBottom: "1px solid #000", width: "120px", marginBottom: "5px" }}></div>
          <div>Name & Signature</div>
          <div>Date: ___________</div>
        </div>
        
        <div>
          <div style={{ fontWeight: "bold", marginBottom: "30px" }}>Approved By:</div>
          <div style={{ borderBottom: "1px solid #000", width: "120px", marginBottom: "5px" }}></div>
          <div>{approvedBy || "Name & Signature"}</div>
          <div>Date: ___________</div>
        </div>
      </div>

      {/* Document Footer */}
      <div
        style={{
          marginTop: "20px",
          textAlign: "center",
          fontSize: "8px",
          color: "#666",
          borderTop: "1px solid #e0e0e0",
          paddingTop: "10px",
        }}
      >
        This document is computer generated and does not require a signature.
        <br />
        Page 1 of 1 | Document Version: {selectedMBOM?.Version || selectedMBOM?.version || "1.0"}
      </div>
    </div>
  );
};

export default MBOMTemplate;