import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import SignupAndLogin from "./components/SignupAndLogin";
import SignUp from "./components/SignUp";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

import CustomersAndVehiclesInformation from "./Nevigations/CustomersAndVehiclesInformation";
import Workshops from "./Nevigations/Workshops";
import Employees from "./Nevigations/Employees";
import ServiceBooking from "./Nevigations/ServiceBooking";
import SpareParts from "./Nevigations/SpareParts";
import Billing from "./Nevigations/Billing";
import Report from "./Nevigations/Report";
import Settings from "./Nevigations/Settings";

import AddCustomer from "./Nevigations/CustomerAndvehicle/AddCustomer";
import ViewCustomerDetail from "./Nevigations/CustomerAndvehicle/ViewCustomerDetail";

const Home = () => {
  const navigate = useNavigate();
  return (
    <SignupAndLogin
      onSignUp={() => navigate("/signup")}
      onLogin={() => navigate("/login")}
    />
  );
};

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />

      /* This is the Main Page Nevigation */
      <Route path="/signup" element={<SignUp />} />
      <Route path="/login" element={<Login />} />

      /* Dashboard for all Garage Admin */
      <Route path="/dashboard" element={<Dashboard />} />

      /* ========================================== */
      <Route path="/customersAndVehiclesInformation" element={<CustomersAndVehiclesInformation/>} />
      <Route path="/workshops" element={<Workshops/>} />
      <Route path="/employees" element={<Employees/>} />
      <Route path="/service-bookings" element={<ServiceBooking/>} />
      <Route path="/spare-parts" element={<SpareParts/>}/>
      <Route path="/billing" element={<Billing/>} />
      <Route path="/reports" element={<Report/>} />
      <Route path="/settings" element={<Settings/>} />

      /* =================================================== */
      <Route path="/addCustomer" element={<AddCustomer/>}/>
      <Route path="/customerDetails" element={<ViewCustomerDetail/>}/>

    </Routes>
  </BrowserRouter>
);

export default App;