import { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, NavLink } from "react-router-dom";
import Nav_bar from "../nav_bar/Nav_bar";

const MainPage = () => {
  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState("");
  const [sizes, setSizes] = useState([]);
  const [selectedSize, setSelectedSize] = useState("");
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState("");
  const [rowData, setRowData] = useState(null);
  const [result, setResult] = useState(false);

  const location = useLocation();
  const { person } = location.state || {};

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/tables")
      .then((res) => setTables(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedTable) {
      axios
        .get("http://127.0.0.1:8000/sizes", { params: { table: selectedTable } })
        .then((res) => setSizes(res.data))
        .catch((err) => console.error(err));
    }
  }, [selectedTable]);

  useEffect(() => {
    if (selectedTable) {
      axios
        .get("http://127.0.0.1:8000/items", { params: { table: selectedTable } })
        .then((res) => setItems(res.data))
        .catch((err) => console.error(err));
    }
  }, [selectedTable]);

  useEffect(() => {
    if (selectedTable && selectedSize && selectedItem) {
      axios
        .get("http://127.0.0.1:8000/size-data", {
          params: { table: selectedTable, size: selectedSize, item: selectedItem },
        })
        .then((res) => {
          setRowData(res.data);
          console.log(res.data);
        })
        .catch((err) => console.error(err));
    }
  }, [selectedSize, selectedItem]);

  return (
    <>
      <Nav_bar />
      <div className="relative min-h-screen text-white p-6">
        <h2 className="text-3xl font-bold text-center mb-8 text-blue-800 font-bold text-xl">📊 <span className="underline">Select Your Data</span></h2>
        <div className="max-w-4xl mx-auto border-2 border-blue-800  rounded-xl shadow-xl p-8 space-y-8 shadow-lg shadow-cyan-900/50">
          {/* Form Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Family */}
            <div
              className={
                !selectedTable
                  ? "md:col-span-3 flex justify-center" // full width, centered if only Family exists
                  : "md:col-span-1" // normal when others exist
              }
            >
              <div className="w-full md:w-auto">
                <label className="block text-sm font-semibold text-black text-center mb-1">Family</label>
                <select
                  className="w-full p-3 rounded-lg bg-gray-400 text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={selectedTable}
                  onChange={(e) => {
                    setSelectedTable(e.target.value);
                    setSelectedSize("");
                    setSelectedItem("");
                    setRowData(null);
                  }}
                >
                  <option value="">Select Family</option>
                  {tables.map((t, i) => (
                    <option key={i} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {/* Size → only show if Family is chosen */}
            {selectedTable && (
              <div>
                <label className="block text-sm font-semibold mb-1 text-black text-center">Size</label>
                <select
                  className="w-full p-3 rounded-lg bg-gray-400 text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={selectedSize}
                  onChange={(e) => {
                    setSelectedSize(e.target.value);
                    setSelectedItem("");
                  }}
                >
                  <option value="">Select Size</option>
                  {sizes.map((s, i) => (
                    <option key={i} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Item → only show if Size is chosen */}
            {selectedSize && (
              <div>
                <label className="block text-sm font-semibold mb-1 text-black text-center">Item</label>
                <select
                  className="w-full p-3 rounded-lg bg-gray-400 text-black focus:outline-none focus:ring-2 focus:ring-purple-500"
                  value={selectedItem}
                  onChange={(e) => setSelectedItem(e.target.value)}
                >
                  <option value="">Select Item</option>
                  {items.map((it, i) => (
                    <option key={i} value={it}>
                      {it}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          {
            selectedItem && (
            <div className="text-center">
            <button
              className="mt-4 px-8 py-3 bg-purple-600 rounded-lg shadow-lg hover:bg-purple-700 transition "
              onClick={() => setResult(true)}
            >
              Show Result
            </button>
          </div>
            )
          }
          {/* Result Section */}
          {rowData && result && (
            <div className="text-black border-4 border-blue-900 shadow-lg  p-6 rounded-lg shadow-lg space-y-4">
              <h3 className="text-2xl font-bold underline text-center">Result</h3>
              <p><span className="font-semibold">Item:</span> {rowData.item}</p>
              <p><span className="font-semibold">Size:</span> {rowData.size}</p>
              <p><span className="font-semibold">Value:</span> {rowData.value}</p>
              <p><span className="font-semibold">Item Code:</span> {rowData.itemcode}</p>
              <div className="flex justify-center gap-8 mt-4">
                <img src="" alt="Image Placeholder" className="w-40 h-40 bg-gray-600 rounded-lg shadow-md" />
                <img src="" alt="3D Image Placeholder" className="w-40 h-40 bg-gray-600 rounded-lg shadow-md" />
              </div>
            </div>
          )}

          {/* Admin Update Button */}
          {person === "admin" && (
            <div className="text-center">
              <NavLink
                to="/update"
                className="inline-block px-6 py-3 bg-blue-500 rounded-lg shadow-lg hover:bg-blue-600 transition"
              >
                Update Data
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default MainPage;
