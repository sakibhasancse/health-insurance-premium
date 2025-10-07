// Comprehensive Admin Dashboard
import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { toast } from "react-toastify";
import { adminAPI, mlAPI } from "../services/api";
import LoadingSpinner from "../components/LoadingSpinner";
import "./AdminDashboard.css";

// Import admin components
import AdminOverview from "../components/admin/AdminOverview";
import UserManagement from "../components/admin/UserManagement";
import PredictionManagement from "../components/admin/PredictionManagement";
import Analytics from "../components/admin/Analytics";
import ModelManagement from "../components/admin/ModelManagement";
import SystemSettings from "../components/admin/SystemSettings";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);

  // Get current tab from URL
  useEffect(() => {
    const path = location.pathname.split("/admin/")[1] || "overview";
    setActiveTab(path);
  }, [location]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    navigate(`/admin/${tab}`);
  };

  const adminTabs = [
    {
      id: "overview",
      label: "Overview",
      icon: "📊",
      description: "Platform statistics and quick insights",
    },
    {
      id: "users",
      label: "Users",
      icon: "👥",
      description: "Manage user accounts and permissions",
    },
    {
      id: "predictions",
      label: "Predictions",
      icon: "🔮",
      description: "View and manage all predictions",
    },
    {
      id: "analytics",
      label: "Analytics",
      icon: "📈",
      description: "Detailed platform analytics and trends",
    },
    {
      id: "models",
      label: "ML Models",
      icon: "🤖",
      description: "Model management and retraining",
    },
    {
      id: "settings",
      label: "Settings",
      icon: "⚙️",
      description: "System configuration and settings",
    },
  ];

  return (
    <div className="admin-dashboard">
      {/* Admin Header */}
      <div className="admin-header">
        <div className="admin-header-content">
          <h1>
            <span className="admin-icon">🛡️</span>
            Admin Dashboard
          </h1>
          <p>Comprehensive platform management and analytics</p>
        </div>
        <div className="admin-header-actions">
          <div className="admin-status">
            <span className="status-indicator active"></span>
            System Status: Operational
          </div>
        </div>
      </div>

      {/* Admin Navigation */}
      <div className="admin-nav">
        <div className="admin-tabs">
          {adminTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`admin-tab ${activeTab === tab.id ? "active" : ""}`}
              title={tab.description}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Admin Content */}
      <div className="admin-content">
        {loading ? (
          <div className="admin-loading">
            <LoadingSpinner text="Loading admin panel..." />
          </div>
        ) : (
          <Routes>
            <Route
              path="/"
              element={<Navigate to="/admin/overview" replace />}
            />
            <Route path="/overview" element={<AdminOverview />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/predictions" element={<PredictionManagement />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/models" element={<ModelManagement />} />
            <Route path="/settings" element={<SystemSettings />} />
            <Route
              path="*"
              element={<Navigate to="/admin/overview" replace />}
            />
          </Routes>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
