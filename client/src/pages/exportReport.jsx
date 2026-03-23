import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "font-awesome/css/font-awesome.min.css";
import Navbar from "../components/navbar/navbar";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import axios from "axios";
import { toast } from "react-toastify";

const ExportReport = () => {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [expandedRows, setExpandedRows] = useState({});
  const [scanHistories, setScanHistories] = useState({});
  const [loadingDetail, setLoadingDetail] = useState({});
  const [custCode, setCustCode] = useState("");

  const handleSearch = async () => {
    if (!startDate || !endDate) {
      toast.error("กรุณาเลือกวันที่เริ่มต้นและสิ้นสุด");
      return;
    }
    setLoading(true);
    setExpandedRows({});
    setScanHistories({});
    setLoadingDetail({});
    try {
      const fromDate = dayjs(startDate).format("YYYY-MM-DD");
      const toDate = dayjs(endDate).format("YYYY-MM-DD");
      const token = localStorage.getItem("token");

      let url = `${import.meta.env.VITE_API_URL}/api/export/get/export-records?fromDate=${fromDate}&toDate=${toDate}`;

      if (custCode.trim()) {
        url += `&custCode=${encodeURIComponent(custCode.trim())}`;
      }
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReportData(res.data);

      console.log(res.data);
    } catch {
      toast.error("เกิดข้อผิดพลาดในการดึงข้อมูลรายงาน");
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchScanHistory = async (item, index) => {
    setLoadingDetail((prev) => ({ ...prev, [index]: true }));
    try {
      const fromDate = dayjs(startDate).format("YYYY-MM-DD");
      const toDate = dayjs(endDate).format("YYYY-MM-DD");
      const token = localStorage.getItem("token");
      const url = `${
        import.meta.env.VITE_API_URL
      }/api/export/export/record/summary/conum=${
        item.orderNumber
      }/coline=${item.coLine}?ponum=${encodeURIComponent(item.poNumber)}&fromDate=${fromDate}&toDate=${toDate}`;
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setScanHistories((prev) => ({
        ...prev,
        [index]: res.data,
      }));

      console.log(res.data);
    } catch {
      setScanHistories((prev) => ({
        ...prev,
        [index]: [],
      }));
      toast.error("ไม่สามารถโหลดประวัติการสแกนได้");
    } finally {
      setLoadingDetail((prev) => ({ ...prev, [index]: false }));
    }
  };

  const toggleExpand = (index, item) => {
    setExpandedRows((prev) => {
      const isExpanding = !prev[index];
      if (isExpanding && !scanHistories[index]) {
        fetchScanHistory(item, index);
      }
      return {
        ...prev,
        [index]: isExpanding,
      };
    });
  };

  const handleExportExcel = () => {
    toast.info("Export to Excel (ยังไม่ได้เชื่อม API)");
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("th-TH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    date.setHours(date.getHours() + 7);
    return date.toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100">
      <Navbar username="User" />
      <div className="py-10 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-8 border border-gray-100">
            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={() => navigate("/")}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 p-3 rounded-xl transition-all"
              >
                <i className="fa fa-arrow-left"></i>
              </button>
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl shadow-lg">
                <i className="fa fa-file-excel-o text-white text-2xl"></i>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  รายงานการส่งออก
                </h1>
                <p className="text-gray-500 text-sm">Export Report</p>
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="space-y-6">
              {/* แถวแรก: วันที่และรหัสลูกค้า */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-4">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    <i className="fa fa-calendar mr-2 text-blue-500"></i>
                    วันที่เริ่มต้น
                  </label>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      value={startDate}
                      onChange={setStartDate}
                      format="DD/MM/YYYY"
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          sx: {
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "0.75rem",
                              fontSize: "1.125rem",
                              backgroundColor: "white",
                              height: "60px",
                              "& fieldset": {
                                borderWidth: "2px",
                                borderColor: "#e5e7eb",
                              },
                              "&:hover fieldset": {
                                borderColor: "#3b82f6",
                              },
                              "&.Mui-focused fieldset": {
                                borderColor: "#3b82f6",
                                borderWidth: "2px",
                              },
                              "& input": {
                                padding: "16px 20px",
                              },
                            },
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    <i className="fa fa-calendar mr-2 text-blue-500"></i>
                    วันที่สิ้นสุด
                  </label>
                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                      value={endDate}
                      onChange={setEndDate}
                      format="DD/MM/YYYY"
                      slotProps={{
                        textField: {
                          fullWidth: true,
                          sx: {
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "0.75rem",
                              fontSize: "1.125rem",
                              backgroundColor: "white",
                              height: "60px",
                              "& fieldset": {
                                borderWidth: "2px",
                                borderColor: "#e5e7eb",
                              },
                              "&:hover fieldset": {
                                borderColor: "#3b82f6",
                              },
                              "&.Mui-focused fieldset": {
                                borderColor: "#3b82f6",
                                borderWidth: "2px",
                              },
                              "& input": {
                                padding: "16px 20px",
                              },
                            },
                          },
                        },
                      }}
                    />
                  </LocalizationProvider>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    <i className="fa fa-user mr-2 text-blue-500"></i>
                    รหัสลูกค้า
                  </label>
                  <input
                    type="text"
                    value={custCode}
                    onChange={(e) => setCustCode(e.target.value)}
                    placeholder="ใส่รหัสลูกค้า"
                    className="w-full px-5 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none hover:border-blue-300 transition-colors"
                    style={{ height: "60px" }}
                  />
                </div>
              </div>

              {/* แถวสอง: ปุ่มค้นหาและ Export */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                  onClick={handleSearch}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-xl font-semibold text-lg hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <i className="fa fa-spinner fa-spin"></i>
                      <span>กำลังโหลด...</span>
                    </>
                  ) : (
                    <>
                      <i className="fa fa-search"></i>
                      <span>ค้นหา</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleExportExcel}
                  disabled={!reportData}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4 rounded-xl font-semibold text-lg hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  <i className="fa fa-download"></i>
                  <span>Export Excel</span>
                </button>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          {reportData && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-4 rounded-xl">
                    <i className="fa fa-barcode text-blue-600 text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">จำนวนสแกน</p>
                    <p className="text-3xl font-bold text-gray-800">
                      {reportData.length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-4 rounded-xl">
                    <i className="fa fa-cubes text-green-600 text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">จำนวนชิ้น</p>
                    <p className="text-3xl font-bold text-gray-800">
                      {reportData
                        .reduce((sum, item) => sum + item.sumQtyLabel, 0)
                        .toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="bg-purple-100 p-4 rounded-xl">
                    <i className="fa fa-shopping-cart text-purple-600 text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">จำนวน Order</p>
                    <p className="text-3xl font-bold text-gray-800">
                      {
                        [...new Set(reportData.map((item) => item.orderNumber))]
                          .length
                      }
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="bg-orange-100 p-4 rounded-xl">
                    <i className="fa fa-users text-orange-600 text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">ผู้สแกน</p>
                    <p className="text-3xl font-bold text-gray-800">
                      {
                        [...new Set(reportData.map((item) => item.username))]
                          .length
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Data Table */}
          {reportData && (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
              <div className="px-8 py-5 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <i className="fa fa-check-circle text-green-600"></i>
                  </div>
                  <h2 className="text-xl font-bold text-gray-800">
                    ผลการค้นหา
                  </h2>
                  <span className="text-sm text-gray-500">
                    (คลิกแถวเพื่อดูรายละเอียด)
                  </span>
                </div>
                <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full font-semibold text-sm">
                  <i className="fa fa-list mr-2"></i>
                  {reportData.length} รายการ
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white">
                      <th className="px-4 py-5 text-left text-sm font-semibold uppercase tracking-wider w-12"></th>
                      <th className="px-6 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                        #
                      </th>
                      <th className="px-6 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                        PO Number
                      </th>
                      <th className="px-6 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                        Order
                      </th>
                      <th className="px-6 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                        Item
                      </th>
                      <th className="px-6 py-5 text-center text-sm font-semibold uppercase tracking-wider">
                        Line
                      </th>
                      <th className="px-6 py-5 text-center text-sm font-semibold uppercase tracking-wider">
                        Qty
                      </th>
                      <th className="px-6 py-5 text-center text-sm font-semibold uppercase tracking-wider">
                        Label
                      </th>
                      <th className="px-6 py-5 text-center text-sm font-semibold uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                        ผู้สแกน
                      </th>
                      <th className="px-6 py-5 text-left text-sm font-semibold uppercase tracking-wider">
                        วันที่/เวลา
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {reportData.map((item, index) => (
                      <React.Fragment key={index}>
                        {/* Main Row */}
                        <tr
                          onClick={() => toggleExpand(index, item)}
                          className={`cursor-pointer transition-colors ${
                            expandedRows[index]
                              ? "bg-blue-50"
                              : "hover:bg-blue-50/50"
                          }`}
                        >
                          <td className="px-4 py-5 text-center">
                            <button
                              className="text-gray-500 hover:text-blue-600 transition-transform duration-200"
                              type="button"
                              tabIndex={-1}
                            >
                              <i
                                className={`fa fa-chevron-${
                                  expandedRows[index] ? "down" : "right"
                                } transition-transform duration-200`}
                              ></i>
                            </button>
                          </td>
                          <td className="px-6 py-5 text-gray-500">
                            {index + 1}
                          </td>
                          <td className="px-6 py-5">
                            <span className="font-bold text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">
                              {item.poNumber}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-gray-700 font-medium">
                            {item.orderNumber}
                          </td>
                          <td className="px-6 py-5 font-mono text-sm text-gray-700">
                            {item.item}
                          </td>
                          <td className="px-6 py-5 text-center">
                            <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-semibold text-sm">
                              {item.coLine}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-center">
                            <span className="font-bold text-lg text-blue-600">
                              {item.sumQtyLabel}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-center">
                            <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                              {item.label}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-center">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${
                                item.status === "Completed"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="px-6 py-5 text-gray-700">
                            {item.username}
                          </td>
                          <td className="px-6 py-5 text-gray-600">
                            <div className="font-medium">
                              {formatDate(item.scanDate)}
                            </div>
                            <div className="text-xs text-gray-400">
                              {formatTime(item.scanDate)}
                            </div>
                          </td>
                        </tr>

                        {/* Expanded Detail Row */}
                        {expandedRows[index] && (
                          <tr>
                            <td colSpan="11" className="px-0 py-0">
                              <div className="bg-gradient-to-r from-slate-50 to-blue-50 p-6 border-t border-b border-blue-100">
                                <div className="flex items-center gap-2 mb-4">
                                  <div className="bg-blue-500 p-2 rounded-lg">
                                    <i className="fa fa-history text-white"></i>
                                  </div>
                                  <h4 className="font-bold text-gray-700">
                                    ประวัติการสแกน - {item.poNumber}
                                  </h4>
                                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                                    {loadingDetail[index]
                                      ? "กำลังโหลด..."
                                      : scanHistories[index]
                                        ? `${scanHistories[index].length} รายการ`
                                        : "0 รายการ"}
                                  </span>
                                </div>
                                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                                  <table className="w-full">
                                    <thead>
                                      <tr className="bg-gradient-to-r from-slate-100 to-slate-200">
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                          ลำดับ
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                          Barcode
                                        </th>
                                        <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">
                                          จำนวน
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                          Label
                                        </th>
                                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">
                                          เวลาสแกน
                                        </th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                      {loadingDetail[index] ? (
                                        <tr>
                                          <td
                                            colSpan={5}
                                            className="text-center py-6 text-gray-400"
                                          >
                                            <i className="fa fa-spinner fa-spin mr-2"></i>
                                            กำลังโหลดข้อมูล...
                                          </td>
                                        </tr>
                                      ) : scanHistories[index] &&
                                        scanHistories[index].length > 0 ? (
                                        scanHistories[index].map(
                                          (scan, scanIndex) => (
                                            <tr
                                              key={scan.id || scanIndex}
                                              className="hover:bg-gray-50 transition-colors"
                                            >
                                              <td className="px-4 py-3 text-gray-500 text-sm">
                                                {scanIndex + 1}
                                              </td>
                                              <td className="px-4 py-3">
                                                <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                                                  {scan.labelNumber
                                                    ? `${scan.item || ""}`
                                                    : scan.item || "-"}
                                                </span>
                                              </td>
                                              <td className="px-4 py-3 text-center">
                                                <span className="font-bold text-blue-600">
                                                  {scan.qtyLabel ||
                                                    scan.qty ||
                                                    "-"}
                                                </span>
                                              </td>
                                              <td className="px-4 py-3">
                                                <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-sm">
                                                  <i className="fa fa-map-marker mr-1"></i>
                                                  {scan.labelNumber &&
                                                  scan.maxLabel
                                                    ? `${scan.labelNumber}/${scan.maxLabel}`
                                                    : "-"}
                                                </span>
                                              </td>
                                              <td className="px-4 py-3 text-gray-600 text-sm">
                                                <i className="fa fa-clock-o mr-1 text-gray-400"></i>
                                                {scan.scanDate
                                                  ? `${formatDate(
                                                      scan.scanDate,
                                                    )} ${formatTime(
                                                      scan.scanDate,
                                                    )}`
                                                  : "-"}
                                              </td>
                                            </tr>
                                          ),
                                        )
                                      ) : (
                                        <tr>
                                          <td
                                            colSpan={5}
                                            className="text-center py-6 text-gray-400"
                                          >
                                            ไม่พบข้อมูลประวัติการสแกน
                                          </td>
                                        </tr>
                                      )}
                                    </tbody>
                                    {!loadingDetail[index] &&
                                      scanHistories[index] &&
                                      scanHistories[index].length > 0 && (
                                        <tfoot>
                                          <tr className="bg-gradient-to-r from-blue-50 to-indigo-50">
                                            <td
                                              colSpan="2"
                                              className="px-4 py-3 text-right font-semibold text-gray-700"
                                            >
                                              รวมทั้งหมด:
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                              <span className="font-bold text-lg text-green-600">
                                                {scanHistories[index].reduce(
                                                  (sum, s) =>
                                                    sum + (s.qtyLabel || 0),
                                                  0,
                                                )}
                                              </span>
                                            </td>
                                            <td colSpan="2"></td>
                                          </tr>
                                        </tfoot>
                                      )}
                                  </table>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!reportData && !loading && (
            <div className="bg-white/50 rounded-2xl border-2 border-dashed border-gray-300 p-16 text-center">
              <div className="bg-blue-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fa fa-search text-5xl text-blue-500"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-600 mb-2">
                เลือกช่วงวันที่เพื่อดูรายงาน
              </h3>
              <p className="text-gray-500">
                กรุณาเลือกวันที่เริ่มต้นและสิ้นสุด แล้วกดปุ่มค้นหา
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExportReport;
