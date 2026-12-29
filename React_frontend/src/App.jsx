import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import SignupAndLogin from "./components/SignupAndLogin";
import SignUp from "./components/SignUp";
import Login from "./components/Login";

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
      <Route path="/signup" element={<SignUp />} />
      <Route path="/login" element={<Login />} />
    </Routes>
  </BrowserRouter>
);

export default App;