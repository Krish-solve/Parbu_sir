import axios from "axios";
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

import { useNavigate } from "react-router-dom";
const Update = () => {
  const [tables, setTables] = useState([]);  
  const [selectedTable, setSelectedTable] = useState(""); 
  const [formData, setFormData] = useState({});
  const [columns, setColumns] = useState([]);   
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/showtables/")  
      .then((res) => setTables(res.data))
      .catch((err) => console.log(err));
      console.log(tables)
      console.log(selectedTable)
  }, []);

  useEffect(() => {
    if (selectedTable) {
      axios
        .get(`http://127.0.0.1:8000/getcolum/?table=${selectedTable}`)
        .then((res) => {
          setColumns(res.data);
          console.log(columns)
          setFormData({}); 
        })
        .catch((err) => console.error(err));
    }
  }, [selectedTable]);

    const handleChange = (col, value) => {
    setFormData((prev) => ({
      ...prev,
      [col]: value,
    }));
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  console.log("Submitting data:", formData);

  const cleanedData = Object.fromEntries(
    Object.entries(formData).map(([key, value]) => [
      String(key),   // force keys into strings
      value === "" ? null : value,
    ])
  );

  console.log("Cleaned Data:", cleanedData);

  if (Object.keys(cleanedData).length === 0) {
    setMessage("Please fill in the form before submitting");
    return;
  }

  try {
    const res = await axios.post(
      `http://127.0.0.1:8000/postdata/?table=${selectedTable}`,
      cleanedData,
      { headers: { "Content-Type": "application/json" } }
    );
    setMessage(res.data.message);
  } catch (err) {
    console.error("Axios Error:", err.response?.data || err.message);
    setMessage("Error inserting data");
  }
};



  return (
    <div className="p-6 relative min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-black p-6">
      <div className="mb-4">
        <h1 className="text-center text-2xl font-bold text-white">Inserted Data</h1>
        <label className="block font-semibold mb-1 text-white">Select Table:</label>
        <select
          className="border p-2 w-full"
          value={selectedTable}
          onChange={(e) => setSelectedTable(e.target.value)}
        >
          <option value="">-- Choose Table --</option>
          {tables.map((t, i) => (
            <option key={i} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {columns.length > 0 && (
        <form className="space-y-4">
          {columns.map((col, i) => (
            <div key={i}>
              <label className="block font-semibold">{col.name}</label>
              <input
                type="text"
                className="border p-2 w-full"
                placeholder={`Enter ${col.name}`}
                value={formData[col.name] || ""}
                onChange={(e) =>{handleChange(col.name, e.target.value)}}
              />
            </div>
          ))}
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded"
            onClick={handleSubmit}
          >
            Insert Row
          </button>
        </form>
      )}
      {message && <p className="mt-4 font-semibold">{message}</p>}
      <div className="text-center">
         <NavLink to="/delete" > <button
            type="submit"
            className="bg-red-500 text-white px-4 py-2 ml-3  rounded hover:bg-red-700 "
          >
           Delete Records
          </button></NavLink>
      </div>

          <div className="text-center mt-10">
                          <button className="border p-2 bg-red-500 rounded-lg mx-auto cursor-pointer hover:bg-red-200"   onClick={() => navigate(-1)} >Back...</button>
                      </div>
    </div>
  );
};

export default Update;
