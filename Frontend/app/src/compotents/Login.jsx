import { useState } from "react";
import axios from "axios";
import { NavLink, useNavigate } from "react-router-dom";
import { IoEye,IoEyeOff } from "react-icons/io5";
const Login = () => {
   const [showPassword, setShowPassword] = useState(false);
  const [data, setData] = useState({ email: "", password: "" });
  const { email, password } = data;


  const navigate = useNavigate();

  const handle = (e) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      alert("Please fill all fields before continuing!");
      return;
    }
    try {
      const response = await axios.post("http://127.0.0.1:8000/login/", data);
      console.log(response.data);

      if (response.data.person === "admin" || response.data.person === "normal") {
        navigate("/main", {
          state: { person: response.data.person },
          replace: true,
        });
      } else {
        alert("You have not Signed In. Please Sign Up first.");
      }
    } catch (err) {
      alert("Check the Email and Password once again");
    }
    setData({ email: "", password: "" });
  };

  return (
    <>
     {/* <div className="absolute inset-0 bg-[url('/images/v1016-b-09.jpg')] bg-cover bg-center blur-sm"></div> */}
    <div className="flex justify-center items-center h-screen  relative">
      <div className="w-[90%] max-w-md p-6 rounded-lg bg-blue-900  text-white shadow-lg shadow-gray-800/80">
        <h1 className="text-center text-gray-900  text-3xl mb-6 font-bold">Log in</h1>

        <form className="flex flex-col space-y-4" onSubmit={submit}>
          <div className="flex flex-col text-left">
            <label className="mb-1 text-sm">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className="border rounded p-2 w-full text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="email"
              value={email}
              onChange={handle}
            />
          </div>

          <div className="flex flex-col text-left relative">
            <label className="mb-1 text-sm">Password</label>
             <input
              type={showPassword ? "text" : "password"} 
              placeholder="Enter your password"
              className="border  w-full p-2 rounded text-black focus:outline-none focus:ring-2 focus:ring-blue-500 pr-16"
              name="password"
              value={password}
              onChange={handle}
            />
             <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-[38px] text-lg text-blue-500 hover:text-blue-700"
            >
              {showPassword ? <IoEyeOff /> : <IoEye />}
            </button>
          </div>
          

          <button
            type="submit"
            className="p-2 rounded-md mt-3 bg-slate-800 hover:bg-blue-800 transition duration-300"
          >
            Login
          </button>

          <p className="text-center text-sm mt-3">
            New user?{" "}
            <NavLink
              to="/signup"
              className="underline text-green-600 hover:text-blue-600"
            >
              Sign Up
            </NavLink>
          </p>
        </form>
      </div>
    </div>
    </>
  );
};

export default Login;
