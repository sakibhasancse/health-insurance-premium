// Prediction History page with search, filter, and pagination
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { predictionsAPI } from "../services/api";
import { toast } from "react-toastify";
import LoadingSpinner from "../components/LoadingSpinner";
import "./History.css";

const History = () => {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date_desc");
  const [filterModel, setFilterModel] = useState("");
  const [dateRange, setDateRange] = useState("");

  const pageSize = 10;

  const fetchPredictions = useCallback(async () => {
    try {
      setLoading(true);

      const response = await predictionsAPI.getHistory(currentPage, pageSize);

      // Apply client-side filtering (in a real app, this would be server-side)
      let filteredPredictions = response.predictions || [];

      if (searchTerm) {
        filteredPredictions = filteredPredictions.filter(
          (prediction) =>
            prediction.id.toString().includes(searchTerm) ||
            prediction.model_type
              .toLowerCase()
              .includes(searchTerm.toLowerCase())
        );
      }

      if (filterModel) {
        filteredPredictions = filteredPredictions.filter(
          (prediction) => prediction.model_type === filterModel
        );
      }

      if (dateRange) {
        const today = new Date();
        const filterDate = new Date();

        switch (dateRange) {
          case "7days":
            filterDate.setDate(today.getDate() - 7);
            break;
          case "30days":
            filterDate.setDate(today.getDate() - 30);
            break;
          case "90days":
            filterDate.setDate(today.getDate() - 90);
            break;
          default:
            filterDate.setFullYear(1970);
        }

        filteredPredictions = filteredPredictions.filter(
          (prediction) => new Date(prediction.created_at) >= filterDate
        );
      }

      // Apply sorting
      filteredPredictions.sort((a, b) => {
        switch (sortBy) {
          case "date_asc":
            return new Date(a.created_at) - new Date(b.created_at);
          case "date_desc":
            return new Date(b.created_at) - new Date(a.created_at);
          case "premium_asc":
            return a.predicted_price - b.predicted_price;
          case "premium_desc":
            return b.predicted_price - a.predicted_price;
          default:
            return new Date(b.created_at) - new Date(a.created_at);
        }
      });

      setPredictions(filteredPredictions);
      setTotalCount(response.total || filteredPredictions.length);
      setTotalPages(
        Math.ceil((response.total || filteredPredictions.length) / pageSize)
      );
    } catch (error) {
      console.error("Failed to fetch predictions:", error);
      toast.error("Failed to load prediction history");
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, filterModel, dateRange, sortBy]);

  useEffect(() => {
    fetchPredictions();
  }, [fetchPredictions]);

  useEffect(() => {
    // Reset to first page when search/filter changes
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [searchTerm, currentPage]);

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
    if (premium < 5000) return { level: "Low", color: "#28a745" };
    if (premium < 15000) return { level: "Medium", color: "#ffc107" };
    if (premium < 25000) return { level: "High", color: "#fd7e14" };
    return { level: "Very High", color: "#dc3545" };
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSortBy("date_desc");
    setFilterModel("");
    setDateRange("");
    setCurrentPage(1);
  };

  const exportToCsv = () => {
    const csvContent = [
      ["Date", "Premium", "Model", "Age", "BMI", "Smoker", "Region"],
      ...predictions.map((p) => [
        formatDate(p.created_at),
        p.predicted_price,
        p.model_type,
        p.input_data.age,
        p.input_data.bmi,
        p.input_data.smoker,
        p.input_data.region,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prediction_history_${
      new Date().toISOString().split("T")[0]
    }.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="history-container">
      {/* Header */}
      <div className="history-header">
        <div className="header-content">
          <h1>Prediction History</h1>
          <p>View and analyze all your past insurance premium predictions</p>
        </div>
        <div className="header-actions">
          <button
            onClick={exportToCsv}
            className="btn btn-outline"
            disabled={predictions.length === 0}
          >
            📥 Export CSV
          </button>
          <Link to="/predict" className="btn btn-primary">
            ➕ New Prediction
          </Link>
          <Link to="/dashboard" className="btn btn-primary">
            Dashboard
          </Link>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="filters-section">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by ID or model type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filters-row">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="premium_desc">Highest Premium</option>
            <option value="premium_asc">Lowest Premium</option>
          </select>

          <select
            value={filterModel}
            onChange={(e) => setFilterModel(e.target.value)}
            className="filter-select"
          >
            <option value="">All Models</option>
            <option value="random_forest">Random Forest</option>
            <option value="xgboost">XGBoost</option>
          </select>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="filter-select"
          >
            <option value="">All Time</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>

          <button onClick={clearFilters} className="btn btn-outline">
            Clear Filters
          </button>
        </div>
      </div>

      {/* Results Summary */}
      <div className="results-summary">
        <span className="results-count">
          Showing {predictions.length} of {totalCount} predictions
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div className="loading-container">
          <LoadingSpinner text="Loading prediction history..." />
        </div>
      ) : predictions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>No predictions found</h3>
          <p>
            {searchTerm || filterModel || dateRange
              ? "Try adjusting your search criteria or filters"
              : "Get started by creating your first prediction"}
          </p>
          {!searchTerm && !filterModel && !dateRange && (
            <Link to="/predict" className="btn btn-primary">
              Create Your First Prediction
            </Link>
          )}
        </div>
      ) : (
        <>
          {/* Predictions List */}
          <div className="predictions-grid">
            {predictions.map((prediction) => {
              const riskInfo = getRiskLevel(prediction.predicted_price);
              return (
                <div key={prediction.id} className="prediction-card">
                  <div className="prediction-header">
                    <div className="prediction-id">ID: {prediction.id}</div>
                    <div className="prediction-date">
                      {formatDate(prediction.created_at)}
                    </div>
                  </div>

                  <div className="prediction-content">
                    <div className="premium-section">
                      <div className="premium-amount">
                        {formatCurrency(prediction.predicted_price)}
                      </div>
                      <div
                        className="risk-badge"
                        style={{ backgroundColor: riskInfo.color }}
                      >
                        {riskInfo.level} Risk
                      </div>
                    </div>

                    <div className="prediction-details">
                      <div className="detail-row">
                        <span className="label">Model:</span>
                        <span className="value model-badge">
                          {prediction.model_type}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Age:</span>
                        <span className="value">
                          {prediction.input_data.age} years
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">BMI:</span>
                        <span className="value">
                          {prediction.input_data.bmi}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Smoker:</span>
                        <span className="value">
                          {prediction.input_data.smoker}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Region:</span>
                        <span className="value">
                          {prediction.input_data.region}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="prediction-actions">
                    <Link
                      to={`/prediction/${prediction.id}`}
                      className="btn btn-primary"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="pagination-btn"
              >
                ← Previous
              </button>

              <div className="pagination-numbers">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`pagination-number ${
                        currentPage === pageNum ? "active" : ""
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="pagination-btn"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default History;
