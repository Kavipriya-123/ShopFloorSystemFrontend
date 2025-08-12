import React, { useState } from "react";
import * as XLSX from "xlsx";

export default function ExcelParser() {
  const [sheetsData, setSheetsData] = useState([]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target.result;
      const workbook = XLSX.read(bstr, { type: "binary" });

      // Skip first sheet
      const sheetNames = workbook.SheetNames.slice(1);

      const allSheets = sheetNames.map((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        return { name: sheetName, data };
      });

      setSheetsData(allSheets);
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold mb-4 text-gray-800">
        Excel Sheet Parser <span className="text-sm text-gray-500">(Skipping Sheet 1)</span>
      </h2>

      <input
        type="file"
        accept=".xlsx, .xls"
        onChange={handleFileUpload}
        className="mb-6 p-2 border rounded-md shadow-sm bg-white"
      />

      {sheetsData.map((sheet, idx) => (
        <div
          key={idx}
          className="mb-8 p-4 bg-white rounded-lg shadow-md border border-gray-200"
        >
          <h3 className="text-lg font-semibold mb-3 text-blue-700">{sheet.name}</h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <tbody>
                {sheet.data.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={rIdx % 2 === 0 ? "bg-gray-50" : "bg-white"}
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="border border-gray-300 px-3 py-2 text-sm text-gray-700"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
