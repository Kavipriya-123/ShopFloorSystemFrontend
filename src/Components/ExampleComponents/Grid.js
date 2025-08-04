// React Grid Logic
import { useState } from "react";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";

ModuleRegistry.registerModules([AllCommunityModule]);

// Custom Cell Renderer (Display logos based on cell value)

const Grid = () => {
  const [colDefs, setColDef] = useState([
    { field: "DepartmentId" },
    { field: "DepartmentName" },
    { field: "HOD" },
    { field: "CreatedAt" },
    { field: "Status" },
  ]);
  const [rowData, setRowData] = useState([
    {
      DepartmentId: "1",
      DepartmentName: "Sales and Marketing",
      HOD: "Manikandan",
      CreatedAt: "01-08-2026",
    },
  ]);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#f5f5f5",
      }}
    >
      <div
        style={{
          width: 800,
          height: 400,
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <AgGridReact columnDefs={colDefs} rowData={rowData}></AgGridReact>
      </div>
    </div>
  );
};

export default Grid;
