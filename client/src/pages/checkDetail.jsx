import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Navbar from "../components/navbar/navbar";

const playSound = (filename) => {
  const audio = new Audio(`/sounds/${filename}`);
  audio.play();
};

const CheckDetail = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const itemId = searchParams.get("id");

  const [item, setItem] = useState(() => {
    if (location.state && location.state.item) {
      return location.state.item;
    }
    if (itemId) {
      try {
        const stored = localStorage.getItem(`checkItem_${itemId}`);
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [scanText, setScanText] = useState("");
  const [qtyCount, setQtyCount] = useState(0);
  const [checkLabel, setCheckLabel] = useState(0);
  const [maxLabel, setMaxLabel] = useState(0);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [scannedLabels, setScannedLabels] = useState([]);
  const inputRef = useRef(null);

  // ดึง token จาก localStorage
  const token = localStorage.getItem("token");

  // ดึง user จาก localStorage ตรงนี้ได้เลย
  let firstName = "user";
  const user = JSON.parse(localStorage.getItem("user"));
  if (user && user.firstName) {
    firstName = user.firstName;
  }

  // ดึงข้อมูลจำนวนและลำดับล่าสุดเมื่อโหลดหน้าใหม่
  useEffect(() => {
    const fetchCheckStatus = async () => {
      if (!item) return;
      try {
        setLoading(true);
        const poNum = item.custPo;
        const coNum = item.coNum;
        const coLine = item.coLine;
        const custNum = item.coCustNum;

        console.log(custNum);

        const res = await axios.get(
          `${
            import.meta.env.VITE_API_URL
          }/api/coitem/status/ponum=${poNum}/conum=${coNum}/line=${coLine}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setQtyCount(res.data.qtyLabel || 0);
        setCheckLabel(
          Array.isArray(res.data.labelNumbers)
            ? res.data.labelNumbers.length
            : 0,
        );
        setMaxLabel(res.data.maxLabel || 0);
        setScannedLabels(res.data.labelNumbers || []);
        setStatus(res.data.status || "");
      } catch {
        toast.error("ไม่สามารถโหลดสถานะการเช็คได้", { autoClose: 3000 });
      } finally {
        setLoading(false);
        setTimeout(() => inputRef.current?.focus(), 0);
      }
    };
    fetchCheckStatus();
  }, [item]);

  useEffect(() => {
    if (!loading && status !== "ครบแล้ว") {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [loading, status]);

  const handleClose = () => {
    if (window.opener && !window.opener.closed) {
      window.close();
    } else {
      navigate("/check");
    }
  };

  if (!item) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100">
        <Navbar />
        <div className="py-10 px-4">
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-16 text-center border border-gray-100">
            <div className="bg-gray-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <i className="fa fa-exclamation-triangle text-5xl text-gray-400"></i>
            </div>
            <h3 className="text-xl font-bold text-gray-700 mb-2">
              ไม่พบข้อมูล
            </h3>
            <p className="text-gray-500 mb-6">กรุณากลับไปเลือกรายการใหม่</p>
            <button
              className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg hover:shadow-xl flex items-center gap-2 mx-auto"
              onClick={handleClose}
            >
              <i className="fa fa-arrow-left"></i>
              กลับหน้าค้นหา
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleScanKeyDown = async (e) => {
    if (e.key === "Enter" && scanText) {
      setLoading(true);
      try {
        const parts = scanText.split("+");
        const payload = {
          ScanText: scanText,
          QtyCount: qtyCount,
          ScannedLabels: [],
        };

        const res = await axios.post(
          `${import.meta.env.VITE_API_URL}/api/coitem/check/scan-text`,
          payload,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const newCheckLabel = res.data.checkLabel || parts[5];
        const newMaxLabel = res.data.maxLabel || parts[6];

        setQtyCount(res.data.qtyCount || 0);
        setCheckLabel(res.data.checkLabel || 0);
        setMaxLabel(res.data.maxLabel || 0);
        setStatus(res.data.status || "");
        setScanText("");

        // เงื่อนไขเสียง
        if (res.data.status === "สแกนซ้ำ") {
          toast.warn(`สแกนซ้ำ! Label นี้ถูกสแกนไปแล้ว`, { autoClose: 3000 });
          playSound("สแกนซ้ำ.mp3");
        } else if (res.data.status === "ครบแล้ว") {
          playSound("ครบ.mp3");
          toast.success("สแกนครบแล้วและบันทึกข้อมูลแล้ว", { autoClose: 2000 });
        } else if (res.data.status === "ยังไม่ครบ") {
          playSound("ผ่าน.mp3");
          toast.success("สแกนผ่านและบันทึกข้อมูลแล้ว", { autoClose: 2000 });
        } else {
          playSound("ไม่ผ่าน.mp3");
          toast.error("สแกนไม่ผ่าน", { autoClose: 2000 });
        }

        // API สำหรับบันทึก export-record ยังต้องเรียกเหมือนเดิม
        if (res.data.status !== "สแกนซ้ำ") {
          const exportStatus =
            res.data.status === "ครบแล้ว" ? "ครบแล้ว" : "สแกนแล้ว";
          await axios.post(
            `${import.meta.env.VITE_API_URL}/api/export/create/export-record`,
            {
              poNumber: parts[0],
              item: parts[1],
              description: item.description,
              qtyLabel: parseInt(parts[2]) || 0,
              orderNumber: parts[3],
              coLine: parseInt(parts[4]) || 0,
              status: exportStatus,
              labelNumber: newCheckLabel.toString(),
              maxLabel: parseInt(newMaxLabel) || 0,
              username: firstName,
              scanDate: new Date().toISOString(),
              custCode: item.coCustNum,
            },
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          setScannedLabels((prev) => [...prev, newCheckLabel.toString()]);
        }
      } catch {
        toast.error("เกิดข้อผิดพลาดในการส่งข้อมูล", { autoClose: 3000 });
        playSound("ไม่ผ่าน.mp3");
      } finally {
        setLoading(false);
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-blue-100">
      <Navbar username="User" />
      <ToastContainer />
      <div className="py-10 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-600 p-3 rounded-xl">
                <i className="fa fa-clipboard text-2xl text-white"></i>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  รายละเอียดการเช็ค
                </h1>
                <p className="text-gray-500 text-sm">Check Detail</p>
              </div>
            </div>

            {/* Order Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              {/* PO */}
              <div className="bg-gradient-to-br from-green-50 to-green-100 border-l-4 border-green-600 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa fa-shopping-cart text-green-600"></i>
                  <p className="text-sm font-semibold text-green-600">PO</p>
                </div>
                <p className="text-xl font-bold text-gray-800">{item.custPo}</p>
              </div>
              {/* Item */}
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-purple-600 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa fa-cube text-purple-600"></i>
                  <p className="text-sm font-semibold text-purple-600">Item</p>
                </div>
                <p className="text-xl font-bold text-gray-800">{item.item}</p>
              </div>
              {/* Qty Ordered */}
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border-l-4 border-orange-600 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa fa-cubes text-orange-600"></i>
                  <p className="text-sm font-semibold text-orange-600">
                    Qty Ordered
                  </p>
                </div>
                <p className="text-xl font-bold text-gray-800">
                  {item.qtyOrdered.toLocaleString()}{" "}
                  <span className="text-gray-500 text-base font-normal">
                    {item.um}
                  </span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Order */}
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-600 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa fa-file-text text-blue-600"></i>
                  <p className="text-sm font-semibold text-blue-600">Order</p>
                </div>
                <p className="text-xl font-bold text-gray-800">{item.coNum}</p>
              </div>
              {/* Line */}
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border-l-4 border-indigo-600 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa fa-list-ol text-indigo-600"></i>
                  <p className="text-sm font-semibold text-indigo-600">Line</p>
                </div>
                <p className="text-xl font-bold text-gray-800">{item.coLine}</p>
              </div>
              {/* Description */}
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-l-4 border-yellow-600 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <i className="fa fa-info-circle text-yellow-600"></i>
                  <p className="text-sm font-semibold text-yellow-600">
                    Description
                  </p>
                </div>
                <p className="text-xl font-bold text-gray-800">
                  {item.description}
                </p>
              </div>
            </div>
          </div>

          {/* Scan Input Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-6 border border-gray-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-green-600 p-3 rounded-xl">
                <i className="fa fa-barcode text-2xl text-white"></i>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  สแกน Barcode
                </h2>
                <p className="text-gray-500 text-sm">Scan barcode to check</p>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <i
                  className={`fa ${
                    loading ? "fa-spinner fa-spin" : "fa-qrcode"
                  } text-gray-400 text-xl`}
                ></i>
              </div>
              <input
                type="text"
                ref={inputRef}
                placeholder="สแกนหรือกรอก Barcode..."
                className="w-full border-2 border-gray-200 rounded-xl pl-12 pr-5 py-4 text-lg focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all"
                value={scanText}
                onChange={(e) => setScanText(e.target.value)}
                onKeyDown={handleScanKeyDown}
                disabled={status === "ครบแล้ว" || loading}
              />
            </div>

            {/* Status Display */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-blue-50 rounded-xl p-4 text-center">
                <i className="fa fa-calculator text-blue-600 text-xl mb-2"></i>
                <p className="text-sm text-gray-500">จำนวน</p>
                <p className="text-2xl font-bold text-blue-600">{qtyCount}</p>
              </div>
              <div className="bg-indigo-50 rounded-xl p-4 text-center">
                <i className="fa fa-tags text-indigo-600 text-xl mb-2"></i>
                <p className="text-sm text-gray-500">ลำดับ</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {checkLabel}/{maxLabel}
                </p>
              </div>
              <div
                className={`rounded-xl p-4 text-center ${
                  status === "ครบแล้ว"
                    ? "bg-green-50"
                    : status === "สแกนซ้ำ"
                      ? "bg-orange-50"
                      : "bg-gray-50"
                }`}
              >
                <i
                  className={`fa ${
                    status === "ครบแล้ว"
                      ? "fa-check-circle text-green-600"
                      : status === "สแกนซ้ำ"
                        ? "fa-exclamation-circle text-orange-600"
                        : "fa-hourglass-half text-gray-400"
                  } text-xl mb-2`}
                ></i>
                <p className="text-sm text-gray-500">สถานะ</p>
                <p
                  className={`text-xl font-bold ${
                    status === "ครบแล้ว"
                      ? "text-green-600"
                      : status === "สแกนซ้ำ"
                        ? "text-orange-600"
                        : "text-gray-400"
                  }`}
                >
                  {status || "รอสแกน"}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              className="flex-1 bg-gray-500 text-white px-6 py-4 rounded-xl font-semibold text-lg hover:bg-gray-600 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              onClick={handleClose}
            >
              <i className="fa fa-times"></i>
              ปิด
            </button>
            <button
              className={`flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-xl font-semibold text-lg transition-all shadow-lg flex items-center justify-center gap-2
                ${
                  status !== "ครบแล้ว"
                    ? "opacity-50 cursor-not-allowed"
                    : "hover:from-green-700 hover:to-emerald-700 hover:shadow-xl"
                }
              `}
              onClick={handleClose}
              disabled={status !== "ครบแล้ว"}
            >
              <i className="fa fa-check"></i>
              ยืนยันการเช็ค
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckDetail;
