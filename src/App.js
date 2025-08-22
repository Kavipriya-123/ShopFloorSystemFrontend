// import "./App.css";
// import "bootstrap/dist/css/bootstrap.min.css";
// import "@fortawesome/fontawesome-free/css/all.min.css";
// import { Routes, Route, Navigate } from "react-router-dom";
// import ProtectedRoute from "./Routes/ProtectedRoute";
// import PublicRoute from "./Routes/PublicRoute";
// import Login from "./Pages/Login/Login";
// import Dashboard from "./Pages/Dashboard/Dashboard";
// import { Layout } from "./Components/Layout";
// import { useAuth } from "./Auth/AuthforJWT";
// import CustomerManagement from "./Components/Customer";

// import WorkOrderGrid from "./Components/Workorder/WorkOrderGrid";

// import EmployeeManagement from "./Components/Employee";

// import SupplierManagement from "./Components/Supplier";
// import PurchaseRequestManagement from "./Components/PurchaseRequest";
// import PurchaseOrderManagement from "./Components/PurchaseOrder";

// // Import Layout CSS
// import "./Styles/Layout.css";
// import RegisterOverview from "./Pages/RegisterEnquiry/EnquiryOverview";
// import DepartmentPage from "./Pages/Department/Department";

// import "./index.css";

// import BOMOverView from "./Pages/BillOfMaterials/BOMOverview";
// import NewAssemblyBOM from "./Pages/BillOfMaterials/NewAssemblyBOM";

// import MBOMOverview from "./Pages/BillOfMaterials/MBOMOverview";
// import NewMBOM from "./Pages/BillOfMaterials/NewMBom";
// import ProductOverview from "./Pages/Product/ProductOverview";
// import QuotationOverview from "./Pages/Quotations/QuotationsOverview";
// import NewQuotation from "./Pages/Quotations/NewQuotation";
// import ExcelParser from "./Pages/Excel/ExcelParser";
// import PDFTemplate from "./Components/Quotations/PdfTemplate";

// import { ThemeProvider } from './Contexts/ThemeContext';
// import './Styles/Theme.css';

// function App() {
//   const { isAuthenticated } = useAuth();

//   return (

//     <Routes>
//       {/* Default route → redirect based on authentication */}
//       <Route
//         path="/"
//         element={
//           isAuthenticated ? (
//             <Navigate to="/dashboard" replace />
//           ) : (
//             <Navigate to="/login" replace />
//           )
//         }
//       />

//       {/* Public login route */}
//       <Route
//         path="/login"
//         element={
//           <PublicRoute>
//             <Login />
//           </PublicRoute>
//         }
//       />

//       {/* Protected dashboard route with Layout */}
//       <Route
//         path="/dashboard"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <Dashboard />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       {/* Protected production routes with Layout */}

//       {/* Nested production routes */}

//       <Route
//         path="/customer"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <CustomerManagement />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/supplier"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <SupplierManagement />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/excel"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <ExcelParser />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/purchase-request"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <PurchaseRequestManagement />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/purchase-order"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <PurchaseOrderManagement />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/enquiryOverview"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <RegisterOverview></RegisterOverview>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/work-order"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <WorkOrderGrid />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/employee"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <EmployeeManagement />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/department"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <DepartmentPage></DepartmentPage>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/BOM/overviewx"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <BOMOverView></BOMOverView>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/MBOM/overview"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <ExcelParser />
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/BOM/create"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <NewAssemblyBOM></NewAssemblyBOM>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/MBOM/create"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <NewMBOM></NewMBOM>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/product"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <ProductOverview></ProductOverview>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       <Route
//         path="/quotation/overview"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <QuotationOverview></QuotationOverview>
//             </Layout>
//           </ProtectedRoute>
//         }
//       />
//       <Route
//         path="/quotation/create"
//         element={
//           <ProtectedRoute>
//             <Layout>
//               <NewQuotation></NewQuotation>
//               {/* <PDFTemplate></PDFTemplate> */}
//             </Layout>
//           </ProtectedRoute>
//         }
//       />

//       {/* Protected inventory routes with Layout */}

//       {/* Protected reports routes with Layout */}

//       {/* Fallback route → redirect based on authentication */}
//       <Route
//         path="*"
//         element={
//           isAuthenticated ? (
//             <Navigate to="/dashboard" replace />
//           ) : (
//             <Navigate to="/login" replace />
//           )
//         }
//       />
//     </Routes>
//   );
// }

// export default App;

import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./Routes/ProtectedRoute";
import PublicRoute from "./Routes/PublicRoute";
import Login from "./Pages/Login/Login";
import Dashboard from "./Pages/Dashboard/Dashboard";
import { Layout } from "./Components/Layout";
import { useAuth } from "./Auth/AuthforJWT";
import CustomerManagement from "./Components/Customer";

