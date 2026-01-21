import React, { useState, useEffect, useRef } from "react";
import { QrCode } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";
import logo from "./assets/rayhon-logo.png";

const RestaurantQRScanner = () => {
  const [activeTab, setActiveTab] = useState("scan");
  const [tables, setTables] = useState(() => {
    const saved = localStorage.getItem("tables");
    return saved ? JSON.parse(saved) : Array(30).fill(false);
  });
  const [notification, setNotification] = useState(null);
  const [lastScanned, setLastScanned] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("tables", JSON.stringify(tables));
  }, [tables]);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    if (activeTab === "scan" && !scannerRef.current) {
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        false,
      );

      scanner.render(
        (decodedText) => {
          handleScan(decodedText);
        },
        (error) => {
          // Scanner xatolari - ignore qilamiz
        },
      );

      scannerRef.current = scanner;
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch((error) => {
          console.error("Scanner clear error:", error);
        });
        scannerRef.current = null;
      }
    };
  }, [activeTab]);

  const handleScan = (value) => {
    setLastScanned(value);

    const tableNum = parseInt(value);

    if (isNaN(tableNum) || tableNum < 1 || tableNum > 30) {
      setNotification({ type: "error", message: "Noto'g'ri QR code" });
      return;
    }

    if (tables[tableNum - 1]) {
      setNotification({ type: "warning", message: "Bu stol allaqachon band" });
      return;
    }

    const newTables = [...tables];
    newTables[tableNum - 1] = true;
    setTables(newTables);
    setNotification({
      type: "success",
      message: `${tableNum}-raqamli stol band qilindi`,
    });
  };

  const handleFreeTable = (tableNum) => {
    const newTables = [...tables];
    newTables[tableNum - 1] = false;
    setTables(newTables);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Logo */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <img
              src={logo}
              alt="Rayhon Restoran"
              className="h-16 w-auto object-contain"
            />
          </div>

          <div className="bg-lime-50 px-4 py-2 rounded-lg">
            <span className="text-sm font-semibold text-lime-700">
              {tables.filter(Boolean).length}/30
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex">
          <button
            onClick={() => setActiveTab("scan")}
            className={`flex-1 py-5 text-base font-semibold border-b-2 ${
              activeTab === "scan"
                ? "text-lime-600 border-lime-500"
                : "text-gray-400 border-transparent"
            }`}
          >
            Scan
          </button>
          <button
            disabled
            className="flex-1 py-5 text-base font-semibold text-gray-300 border-b-2 border-transparent cursor-not-allowed"
          >
            Xizmat
          </button>
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div
          className="fixed top-24 left-1/2 transform -translate-x-1/2 z-50 px-8 py-4 rounded-xl shadow-lg text-white font-semibold text-base"
          style={{
            backgroundColor:
              notification.type === "success"
                ? "#8BC34A"
                : notification.type === "warning"
                  ? "#FF9800"
                  : "#F44336",
          }}
        >
          {notification.message}
        </div>
      )}

      {/* Main Content */}
      {activeTab === "scan" && (
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Scanner Section */}
            <div className="bg-white rounded-2xl shadow-sm p-12 flex flex-col items-center justify-center">
              <h2 className="text-3xl font-bold text-gray-900 mb-12">
                QR Code Skanerlash
              </h2>

              {/* QR Scanner */}
              <div id="qr-reader" className="w-full max-w-md"></div>

              {/* Skanerlangan ma'lumot */}
              {lastScanned && (
                <div className="mt-6 w-full max-w-md p-4 bg-gray-100 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">
                    Oxirgi skanerlangan:
                  </p>
                  <p className="text-xl font-bold text-gray-900">
                    {lastScanned}
                  </p>
                </div>
              )}

              <div className="mt-8 px-6 py-3 bg-lime-50 rounded-xl">
                <span className="text-sm font-medium text-lime-700">
                  Band stollar: {tables.filter(Boolean).length} ta
                </span>
              </div>
            </div>

            {/* Tables Grid */}
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  Barcha Stollar
                </h3>
                <span className="text-sm text-gray-500">Bosib ozod qiling</span>
              </div>

              {tables.filter(Boolean).length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <QrCode className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-400 font-medium">
                    Hozircha band stollar yo'q
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-5 sm:grid-cols-6 gap-3">
                  {tables.map((occupied, index) => (
                    <button
                      key={index}
                      onClick={() => occupied && handleFreeTable(index + 1)}
                      className={`aspect-square rounded-xl font-bold text-base flex items-center justify-center ${
                        occupied
                          ? "bg-lime-500 text-white cursor-pointer hover:bg-lime-600"
                          : "bg-gray-100 text-gray-400 cursor-default"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantQRScanner;
