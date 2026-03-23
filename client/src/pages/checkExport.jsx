import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "font-awesome/css/font-awesome.min.css";
import Navbar from "../components/navbar/navbar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TextField } from "@mui/material";
import dayjs from "dayjs";
import { toast } from "react-toastify";

const CheckExport = () => {
  const [dueDate, setDueDate] = useState(null);
  const [customerName, setCustomerName] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [itemStatus, setItemStatus] = useState({});
  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!dueDate) {
      toast.warn("กรุณาเลือกวันที่", { autoClose: 2000 });
      return;
    }

    try {
      setError("");
      setLoading(true);
      const token = localStorage.getItem("token");
      const formattedDate = dayjs(dueDate).format("YYYY-MM-DD");

      // ใช้ API GetCoItemWithPo
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/coitem/custNum=${customerName.trim()}/dueDate=${formattedDate}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = res.data.data || [];
      setResult(data);
      setItemStatus({});

      if (data.length === 0) {
        toast.warn("ไม่พบข้อมูลตามเงื่อนไขที่ค้นหา", { autoClose: 2500 });
        return;
      }

      await fetchStatuses(data);
      toast.success(`พบ ${data.length} รายการ`, { autoClose: 2000 });
    } catch (err) {
      if (err.response && err.response.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }
      toast.error("เกิดข้อผิดพลาดในการดึงข้อมูล: " + err.message, {
        autoClose: 2500,
      });
      setResult(null);
      setItemStatus({});
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = (item) => {
    const id = `${item.coNum}_${item.coLine}`;
    localStorage.setItem(`checkItem_${id}`, JSON.stringify(item));

    const url = `/check/detail?id=${encodeURIComponent(id)}`;
    window.open(url, "_blank");
  };

  const fetchStatuses = async (items) => {
    const token = localStorage.getItem("token");
    const statusResults = await Promise.all(
      items.map((item) =>
        axios
          .get(
            `${import.meta.env.VITE_API_URL}/api/export/summary/ponum=${item.custPo}/conum=${item.coNum}/coline=${item.coLine}`,
            { headers: { Authorization: `Bearer ${token}` } },
          )
          .then((r) => ({
            key: `${item.coNum}_${item.coLine}`,
            data: r.data,
          }))
          .catch(() => ({
            key: `${item.coNum}_${item.coLine}`,
            data: null,
          })),
      ),
    );

    const statusMap = {};
    statusResults.forEach(({ key, data }) => {
      statusMap[key] = data;
    });
    setItemStatus(statusMap);
  };

  const handleCheckStatus = async () => {
    if (!result || result.length === 0) return;
    try {
      setLoading(true);
      await fetchStatuses(result);
      toast.success("ตรวจสอบสถานะเสร็จสิ้น", { autoClose: 2000 });
    } catch {
      toast.error("เกิดข้อผิดพลาดในการตรวจสอบสถานะ", { autoClose: 2500 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100">
      <Navbar username="User" />
      <div className="py-6 sm:py-10 px-3 sm:px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Card */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl p-4 sm:p-6 md:p-8 mb-6 sm:mb-8 border border-gray-100">
            <div className="flex items-center gap-2 sm:gap-3 mb-6 sm:mb-8">
              <button
                onClick={() => navigate("/")}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 sm:p-3 rounded-lg sm:rounded-xl transition-all"
              >
                <i className="fa fa-arrow-left text-sm sm:text-base"></i>
              </button>
              <div className="bg-blue-600 p-2 sm:p-3 rounded-lg sm:rounded-xl">
                <i className="fa fa-clipboard text-xl sm:text-2xl text-white"></i>
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-800">
                  ตรวจสอบการส่งออก
                </h1>
                <p className="text-gray-500 text-xs sm:text-sm">
                  Export Verification System
                </p>
              </div>
            </div>

            {/* Search Form */}
            <div className="flex flex-col lg:flex-row lg:items-end gap-4">
              {/* Customer Number Input */}
              <div className="w-full lg:flex-1">
                <label className="block text-sm font-semibold text-gray-600 mb-2">
                  <i className="fa fa-building mr-2"></i>รหัสลูกค้า (Customer
                  Number)
                </label>
                <TextField
                  fullWidth
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="พิมพ์รหัสลูกค้าเพื่อค้นหา"
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && dueDate && customerName.trim()) {
                      handleSearch();
                    }
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "0.75rem",
                      fontSize: { xs: "1rem", sm: "1.125rem" },
                      backgroundColor: "white",
                      height: { xs: "50px", sm: "60px" },
                      "& fieldset": {
                        borderWidth: "2px",
                        borderColor: "#e5e7eb",
                      },
                      "&:hover fieldset": {
                        borderColor: "#d1d5db",
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "#3b82f6",
                        borderWidth: "2px",
                        boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.1)",
                      },
                      "& input": {
                        padding: { xs: "12px 16px", sm: "16px 20px" },
                      },
                    },
                  }}
                />
              </div>

              {/* Due Date Picker */}
              <div className="w-full lg:flex-1">
                <label className="block text-sm font-semibold text-gray-600 mb-2">
                  <i className="fa fa-calendar mr-2"></i>Due Date
                </label>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <DatePicker
                    value={dueDate}
                    onChange={(newValue) => setDueDate(newValue)}
                    format="DD/MM/YYYY"
                    slotProps={{
                      textField: {
                        fullWidth: true,
                        sx: {
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "0.75rem",
                            fontSize: { xs: "1rem", sm: "1.125rem" },
                            backgroundColor: "white",
                            height: { xs: "50px", sm: "60px" },
                            "& fieldset": {
                              borderWidth: "2px",
                              borderColor: "#e5e7eb",
                            },
                            "&:hover fieldset": {
                              borderColor: "#d1d5db",
                            },
                            "&.Mui-focused fieldset": {
                              borderColor: "#3b82f6",
                              borderWidth: "2px",
                              boxShadow: "0 0 0 4px rgba(59, 130, 246, 0.1)",
                            },
                            "& input": {
                              padding: { xs: "12px 16px", sm: "16px 20px" },
                            },
                          },
                        },
                      },
                    }}
                  />
                </LocalizationProvider>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 w-full lg:w-auto">
                <button
                  type="button"
                  className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-base sm:text-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2 flex-1 lg:flex-initial"
                  onClick={handleSearch}
                  disabled={loading || !dueDate || !customerName}
                >
                  <i
                    className={`fa ${
                      loading ? "fa-spinner fa-spin" : "fa-search"
                    }`}
                  ></i>
                  <span className="hidden sm:inline">{loading ? "กำลังค้นหา..." : "ค้นหา"}</span>
                  <span className="sm:hidden">{loading ? "ค้นหา..." : "ค้นหา"}</span>
                </button>
                <button
                  type="button"
                  className="px-4 py-3 sm:py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white hover:from-orange-600 hover:to-amber-600 disabled:opacity-50"
                  onClick={handleCheckStatus}
                  disabled={loading || !result || result.length === 0}
                  title="เช็คสถานะทั้งหมด"
                >
                  <i
                    className={`fa ${loading ? "fa-spinner fa-spin" : "fa-refresh"}`}
                  ></i>
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded-xl mb-8 flex items-center gap-3 shadow-sm">
              <i className="fa fa-exclamation-circle text-xl"></i>
              {error}
            </div>
          )}

          {/* Results */}
          {result && result.length > 0 && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <i className="fa fa-check-circle text-green-600"></i>
                    </div>
                    <h2 className="text-xl font-bold text-gray-800">
                      ผลการค้นหา - รหัสลูกค้า {customerName}
                    </h2>
                  </div>
                  <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-semibold text-sm">
                    <i className="fa fa-list mr-2"></i>
                    {result.length} รายการ
                  </span>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white">
                        <th className="px-2 sm:px-4 py-4 text-center font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          ลำดับ
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-left font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          Order Number
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-center font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          PO
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-center font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          Line/Release
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-left font-semibold text-xs sm:text-sm uppercase tracking-wider hidden lg:table-cell">
                          Item
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-left font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-right font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-left font-semibold text-xs sm:text-sm uppercase tracking-wider hidden xl:table-cell">
                          Ref Num
                        </th>
                        <th className="px-2 sm:px-4 py-4 text-center font-semibold text-xs sm:text-sm uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {result.map((item, index) => (
                        <tr
                          key={index}
                          className="hover:bg-blue-50/50 transition-colors"
                        >
                          <td className="px-2 sm:px-4 py-4 text-center">
                            <span className="inline-flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 bg-gray-200 text-gray-700 font-bold rounded-full text-xs sm:text-sm">
                              {index + 1}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-4">
                            <span className="font-bold text-gray-900 bg-gray-100 px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm">
                              {item.coNum}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-4 text-center">
                            <span className="text-gray-700 font-medium text-xs sm:text-sm">
                              {item.custPo}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-4 text-center">
                            <span className="bg-indigo-100 text-indigo-700 px-2 sm:px-3 py-1 rounded-full font-semibold text-xs">
                              {item.coLine}/{item.coRelease}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-4 hidden lg:table-cell">
                            <span className="font-mono text-xs text-gray-700 break-all">
                              {item.item}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-4 text-gray-600">
                            <div className="break-words text-xs sm:text-sm max-w-xs">
                              {item.description}
                            </div>
                          </td>
                          <td className="px-2 sm:px-4 py-4 text-right">
                            <span className="font-bold text-base sm:text-lg text-gray-900">
                              {item.qtyOrdered.toLocaleString()}
                            </span>
                            <span className="text-gray-500 text-xs ml-1">
                              {item.um}
                            </span>
                          </td>
                          <td className="px-2 sm:px-4 py-4 text-gray-600 font-mono text-xs hidden xl:table-cell">
                            {item.refNum}
                          </td>
                          <td className="px-2 sm:px-4 py-4 text-center">
                            {(() => {
                              const status =
                                itemStatus[`${item.coNum}_${item.coLine}`];
                              if (!status) {
                                return (
                                  <button
                                    type="button"
                                    className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-semibold transition-all shadow-md hover:shadow-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 flex items-center gap-1 sm:gap-2 mx-auto text-xs sm:text-sm"
                                    onClick={() => handleCheck(item)}
                                  >
                                    <i className="fa fa-check"></i>
                                    <span className="hidden sm:inline">เช็ค</span>
                                  </button>
                                );
                              }
                              if (status.sumQtyLabel >= item.qtyOrdered) {
                                return (
                                  <span className="px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl font-semibold bg-green-100 text-green-700 shadow-md inline-flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
                                    <i className="fa fa-check-circle"></i>
                                    <span className="hidden sm:inline">ครบแล้ว</span>
                                    <span className="sm:hidden">✓</span>
                                  </span>
                                );
                              }

                              return (
                                <div className="flex flex-col items-center gap-1">
                                  <span className="px-2 sm:px-3 py-1 rounded-lg font-semibold bg-yellow-100 text-yellow-700 text-xs">
                                    {status.sumQtyLabel || 0} / {item.qtyOrdered}
                                  </span>
                                  <button
                                    type="button"
                                    className="px-2 sm:px-3 py-1 rounded-lg font-semibold transition-all shadow-sm hover:shadow-md bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 flex items-center gap-1 text-xs"
                                    onClick={() => handleCheck(item)}
                                  >
                                    <i className="fa fa-check"></i>
                                    <span className="hidden sm:inline">เช็ค</span>
                                  </button>
                                </div>
                              );
                            })()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* No Result */}
          {result && result.length === 0 && (
            <div className="bg-white rounded-2xl shadow-xl p-16 text-center border border-gray-100">
              <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fa fa-inbox text-5xl text-gray-400"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-700 mb-2">
                ไม่พบข้อมูล
              </h3>
              <p className="text-gray-500">
                ไม่พบรหัสลูกค้า "{customerName}" ในวันที่เลือก
              </p>
            </div>
          )}

          {/* Initial State */}
          {!result && !error && (
            <div className="bg-white/50 rounded-2xl border-2 border-dashed border-gray-300 p-16 text-center">
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fa fa-search text-4xl text-blue-500"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-600 mb-2">
                เริ่มต้นค้นหา
              </h3>
              <p className="text-gray-500">
                พิมพ์รหัสลูกค้าและเลือก Due Date เพื่อค้นหาข้อมูลการส่งออก
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CheckExport;
