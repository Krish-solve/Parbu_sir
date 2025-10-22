import axios from "axios";
import { useState } from "react";
import { Form, NavLink, useNavigate } from "react-router-dom";

export default function Otp_page() {
  const [otp, setOtp] = useState(Array(6).fill(""));
  let navigate=useNavigate()
  const handleChange = (element, index) => {
    if (isNaN(element.value)) return; // Only numbers allowed

    let newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    if (element.value !== "" && element.nextSibling) {
      element.nextSibling.focus();
    }

  };
  const submit = async () => {
    const otpString = Array.isArray(otp) ? otp.join("") : String(otp);
  try {
    const response = await axios.post("http://127.0.0.1:8000/otp/", { otp: otpString });
    console.log("Response:", response.data);
    if (response.data.message==="successfully") {   
      navigate("/Main");
    } else {
        alert("Check the OTP");
    }
    } catch (error) {
    console.error("Error verifying OTP:", error.response?.data || error.message);
    alert("OTP verification failed!");
  }
};

     
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <h2 className="text-xl font-semibold mb-4">Verification Code</h2>
      
      {/* OTP boxes */}
      <div className="flex space-x-2 mb-4">
        {otp.map((data, index) => (
         <>
             <input
            key={index}
            type="text"
            maxLength="1"
            value={otp[index]}
            onChange={(e) => handleChange(e.target, index)}
            className="w-12 h-12 text-center border border-gray-400 rounded-md text-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
         </>
        ))}
      </div>

      <button
        onClick={() => {submit()}}
        className="px-6 py-2 bg-green-500 text-white rounded-lg shadow-md hover:bg-green-600"
      >
        Verify
      </button>
      <p>Back to <NavLink to="/signup" className='underline' >Sign Up</NavLink></p>
    </div>
  );
}
