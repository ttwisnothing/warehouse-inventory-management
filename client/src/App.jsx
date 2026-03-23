import "./App.css";
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import CheckExport from "./pages/checkExport.jsx";
import CheckDetail from "./pages/checkDetail.jsx";
import Home from "./pages/home.jsx";
import Login from "./pages/login.jsx";
import Register from "./pages/register.jsx";
import ExportReport from "./pages/exportReport.jsx";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check" element={<CheckExport />} />
        <Route path="/check/detail" element={<CheckDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/export" element={<ExportReport />} />
      </Routes>
      <ToastContainer position="top-center" autoClose={2500} />
    </Router>
  );
}

export default App;
