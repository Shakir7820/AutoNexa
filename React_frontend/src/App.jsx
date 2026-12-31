import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import SignupAndLogin from "./components/SignupAndLogin";
import SignUp from "./components/SignUp";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import CustomersAndVehiclesInformation from "./Nevigations/CustomersAndVehiclesInformation";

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
      
    </Routes>
  </BrowserRouter>
);

export default App;