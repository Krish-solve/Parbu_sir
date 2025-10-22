import { Outlet } from "react-router-dom"
import Login from "./compotents/Login"
import Signup from "./compotents/Signup"
import Otp_page from "./compotents/Otp_page"
import MainPage from "./compotents/MainPage"

const App = () => {
  return (
    <div>
      {/* <Signup/> */}
      {/* <Login/> */}
      <Outlet/>
      {/* <Otp_page/> */}
      {/* <MainPage/> */}
    </div>
  )
}

export default App
