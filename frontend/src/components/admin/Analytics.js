// Analytics Component
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { adminAPI } from "../../services/api";
import LoadingSpinner from "../LoadingSpinner";

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState(30);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [analyticsResponse, trendsResponse] = await Promise.all([
        adminAPI.getAnalyticsOverview(),
        adminAPI.getAnalyticsTrends(selectedPeriod),
      ]);
      setAnalytics(analyticsResponse);
      setTrends(trendsResponse);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      toast.error("Failed to load analytics data");
    } finally {
      setLoading(false);
    }
  };

  const fetchTrends = async (days) => {
    try {
      setTrendsLoading(true);
      const trendsResponse = await adminAPI.getAnalyticsTrends(days);
      setTrends(trendsResponse);
    } catch (error) {
      console.error("Failed to fetch trends:", error);
      toast.error("Failed to load trends data");
    } finally {
      setTrendsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    if (selectedPeriod) {
      fetchTrends(selectedPeriod);
    }
  }, [selectedPeriod]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateGrowthRate = (data) => {
    if (!data || data.length < 2) return 0;
    const recent = data.slice(-7).reduce((sum, item) => sum + item.count, 0);
    const previous = data
      .slice(-14, -7)
      .reduce((sum, item) => sum + item.count, 0);
    if (previous === 0) return recent > 0 ? 100 : 0;
    return ((recent - previous) / previous) * 100;
  };

  const getTopRegions = () => {
    if (!analytics?.prediction_stats) return [];
    // This would normally come from the backend, but we'll simulate it
    return [
      { region: "Northeast", count: Math.floor(Math.random() * 100) + 50 },
      { region: "Southeast", count: Math.floor(Math.random() * 100) + 30 },
      { region: "Southwest", count: Math.floor(Math.random() * 100) + 20 },
      { region: "Northwest", count: Math.floor(Math.random() * 100) + 10 },
    ].sort((a, b) => b.count - a.count);
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <LoadingSpinner text="Loading analytics..." />
      </div>
    );
  }

  const predictionGrowth = trends
    ? calculateGrowthRate(trends.predictions_trend)
    : 0;
  const userGrowth = trends
    ? calculateGrowthRate(trends.registrations_trend)
    : 0;
  const topRegions = getTopRegions();

  return (
    <div className="analytics">
      {/* Header */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>📈</span>
            Platform Analytics
          </h2>
          <p>Detailed insights and trends for platform performance</p>
        </div>

        {/* Period Selection */}
        <div className="admin-section">
          <div className="period-selector">
            <label htmlFor="periodSelect">Analysis Period:</label>
            <select
              id="periodSelect"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(parseInt(e.target.value))}
              className="admin-input"
              style={{
                width: "auto",
                display: "inline-block",
                marginLeft: "0.5rem",
              }}
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last year</option>
            </select>
            <button
              onClick={() => fetchTrends(selectedPeriod)}
              className="admin-btn admin-btn-secondary"
              disabled={trendsLoading}
              style={{ marginLeft: "1rem" }}
            >
              {trendsLoading ? "Refreshing..." : "🔄 Refresh"}
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="admin-section">
          <h3>📊 Key Performance Indicators</h3>
          <div className="admin-grid admin-grid-4">
            <div className="metric-card">
              <div className="metric-icon">👥</div>
              <div className="metric-value">
                {analytics?.user_stats?.total_users || 0}
              </div>
              <div className="metric-label">Total Users</div>
              <div
                className={`metric-change ${
                  userGrowth >= 0 ? "positive" : "negative"
                }`}
              >
                {userGrowth >= 0 ? "↗️" : "↘️"}{" "}
                {Math.abs(userGrowth).toFixed(1)}%
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">🔮</div>
              <div className="metric-value">
                {analytics?.prediction_stats?.total_predictions || 0}
              </div>
              <div className="metric-label">Total Predictions</div>
              <div
                className={`metric-change ${
                  predictionGrowth >= 0 ? "positive" : "negative"
                }`}
              >
                {predictionGrowth >= 0 ? "↗️" : "↘️"}{" "}
                {Math.abs(predictionGrowth).toFixed(1)}%
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">💰</div>
              <div className="metric-value">
                {formatCurrency(
                  analytics?.prediction_stats?.average_price || 0
                )}
              </div>
              <div className="metric-label">Avg Premium</div>
              <div className="metric-change neutral">📊 Current Period</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">✅</div>
              <div className="metric-value">
                {analytics?.user_stats?.active_users || 0}
              </div>
              <div className="metric-label">Active Users</div>
              <div className="metric-change positive">
                {(
                  ((analytics?.user_stats?.active_users || 0) /
                    (analytics?.user_stats?.total_users || 1)) *
                  100
                ).toFixed(1)}
                % Active
              </div>
            </div>
          </div>
        </div>

        {/* Trend Charts */}
        <div className="admin-section">
          <h3>📈 Trends ({selectedPeriod} days)</h3>
          {trendsLoading ? (
            <div className="trend-loading">
              <LoadingSpinner text="Loading trends..." />
            </div>
          ) : (
            <div className="admin-grid admin-grid-2">
              {/* Predictions Trend */}
              <div className="chart-container">
                <h4>🔮 Daily Predictions</h4>
                <div className="simple-chart">
                  {trends?.predictions_trend?.slice(-14).map((item, index) => (
                    <div key={index} className="chart-bar">
                      <div
                        className="bar"
                        style={{
                          height: `${Math.max(
                            (item.count /
                              Math.max(
                                ...trends.predictions_trend.map((t) => t.count)
                              )) *
                              100,
                            5
                          )}%`,
                          background:
                            "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        }}
                      ></div>
                      <div className="bar-label">
                        {new Date(item.date).getDate()}
                      </div>
                      <div className="bar-value">{item.count}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Registrations Trend */}
              <div className="chart-container">
                <h4>👥 Daily Registrations</h4>
                <div className="simple-chart">
                  {trends?.registrations_trend
                    ?.slice(-14)
                    .map((item, index) => (
                      <div key={index} className="chart-bar">
                        <div
                          className="bar"
                          style={{
                            height: `${Math.max(
                              (item.count /
                                Math.max(
                                  ...trends.registrations_trend.map(
                                    (t) => t.count
                                  )
                                )) *
                                100,
                              5
                            )}%`,
                            background:
                              "linear-gradient(135deg, #48bb78 0%, #38a169 100%)",
                          }}
                        ></div>
                        <div className="bar-label">
                          {new Date(item.date).getDate()}
                        </div>
                        <div className="bar-value">{item.count}</div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Detailed Breakdowns */}
        <div className="admin-section">
          <h3>🔍 Detailed Breakdowns</h3>
          <div className="admin-grid admin-grid-3">
            {/* Model Usage */}
            <div className="breakdown-card">
              <h4>🤖 Model Usage</h4>
              <div className="breakdown-list">
                {analytics?.model_usage ? (
                  Object.entries(analytics.model_usage).map(
                    ([model, count]) => (
                      <div key={model} className="breakdown-item">
                        <span className="breakdown-label">
                          {model.replace("_", " ").toUpperCase()}
                        </span>
                        <span className="breakdown-value">{count}</span>
                        <div className="breakdown-bar">
                          <div
                            className="breakdown-fill"
                            style={{
                              width: `${
                                (count /
                                  Math.max(
                                    ...Object.values(analytics.model_usage)
                                  )) *
                                100
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <div className="no-data">No data available</div>
                )}
              </div>
            </div>

            {/* Price Distribution */}
            <div className="breakdown-card">
              <h4>💰 Price Distribution</h4>
              <div className="breakdown-list">
                {analytics?.price_distribution ? (
                  Object.entries(analytics.price_distribution).map(
                    ([range, count]) => (
                      <div key={range} className="breakdown-item">
                        <span className="breakdown-label">${range}</span>
                        <span className="breakdown-value">{count}</span>
                        <div className="breakdown-bar">
                          <div
                            className="breakdown-fill"
                            style={{
                              width: `${
                                (count /
                                  Math.max(
                                    ...Object.values(
                                      analytics.price_distribution
                                    )
                                  )) *
                                100
                              }%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <div className="no-data">No data available</div>
                )}
              </div>
            </div>

            {/* Top Regions */}
            <div className="breakdown-card">
              <h4>🌎 Top Regions</h4>
              <div className="breakdown-list">
                {topRegions.map((region) => (
                  <div key={region.region} className="breakdown-item">
                    <span className="breakdown-label">{region.region}</span>
                    <span className="breakdown-value">{region.count}</span>
                    <div className="breakdown-bar">
                      <div
                        className="breakdown-fill"
                        style={{
                          width: `${
                            (region.count / topRegions[0].count) * 100
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .period-selector {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .metric-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          text-align: center;
          position: relative;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .metric-icon {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .metric-value {
          font-size: 2rem;
          font-weight: bold;
          color: #2d3748;
          margin-bottom: 0.25rem;
        }

        .metric-label {
          color: #718096;
          font-size: 0.9rem;
          margin-bottom: 0.5rem;
        }

        .metric-change {
          font-size: 0.8rem;
          font-weight: 500;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          display: inline-block;
        }

        .metric-change.positive {
          background: rgba(72, 187, 120, 0.1);
          color: #38a169;
        }

        .metric-change.negative {
          background: rgba(229, 62, 62, 0.1);
          color: #e53e3e;
        }

        .metric-change.neutral {
          background: rgba(113, 128, 150, 0.1);
          color: #718096;
        }

        .chart-container {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        .chart-container h4 {
          margin: 0 0 1rem 0;
          color: #2d3748;
          font-size: 1.1rem;
        }

        .simple-chart {
          display: flex;
          align-items: flex-end;
          gap: 0.5rem;
          height: 200px;
          padding: 1rem 0;
        }

        .chart-bar {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          height: 100%;
        }

        .bar {
          width: 100%;
          min-height: 5px;
          border-radius: 4px 4px 0 0;
          margin-bottom: 0.5rem;
        }

        .bar-label {
          font-size: 0.7rem;
          color: #718096;
          margin-bottom: 0.25rem;
        }

        .bar-value {
          font-size: 0.7rem;
          font-weight: 500;
          color: #2d3748;
        }

        .breakdown-card {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
        }

        .breakdown-card h4 {
          margin: 0 0 1rem 0;
          color: #2d3748;
          font-size: 1.1rem;
        }

        .breakdown-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .breakdown-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .breakdown-label {
          font-size: 0.9rem;
          font-weight: 500;
          color: #2d3748;
        }

        .breakdown-value {
          font-size: 0.8rem;
          color: #718096;
          margin-bottom: 0.25rem;
        }

        .breakdown-bar {
          height: 6px;
          background: #e2e8f0;
          border-radius: 3px;
          overflow: hidden;
        }

        .breakdown-fill {
          height: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-radius: 3px;
          transition: width 0.3s ease;
        }

        .no-data {
          color: #718096;
          font-style: italic;
          text-align: center;
          padding: 2rem;
        }

        .trend-loading {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 200px;
        }

        @media (max-width: 768px) {
          .admin-grid-4 {
            grid-template-columns: repeat(2, 1fr);
          }

          .admin-grid-3 {
            grid-template-columns: 1fr;
          }

          .admin-grid-2 {
            grid-template-columns: 1fr;
          }

          .metric-value {
            font-size: 1.5rem;
          }

          .period-selector {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }
        }
      `}</style>
    </div>
  );
};

export default Analytics;
