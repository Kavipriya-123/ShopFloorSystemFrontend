import "./App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useAuth } from "./Auth/AuthforJWT";
import Grid from "./Components/ExampleComponents/Grid";
// Import Layout CSS
import "./Styles/Layout.css";
import DepartmentPage from "./Pages/Department/Department";
import RegisterEnquiry from "./Pages/RegisterEnquiry/RegisterEnquiry";
function TestApp() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <RegisterEnquiry></RegisterEnquiry>
    </div>
  );
}

export default TestApp;
