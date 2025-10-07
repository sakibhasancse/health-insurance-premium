// Protected route component
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { isAuthenticated, isLoading, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to login page with return url
      navigate("/login", { state: { from: location }, replace: true });
    } else if (!isLoading && adminOnly && !isAdmin()) {
      // Redirect to dashboard if not admin
      navigate("/dashboard", { replace: true });
    }
  }, [isLoading, isAuthenticated, adminOnly, isAdmin, navigate, location]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || (adminOnly && !isAdmin())) {
    return <LoadingSpinner text="Redirecting..." />;
  }

  return children;
};

export default ProtectedRoute;
