import  { useState, useEffect } from "react";
import axios from "axios";
import { Navigate } from "react-router-dom";
import { useNavigate } from "react-router-dom";
const ManageRows = () => {
    const navigate = useNavigate();
    const [tables, setTables] = useState([]);
    const [selectedTable, setSelectedTable] = useState("");
    const [rows, setRows] = useState([]);
    const [message, setMessage] = useState("");
    

    useEffect(() => {
        axios.get("http://127.0.0.1:8000/selet-table/")
            .then(res => setTables(res.data))
            .catch(err => console.error(err));
    }, []);
    useEffect(() => {
        if (selectedTable) {
            axios.get(`http://127.0.0.1:8000/rows?table=${selectedTable}`)
                .then(res => setRows(res.data))
                .catch(err => console.error(err));
        }
    }, [selectedTable]);

    // Delete row
    const handleDelete = async (idValue) => {
        try {
            const res = await axios.delete("http://127.0.0.1:8000/delete-row/", {
                params: {
                    table: selectedTable,
                    id_column: "id",  
                    value: idValue
                }
            });
            setMessage(res.data.message);
            // Refresh rows after delete
            setRows(rows.filter(row => row.id !== idValue));
        } catch (err) {
            console.error(err);
            setMessage("Error deleting row");
        }
    };

    return (
        <div className="p-6 relative min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-black ">
            <div className="text-center"><h2 className="text-white">
                Manage Rows</h2>
            </div>
            <div className="text-center">
                <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="items-center mx-auto my-5 "
            >
                <option value="">Select Table</option>
                {tables.map((t, i) => (
                    <option key={i} value={t}>
                        {t}
                    </option>
                ))}
            </select>
            </div>
            <div className="p-6">
                {rows.length > 0 ? (
                    <table className="table-auto w-full border border-gray-300 shadow-md rounded-lg">
                        <thead>
                            <tr className="bg-gray-100">
                                {Object.keys(rows[0]).map((col, i) => (
                                    <th key={i} className="border px-4 py-2 text-left text-sm text-gray-700">
                                        {col}
                                    </th>
                                ))}
                                <th className="border px-4 py-2 text-center font-semibold text-gray-700">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, idx) => (
                                <tr key={idx} className="hover:bg-gray-50">
                                    {Object.values(row).map((val, j) => (
                                        <td key={j} className="border px-4 py-2 text-gray-600">
                                            {val}
                                        </td>
                                    ))}
                                    <td className="border px-4 py-2 text-center">
                                        <button
                                            onClick={() => handleDelete(row.id)}
                                            className="bg-red-500 hover:bg-red-600 text-white px-4 py-1 rounded-lg shadow"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p className="text-gray-500 text-center mt-6">No rows found</p>
                )}
            </div>

            {message && <p style={{ marginTop: "10px", color: "green" }}>{message}</p>}
            <div className="text-center">
                <button className="border p-2 bg-red-500 rounded-lg mx-auto cursor-pointer hover:bg-red-200"  onClick={() => navigate(-1)}> Back...</button>
            </div>
        </div>
    );
};

export default ManageRows;
