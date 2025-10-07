// Admin Overview Component
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../LoadingSpinner";

const AdminOverview = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setRefreshing(true);
      const response = await adminAPI.getAnalyticsOverview();
      setAnalytics(response);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      toast.error("Failed to load analytics overview");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <LoadingSpinner text="Loading analytics overview..." />
      </div>
    );
  }

  return (
    <div className="admin-overview">
      {/* Header */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>📊</span>
            Platform Overview
          </h2>
          <p>Real-time statistics and key performance indicators</p>
          <button
            onClick={fetchAnalytics}
            className="admin-btn admin-btn-secondary"
            disabled={refreshing}
            style={{ marginTop: "1rem" }}
          >
            {refreshing ? "Refreshing..." : "🔄 Refresh Data"}
          </button>
        </div>

        {analytics && (
          <>
            {/* User Statistics */}
            <div className="admin-section">
              <h3>👥 User Statistics</h3>
              <div className="admin-grid admin-grid-4">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-value">
                    {analytics.user_stats?.total_users || 0}
                  </div>
                  <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">✅</div>
                  <div className="stat-value">
                    {analytics.user_stats?.active_users || 0}
                  </div>
                  <div className="stat-label">Active Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🛡️</div>
                  <div className="stat-value">
                    {analytics.user_stats?.admin_users || 0}
                  </div>
                  <div className="stat-label">Admin Users</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🆕</div>
                  <div className="stat-value">
                    {analytics.user_stats?.recent_users || 0}
                  </div>
                  <div className="stat-label">Recent (30d)</div>
                </div>
              </div>
            </div>

            {/* Prediction Statistics */}
            <div className="admin-section">
              <h3>🔮 Prediction Statistics</h3>
              <div className="admin-grid admin-grid-4">
                <div className="stat-card">
                  <div className="stat-icon">🔮</div>
                  <div className="stat-value">
                    {analytics.prediction_stats?.total_predictions || 0}
                  </div>
                  <div className="stat-label">Total Predictions</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">💰</div>
                  <div className="stat-value">
                    {formatCurrency(
                      analytics.prediction_stats?.average_price || 0
                    )}
                  </div>
                  <div className="stat-label">Avg Premium</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📈</div>
                  <div className="stat-value">
                    {formatCurrency(analytics.prediction_stats?.max_price || 0)}
                  </div>
                  <div className="stat-label">Max Premium</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🆕</div>
                  <div className="stat-value">
                    {analytics.prediction_stats?.recent_predictions || 0}
                  </div>
                  <div className="stat-label">Recent (30d)</div>
                </div>
              </div>
            </div>

            {/* Model Usage */}
            {analytics.model_usage &&
              Object.keys(analytics.model_usage).length > 0 && (
                <div className="admin-section">
                  <h3>🤖 Model Usage</h3>
                  <div className="admin-grid admin-grid-3">
                    {Object.entries(analytics.model_usage).map(
                      ([model, count]) => (
                        <div key={model} className="stat-card">
                          <div className="stat-icon">🤖</div>
                          <div className="stat-value">{count}</div>
                          <div className="stat-label">
                            {model.replace("_", " ").toUpperCase()}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Price Distribution */}
            {analytics.price_distribution && (
              <div className="admin-section">
                <h3>💰 Premium Distribution</h3>
                <div className="admin-grid admin-grid-3">
                  {Object.entries(analytics.price_distribution).map(
                    ([range, count]) => (
                      <div key={range} className="stat-card">
                        <div className="stat-icon">💰</div>
                        <div className="stat-value">{count}</div>
                        <div className="stat-label">${range}</div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>⚡</span>
            Quick Actions
          </h2>
          <p>Common administrative tasks</p>
        </div>
        <div className="admin-grid admin-grid-3">
          <button className="admin-btn">
            <span>👥</span>
            Manage Users
          </button>
          <button className="admin-btn">
            <span>🔮</span>
            View Predictions
          </button>
          <button className="admin-btn">
            <span>📈</span>
            Analytics
          </button>
          <button className="admin-btn">
            <span>🤖</span>
            ML Models
          </button>
          <button className="admin-btn">
            <span>⚙️</span>
            Settings
          </button>
          <button className="admin-btn">
            <span>📊</span>
            Export Data
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
