import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "font-awesome/css/font-awesome.min.css";
import Navbar from "../components/navbar/navbar";

const Home = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    // สมมติว่า token เป็น JWT
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const exp = payload.exp;
      if (!exp || Date.now() >= exp * 1000) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    } catch (e) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <Navbar username="User" />
      
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-4">ระบบเช็คสินค้าส่งออก</h1>
        </div>
      </div>

      {/* Main Feature Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* เช็คส่งออก */}
          <div className="bg-white rounded-xl shadow-lg p-10 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 text-center border-t-4 border-blue-600">
            <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fa fa-truck text-4xl text-blue-600"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">
              เช็คส่งออก
            </h3>
            <p className="text-gray-500 mb-8">
              ตรวจสอบและบันทึกรายการสินค้าส่งออก
            </p>
            <button
              onClick={() => navigate("/check")}
              className="w-full bg-blue-600 text-white px-6 py-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-lg shadow-md hover:shadow-lg"
            >
              เริ่มเช็คสินค้า
            </button>
          </div>

          {/* ดูข้อมูล */}
          <div className="bg-white rounded-xl shadow-lg p-10 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 text-center border-t-4 border-green-600">
            <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fa fa-list-alt text-4xl text-green-600"></i>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">ดูข้อมูล</h3>
            <p className="text-gray-500 mb-8">
              ดูประวัติและรายงานการส่งออกสินค้า
            </p>
            <button
              onClick={() => navigate("/export")}
              className="w-full bg-green-600 text-white px-6 py-4 rounded-lg hover:bg-green-700 transition-colors font-semibold text-lg shadow-md hover:shadow-lg"
            >
              ดูข้อมูล
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="bg-white py-12 shadow-inner">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-6 text-center max-w-xl mx-auto">
            <div className="bg-blue-50 rounded-xl p-6">
              <i className="fa fa-calendar text-2xl text-blue-600 mb-2"></i>
              <div className="text-4xl font-bold text-blue-600">0</div>
              <div className="text-gray-500 mt-2">รายการวันนี้</div>
            </div>
            <div className="bg-green-50 rounded-xl p-6">
              <i className="fa fa-check-circle text-2xl text-green-600 mb-2"></i>
              <div className="text-4xl font-bold text-green-600">0</div>
              <div className="text-gray-500 mt-2">ส่งออกสำเร็จ</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
