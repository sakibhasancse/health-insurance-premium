// Prediction Management Component
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../LoadingSpinner";
import { Link } from "react-router-dom";

const PredictionManagement = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    userId: "",
    modelType: "",
  });

  const fetchPredictions = async (page = 1, appliedFilters = {}) => {
    try {
      setLoading(page === 1);
      const response = await adminAPI.getAllPredictions(
        page,
        20,
        appliedFilters
      );
      setPredictions(response.predictions || []);
      setPagination(response.pagination || {});
    } catch (error) {
      console.error("Failed to fetch predictions:", error);
      toast.error("Failed to load predictions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPredictions(currentPage, filters);
  }, [currentPage, filters]);

  const handleFilterChange = (filterName, value) => {
    const newFilters = { ...filters, [filterName]: value };
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({ userId: "", modelType: "" });
    setCurrentPage(1);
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
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getRiskLevel = (premium) => {
    if (premium < 5000) return { level: "Low", color: "#48bb78" };
    if (premium < 15000) return { level: "Medium", color: "#ed8936" };
    if (premium < 25000) return { level: "High", color: "#f56565" };
    return { level: "Very High", color: "#e53e3e" };
  };

  const getModelBadgeColor = (model) => {
    switch (model) {
      case "neural_network":
        return "#667eea";
      case "random_forest":
        return "#48bb78";
      case "xgboost":
        return "#ed8936";
      default:
        return "#718096";
    }
  };

  const exportToCSV = () => {
    const csvContent = [
      [
        "ID",
        "User",
        "Email",
        "Model",
        "Premium",
        "Age",
        "BMI",
        "Smoker",
        "Region",
        "Date",
      ],
      ...predictions.map((p) => [
        p.id,
        p.user?.name || "N/A",
        p.user?.email || "N/A",
        p.model_used,
        p.predicted_price,
        p.input_data?.age || "N/A",
        p.input_data?.bmi || "N/A",
        p.input_data?.smoker || "N/A",
        p.input_data?.region || "N/A",
        formatDate(p.created_at),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin_predictions_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Predictions exported successfully");
  };

  return (
    <div className="prediction-management">
      {/* Header */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>🔮</span>
            Prediction Management
          </h2>
          <p>View and manage all insurance premium predictions</p>
        </div>

        {/* Filters and Actions */}
        <div className="admin-section">
          <div className="filter-controls">
            <div className="admin-grid admin-grid-3">
              <div className="admin-form-group">
                <label htmlFor="userIdFilter">Filter by User ID</label>
                <input
                  id="userIdFilter"
                  type="number"
                  placeholder="Enter user ID..."
                  value={filters.userId}
                  onChange={(e) => handleFilterChange("userId", e.target.value)}
                  className="admin-input"
                />
              </div>
              <div className="admin-form-group">
                <label htmlFor="modelFilter">Filter by Model</label>
                <select
                  id="modelFilter"
                  value={filters.modelType}
                  onChange={(e) =>
                    handleFilterChange("modelType", e.target.value)
                  }
                  className="admin-input"
                >
                  <option value="">All Models</option>
                  <option value="neural_network">Neural Network</option>
                  <option value="random_forest">Random Forest</option>
                  <option value="xgboost">XGBoost</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label>&nbsp;</label>
                <div className="action-buttons">
                  <button
                    onClick={clearFilters}
                    className="admin-btn admin-btn-secondary"
                  >
                    Clear Filters
                  </button>
                  <button onClick={exportToCSV} className="admin-btn">
                    📥 Export CSV
                  </button>
                  <Link to="/dashboard" className="btn btn-primary">
                    Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Predictions Table */}
        {loading ? (
          <div className="admin-loading">
            <LoadingSpinner text="Loading predictions..." />
          </div>
        ) : (
          <>
            <div className="table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>User</th>
                    <th>Model</th>
                    <th>Premium</th>
                    <th>Risk Level</th>
                    <th>Profile</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.map((prediction) => {
                    const riskInfo = getRiskLevel(prediction.predicted_price);
                    return (
                      <tr key={prediction.id}>
                        <td>#{prediction.id}</td>
                        <td>
                          <div className="user-info">
                            <div className="user-details">
                              <div className="user-name">
                                {prediction.user?.name || "Unknown"}
                              </div>
                              <div className="user-email">
                                {prediction.user?.email || "N/A"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className="model-badge"
                            style={{
                              backgroundColor: getModelBadgeColor(
                                prediction.model_used
                              ),
                              color: "white",
                              padding: "0.25rem 0.5rem",
                              borderRadius: "12px",
                              fontSize: "0.8rem",
                              fontWeight: "500",
                            }}
                          >
                            {prediction.model_used
                              ?.replace("_", " ")
                              .toUpperCase() || "UNKNOWN"}
                          </span>
                        </td>
                        <td className="premium-amount">
                          {formatCurrency(prediction.predicted_price)}
                        </td>
                        <td>
                          <span
                            className="risk-badge"
                            style={{
                              backgroundColor: riskInfo.color,
                              color: "white",
                              padding: "0.25rem 0.5rem",
                              borderRadius: "12px",
                              fontSize: "0.8rem",
                              fontWeight: "500",
                            }}
                          >
                            {riskInfo.level}
                          </span>
                        </td>
                        <td>
                          <div className="profile-summary">
                            <div className="profile-item">
                              Age: {prediction.input_data?.age || "N/A"}
                            </div>
                            <div className="profile-item">
                              BMI: {prediction.input_data?.bmi || "N/A"}
                            </div>
                            <div className="profile-item">
                              Smoker: {prediction.input_data?.smoker || "N/A"}
                            </div>
                          </div>
                        </td>
                        <td>{formatDate(prediction.created_at)}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="admin-btn admin-btn-secondary"
                              style={{ padding: "0.5rem" }}
                              title="View Details"
                            >
                              👁️
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary Statistics */}
            <div className="predictions-summary">
              <div className="admin-grid admin-grid-4">
                <div className="summary-stat">
                  <div className="stat-value">{predictions.length}</div>
                  <div className="stat-label">Showing</div>
                </div>
                <div className="summary-stat">
                  <div className="stat-value">{pagination.total || 0}</div>
                  <div className="stat-label">Total Predictions</div>
                </div>
                <div className="summary-stat">
                  <div className="stat-value">
                    {predictions.length > 0
                      ? formatCurrency(
                          predictions.reduce(
                            (sum, p) => sum + p.predicted_price,
                            0
                          ) / predictions.length
                        )
                      : "$0"}
                  </div>
                  <div className="stat-label">Avg Premium (Page)</div>
                </div>
                <div className="summary-stat">
                  <div className="stat-value">
                    {predictions.length > 0
                      ? formatCurrency(
                          Math.max(...predictions.map((p) => p.predicted_price))
                        )
                      : "$0"}
                  </div>
                  <div className="stat-label">Max Premium (Page)</div>
                </div>
              </div>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination-container">
                <div className="pagination-info">
                  Showing {predictions.length} of {pagination.total} predictions
                </div>
                <div className="pagination-controls">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="admin-btn admin-btn-secondary"
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {pagination.pages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                    className="admin-btn admin-btn-secondary"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <style jsx>{`
        .filter-controls {
          margin-bottom: 1.5rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-details {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .user-name {
          font-weight: 500;
          color: #2d3748;
          font-size: 0.9rem;
        }

        .user-email {
          font-size: 0.8rem;
          color: #718096;
        }

        .premium-amount {
          font-weight: 600;
          color: #2d3748;
        }

        .profile-summary {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .profile-item {
          font-size: 0.8rem;
          color: #718096;
        }

        .table-container {
          overflow-x: auto;
          margin-bottom: 1.5rem;
        }

        .predictions-summary {
          margin: 1.5rem 0;
          padding: 1rem;
          background: #f7fafc;
          border-radius: 8px;
        }

        .summary-stat {
          text-align: center;
          padding: 0.75rem;
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .summary-stat .stat-value {
          font-size: 1.25rem;
          font-weight: bold;
          color: #2d3748;
          margin-bottom: 0.25rem;
        }

        .summary-stat .stat-label {
          font-size: 0.8rem;
          color: #718096;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .pagination-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid #e2e8f0;
        }

        .pagination-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .page-info {
          color: #718096;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .admin-grid-3 {
            grid-template-columns: 1fr;
          }

          .table-container {
            font-size: 0.85rem;
          }

          .pagination-container {
            flex-direction: column;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default PredictionManagement;
