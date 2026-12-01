import {Navigate, Outlet, useLocation} from "react-router-dom";
import {useAuth} from "../context/AuthContext.jsx";

export default function RequireAuth({adminOnly =false}){
    const {isAuthenticated, isAdmin} = useAuth();
    const location = useLocation();

    if(isAuthenticated){
        return (
            <Navigate
                to="/login"
                replace
                state={{from: location}}
            />
        );
    }

    if (adminOnly && isAdmin){
        return <Navigate to="/" replace/>;
    }

    return <Outlet/>;
}