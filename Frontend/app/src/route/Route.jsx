
import { createBrowserRouter } from 'react-router-dom'
import Login from "../compotents/Login";
import Signup from "../compotents/Signup";
import MainPage from "../compotents/MainPage";
import App from "../App";
import Otp_page from '../compotents/Otp_page';
import Update from '../compotents/Update';
import Delete from '../compotents/Delete';
const Router= createBrowserRouter([
    {
        path:"/",
        element:<App/>,
        children:[
            {index:true,element:<Login />},
            {path:"/signup",element:<Signup/>},
            {path:"/Main",element:<MainPage/>},
            {path:"/otp",element:<Otp_page/>},
            {path:"/update",element:<Update/>},
            {path:"/delete",element:<Delete/>}
        ]
    }
])
export default Router