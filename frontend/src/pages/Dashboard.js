// User Dashboard with statistics and quick actions
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { predictionsAPI } from "../services/api";
import { toast } from "react-toastify";
import LoadingSpinner from "../components/LoadingSpinner";
import "./Dashboard.css";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentPredictions, setRecentPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch user statistics
      const statsResponse = await predictionsAPI.getUserStats();
      setStats(statsResponse);

      // Fetch recent predictions
      const historyResponse = await predictionsAPI.getHistory(1, 5);
      setRecentPredictions(historyResponse.predictions || []);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const getRiskLevel = (premium) => {
    if (premium < 5000) return { level: "Low", color: "#28a745" };
    if (premium < 15000) return { level: "Medium", color: "#ffc107" };
    if (premium < 25000) return { level: "High", color: "#fd7e14" };
    return { level: "Very High", color: "#dc3545" };
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <LoadingSpinner text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Welcome Section */}
      <div className="welcome-section">
        <div className="welcome-content">
          <h1>
            {getGreeting()}, {user?.name}!
          </h1>
          <p>Welcome to your health insurance dashboard</p>
        </div>
        <div className="quick-actions">
          <Link to="/predict" className="action-btn primary">
            <span className="icon">📊</span>
            New Prediction
          </Link>
          <Link to="/history" className="action-btn secondary">
            <span className="icon">📋</span>
            View History
          </Link>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>Total Predictions</h3>
            <div className="stat-value">{stats?.total_predictions || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Average Premium</h3>
            <div className="stat-value">
              {stats?.average_price
                ? formatCurrency(stats.average_price)
                : "N/A"}
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📅</div>
          <div className="stat-content">
            <h3>Last Prediction</h3>
            <div className="stat-value">
              {stats?.latest_prediction
                ? formatDate(stats.latest_prediction)
                : "None"}
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⭐</div>
          <div className="stat-content">
            <h3>Risk Level</h3>
            <div
              className="stat-value"
              style={{
                color: stats?.average_price
                  ? getRiskLevel(stats.average_price).color
                  : "#6c757d",
              }}
            >
              {stats?.average_price
                ? getRiskLevel(stats.average_price).level
                : "Unknown"}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Predictions */}
      <div className="recent-predictions">
        <div className="section-header">
          <h2>Recent Predictions</h2>
          {recentPredictions.length > 0 && (
            <Link to="/history" className="view-all-link">
              View All →
            </Link>
          )}
        </div>

        {recentPredictions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No predictions yet</h3>
            <p>
              Get started by creating your first health insurance premium
              prediction
            </p>
            <Link to="/predict" className="action-btn primary">
              Create Prediction
            </Link>
          </div>
        ) : (
          <div className="predictions-list">
            {recentPredictions.map((prediction) => (
              <div key={prediction.id} className="prediction-item">
                <div className="prediction-info">
                  <div className="prediction-header">
                    <span className="prediction-date">
                      {formatDate(prediction.created_at)}
                    </span>
                    <span className="model-badge">{prediction.model_type}</span>
                  </div>
                  <div className="prediction-details">
                    <div className="premium-amount">
                      {formatCurrency(prediction.predicted_price)}
                    </div>
                    <div className="prediction-meta">
                      Age: {prediction.input_data.age} • BMI:{" "}
                      {prediction.input_data.bmi} •
                      {prediction.input_data.smoker === "yes"
                        ? "Smoker"
                        : "Non-smoker"}
                    </div>
                  </div>
                </div>
                <div className="prediction-actions">
                  <Link
                    to={`/prediction/${prediction.id}`}
                    className="view-btn"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Health Tips */}
      <div className="health-tips">
        <h2>Health Tips</h2>
        <div className="tips-grid">
          <div className="tip-card">
            <div className="tip-icon">🚭</div>
            <h3>Quit Smoking</h3>
            <p>
              Smoking significantly increases insurance premiums. Quitting can
              reduce your costs by up to 50%.
            </p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🏃‍♂️</div>
            <h3>Stay Active</h3>
            <p>
              Regular exercise helps maintain a healthy BMI and reduces health
              risks, leading to lower premiums.
            </p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🥗</div>
            <h3>Healthy Diet</h3>
            <p>
              A balanced diet helps control weight and blood pressure,
              positively affecting your insurance costs.
            </p>
          </div>
          <div className="tip-card">
            <div className="tip-icon">🩺</div>
            <h3>Regular Checkups</h3>
            <p>
              Preventive care and early detection of health issues can help
              maintain lower insurance premiums.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="quick-links">
        <h2>Quick Actions</h2>
        <div className="links-grid">
          <Link to="/predict" className="link-card">
            <div className="link-icon">📊</div>
            <h3>New Prediction</h3>
            <p>Generate a new insurance premium estimate</p>
          </Link>
          <Link to="/history" className="link-card">
            <div className="link-icon">📋</div>
            <h3>Prediction History</h3>
            <p>View all your past predictions</p>
          </Link>
          <Link to="/health-risk" className="link-card">
            <div className="link-icon">❤️</div>
            <h3>Health Risk Assessment</h3>
            <p>Evaluate your health risk factors</p>
          </Link>
          <Link to="/profile" className="link-card">
            <div className="link-icon">👤</div>
            <h3>Profile Settings</h3>
            <p>Update your personal information</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
