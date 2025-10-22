import { useState } from "react";
import axios from "axios";
import { NavLink, useNavigate } from "react-router-dom";

const Signup = () => {
  const [data, setData] = useState({
    email: "",
    password: "",
    name:"",
  });
  const [isactive,setIsactive]=useState(false)
  const navigate = useNavigate();
  const { email, password,name } = data;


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
    setIsactive(true)
    try {
      const response = await axios.post("http://127.0.0.1:8000/signup/", data);
      console.log(response.data);

      if (response.data.message === "OTP send") {
        navigate("/otp");
      } else if (response.data.message === "Email already used") {
        alert("Already signed up, please log in");
      }
    } catch {
      // alert("Fill the form properly");
      console.log("error")
    }
    setData({ email: "", password: "" ,name:""});
  };

  return (
      <>
      <div className="">
         <div className="absolute inset-0  bg-cover bg-center blur-sm"></div>
         <div className=" flex flex-col md:flex-row  justify-center items-center h-screen gap-4 relative ">
         <div className="w-[350px] ">
          <img src="../../public/images/3d-render-secure-login-password-illustration.jpg" alt="" className=" w-full rounded-lg  md:h-[340px] sm:h-[200px]" />
        </div>
      <div className="w-[90%] max-w-md p-6 rounded-lg bg-zinc-900 text-white shadow-lg shadow-blue-500/80">
        <h1 className="text-center text-3xl mb-6 font-bold">Sign Up</h1>

        <form className="flex flex-col space-y-4" onSubmit={submit}>
          <div className="flex flex-col text-left">
            <label className="mb-1 text-sm">Name</label>
            <input
              type="text"
              placeholder="Enter your name"
              className="border w-full p-2 rounded text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="name"
              value={name}
              onChange={handle}
            />
          </div>
          <div className="flex flex-col text-left">
            <label className="mb-1 text-sm">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              className="border w-full p-2 rounded text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="email"
              value={email}
              onChange={handle}
            />
          </div>

          <div className="flex flex-col text-left">
            <label className="mb-1 text-sm">Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              className="border w-full p-2 rounded text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
              name="password"
              value={password}
              onChange={handle}
            />
          </div>

       <button
      type="submit"
      className={
        isactive
          ? "flex items-center justify-center animate-spin h-10 w-10 rounded-full bg-blue-600"
          : "p-2 rounded-md mt-3 bg-blue-600 hover:bg-blue-800 transition duration-300 w-full text-white"
      }
      // onClick={() => } 
    >
      {isactive ? "" : "Sign Up"}
    </button>
        </form>
        <p className="text-center mt-3" >Back to <span className=" underline text-blue-500 hover:text-blue-700 transition duration-300 cursor-pointer" > <NavLink to="/" >Log On</NavLink></span></p>
      </div>
    </div>
      </div>
      </>
  );
};

export default Signup;