import EmployeeManagement from "./Components/Employee";

import SupplierManagement from "./Components/Supplier";
import PurchaseRequestManagement from "./Components/PurchaseRequest";
import PurchaseOrderManagement from "./Components/PurchaseOrder";

// Import Layout CSS
import "./Styles/Layout.css";
import RegisterOverview from "./Pages/RegisterEnquiry/EnquiryOverview";
import DepartmentPage from "./Pages/Department/Department";

import "./index.css";

import BOMOverView from "./Pages/BillOfMaterials/BOMOverview";
import NewAssemblyBOM from "./Pages/BillOfMaterials/NewAssemblyBOM";

import MBOMOverview from "./Pages/BillOfMaterials/MBOMOverview";
import NewMBOM from "./Pages/BillOfMaterials/NewMBom";
import ProductOverview from "./Pages/Product/ProductOverview";
import QuotationOverview from "./Pages/Quotations/QuotationsOverview";
import NewQuotation from "./Pages/Quotations/NewQuotation";
import ExcelParser from "./Pages/Excel/ExcelParser";
import PDFTemplate from "./Components/Quotations/PdfTemplate";
import EditQuotation from "./Pages/Quotations/EditQuotation";
import PurchaseOrderOverview from "./Pages/PurchaseOrderFromCustomer/Overview";
import NewPurchaseOrder from "./Pages/PurchaseOrderFromCustomer/New";
import EditPurchaseOrder from "./Pages/PurchaseOrderFromCustomer/Edit";

import ServiceWorkOrder from "./Components/ServiceWorkOrder";
import ProductWorkOrder from "./Components/ProductWorkOrder";

import { ThemeProvider } from "./Contexts/ThemeContext";
import "./Styles/Theme.css";

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Default route → redirect based on authentication */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Public login route */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      {/* Protected dashboard route with Layout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected production routes with Layout */}

      {/* Nested production routes */}

      <Route
        path="/customer"
        element={
          <ProtectedRoute>
            <Layout>
              <CustomerManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/supplier"
        element={
          <ProtectedRoute>
            <Layout>
              <SupplierManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/excel"
        element={
          <ProtectedRoute>
            <Layout>
              <ExcelParser />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/purchase-request"
        element={
          <ProtectedRoute>
            <Layout>
              <PurchaseRequestManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/external-purchase-order"
        element={
          <ProtectedRoute>
            <Layout>
              <PurchaseOrderManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/enquiryOverview"
        element={
          <ProtectedRoute>
            <Layout>
              <RegisterOverview></RegisterOverview>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/employee"
        element={
          <ProtectedRoute>
            <Layout>
              <EmployeeManagement />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/department"
        element={
          <ProtectedRoute>
            <Layout>
              <DepartmentPage></DepartmentPage>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/BOM/overviewx"
        element={
          <ProtectedRoute>
            <Layout>
              <BOMOverView></BOMOverView>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/MBOM/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <ExcelParser />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/BOM/create"
        element={
          <ProtectedRoute>
            <Layout>
              <NewAssemblyBOM></NewAssemblyBOM>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/MBOM/create"
        element={
          <ProtectedRoute>
            <Layout>
              <NewMBOM></NewMBOM>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/product"
        element={
          <ProtectedRoute>
            <Layout>
              <ProductOverview></ProductOverview>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quotation/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <QuotationOverview></QuotationOverview>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/quotation/create"
        element={
          <ProtectedRoute>
            <Layout>
              <NewQuotation></NewQuotation>
              {/* <PDFTemplate></PDFTemplate> */}
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/quotation/edit"
        element={
          <ProtectedRoute>
            <Layout>
              <EditQuotation></EditQuotation>
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/service-work-order"
        element={
          <ProtectedRoute>
            <Layout>
              <ServiceWorkOrder />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/product-work-order"
        element={
          <ProtectedRoute>
            <Layout>
              <ProductWorkOrder />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/purchase-from-customer/overview"
        element={
          <ProtectedRoute>
            <Layout>
              <PurchaseOrderOverview></PurchaseOrderOverview>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-from-customer/create"
        element={
          <ProtectedRoute>
            <Layout>
              <NewPurchaseOrder></NewPurchaseOrder>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchase-from-customer/edit"
        element={
          <ProtectedRoute>
            <Layout>
              <EditPurchaseOrder />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected inventory routes with Layout */}

      {/* Protected reports routes with Layout */}

      {/* Fallback route → redirect based on authentication */}
      <Route
        path="*"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;
