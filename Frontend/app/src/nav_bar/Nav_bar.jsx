import { CgProfile } from "react-icons/cg";
import { NavLink } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
const Nav_bar = () => {
  const navigate = useNavigate();
  const [mouse, setMouse] = useState(false);
  const handleLogout = () => {
  localStorage.removeItem("authToken");
  navigate("/", { replace: true });

  useEffect(() => {
  const handlePopState = (event) => {
    // Prevent going back
    window.history.pushState(null, null, window.location.href);
  };

  window.history.pushState(null, null, window.location.href);
  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
}, []);

// bg-gradient-to-br from-sky-900 via-cyan-600 to-blue-900
};
  return (
    <div className=' h-20 border-b-2 border-gray-800  bg-blue-900 flex justify-around items-center shadow shadow-2xl mx-auto  md:w-[900px] mt-4 rounded-md' >
      <div className="text-xl text-white">
        <p>Vithram India Drawing</p>
        <span> Number Generator</span>
      </div>
      <div className=" border flex justify-center items-center bg-cyan-100 rounded hover:cursor-pointer"  onClick={()=>{
        handleLogout()
       }}  
       onMouseEnter={()=>setMouse(true)} onMouseLeave={()=>setMouse(false)} >
       <CgProfile  size="40"  className="" />
         {mouse && (
          <div className="absolute top-full mt-1 bg-white border rounded p-1 shadow ">
            <p>Log Out</p>
          </div>
        )}
      </div>
       
    </div>
  )
}

export default Nav_bar
