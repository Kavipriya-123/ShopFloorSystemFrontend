import { useState } from "react";
import { AllCommunityModule, ModuleRegistry } from "ag-grid-community";
import { AgGridReact } from "ag-grid-react";

ModuleRegistry.registerModules([AllCommunityModule]);

const DepartmentGrid = () => {
  const [colDef, setColumnDef] = useState([
    { field: "DepartmentId" },
    { field: "Name" },
    { field: "Head Of Department" },
  ]);

  const [rowdata, setRowData] = useState([
    { DepartmentId: "1" },
    { Name: "Sales and Production" },
    { HeadOfDepartment: "XYZZZ" },
  ]);

  return (
    <div style={{ height: 500 }}>
      <AgGridReact
        columnDefs={colDef}
        rowData={rowdata}
        rowStyle={{ height: "100wh" }}
      />
    </div>
  );
};

export default DepartmentGrid;
