// Simple diagnostic Dashboard
import React from "react";
import { useAuth } from "../contexts/AuthContext";

const DashboardSimple = () => {
  const { user } = useAuth();

  return (
    <div style={{ padding: "2rem", textAlign: "center" }}>
      <h1>Dashboard (Simple)</h1>
      <p>Welcome, {user?.name || "User"}!</p>
      <p>This is a minimal dashboard to test component loading.</p>
      <p>
        If you see this, the routing and auth context are working correctly.
      </p>
    </div>
  );
};

export default DashboardSimple;
