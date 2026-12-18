import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PublicOnlyRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="loading-screen">Loading...</p>;
  }

  return user ? <Navigate to="/dashboard" replace /> : <Outlet />;
};

export default PublicOnlyRoute;