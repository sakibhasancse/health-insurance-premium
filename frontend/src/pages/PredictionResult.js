// Prediction results page with detailed analysis
import React, { useState, useEffect, useCallback } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { predictionsAPI } from "../services/api";
import { toast } from "react-toastify";
import LoadingSpinner from "../components/LoadingSpinner";
import "./PredictionResult.css";

const PredictionResult = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [prediction, setPrediction] = useState(
    location.state?.prediction || null
  );
  const [loading, setLoading] = useState(!prediction);
  const [whatIfData, setWhatIfData] = useState({});
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [whatIfLoading, setWhatIfLoading] = useState(false);

  const fetchPredictionDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await predictionsAPI.getPredictionDetails(id);
      setPrediction(response);
    } catch (error) {
      console.error("Failed to fetch prediction details:", error);
      toast.error("Failed to load prediction details");
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    if (!prediction && id) {
      fetchPredictionDetails();
    }
  }, [id, prediction, fetchPredictionDetails]);

  const handleWhatIfAnalysis = async () => {
    if (!whatIfData.age && !whatIfData.bmi && !whatIfData.smoker) {
      toast.error("Please modify at least one value for what-if analysis");
      return;
    }

    setWhatIfLoading(true);
    try {
      const modifications = Object.fromEntries(
        Object.entries(whatIfData).filter(
          ([_, value]) => value !== "" && value != null
        )
      );

      const response = await predictionsAPI.whatIfAnalysis(
        prediction.id,
        modifications
      );
      setPrediction((prev) => ({
        ...prev,
        what_if_result: response,
      }));
      toast.success("What-if analysis completed!");
    } catch (error) {
      console.error("What-if analysis failed:", error);
      toast.error("Failed to perform what-if analysis");
    } finally {
      setWhatIfLoading(false);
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

  const getRiskLevel = (premium) => {
    if (premium < 5000)
      return {
        level: "Low",
        color: "#28a745",
        description: "Below average premium",
      };
    if (premium < 15000)
      return {
        level: "Medium",
        color: "#ffc107",
        description: "Average premium range",
      };
    if (premium < 25000)
      return {
        level: "High",
        color: "#fd7e14",
        description: "Above average premium",
      };
    return {
      level: "Very High",
      color: "#dc3545",
      description: "Significantly above average",
    };
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.9) return "#28a745";
    if (confidence >= 0.7) return "#ffc107";
    return "#dc3545";
  };

  if (loading) {
    return (
      <div className="prediction-result-container">
        <LoadingSpinner text="Loading prediction details..." />
      </div>
    );
  }

  if (!prediction) {
    return (
      <div className="prediction-result-container">
        <div className="error-state">
          <h2>Prediction Not Found</h2>
          <p>The requested prediction could not be found.</p>
          <Link to="/dashboard" className="btn btn-primary">
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const riskInfo = getRiskLevel(prediction.predicted_price);

  return (
    <div className="prediction-result-container">
      {/* Header */}
      <div className="result-header">
        <div className="header-content">
          <h1>Insurance Premium Prediction</h1>
          <p>
            Generated on {new Date(prediction.created_at).toLocaleDateString()}
          </p>
        </div>
        <div className="header-actions">
          <button
            onClick={() => setShowWhatIf(!showWhatIf)}
            className="btn btn-outline"
          >
            What-If Analysis
          </button>
          <Link to="/predict" className="btn btn-primary">
            New Prediction
          </Link>
        </div>
      </div>

      {/* Main Results */}
      <div className="results-grid">
        {/* Premium Card */}
        <div className="result-card premium-card">
          <div className="card-header">
            <h2>Predicted Premium</h2>
            <span className="model-badge">{prediction.model_type}</span>
          </div>
          <div className="premium-amount">
            {formatCurrency(prediction.predicted_price)}
            <span className="period">/year</span>
          </div>
          <div className="risk-indicator">
            <div
              className="risk-badge"
              style={{ backgroundColor: riskInfo.color }}
            >
              {riskInfo.level} Risk
            </div>
            <p>{riskInfo.description}</p>
          </div>
          {prediction.confidence_interval && (
            <div className="confidence-info">
              <h4>Confidence Interval (95%)</h4>
              <p>
                {formatCurrency(prediction.confidence_interval.lower)} -{" "}
                {formatCurrency(prediction.confidence_interval.upper)}
              </p>
              <div className="confidence-bar">
                <div
                  className="confidence-fill"
                  style={{
                    width: `${(prediction.confidence_score || 0.8) * 100}%`,
                    backgroundColor: getConfidenceColor(
                      prediction.confidence_score || 0.8
                    ),
                  }}
                ></div>
              </div>
              <small>
                Confidence:{" "}
                {((prediction.confidence_score || 0.8) * 100).toFixed(1)}%
              </small>
            </div>
          )}
        </div>

        {/* Input Summary */}
        <div className="result-card input-summary">
          <h3>Your Information</h3>
          <div className="input-grid">
            <div className="input-item">
              <span className="label">Age:</span>
              <span className="value">{prediction.input_data.age} years</span>
            </div>
            <div className="input-item">
              <span className="label">Gender:</span>
              <span className="value">{prediction.input_data.sex}</span>
            </div>
            <div className="input-item">
              <span className="label">BMI:</span>
              <span className="value">{prediction.input_data.bmi}</span>
            </div>
            <div className="input-item">
              <span className="label">Children:</span>
              <span className="value">{prediction.input_data.children}</span>
            </div>
            <div className="input-item">
              <span className="label">Smoker:</span>
              <span className="value">{prediction.input_data.smoker}</span>
            </div>
            <div className="input-item">
              <span className="label">Region:</span>
              <span className="value">{prediction.input_data.region}</span>
            </div>
            <div className="input-item">
              <span className="label">Blood Pressure:</span>
              <span className="value">
                {prediction.input_data.blood_pressure_systolic}/
                {prediction.input_data.blood_pressure_diastolic}
              </span>
            </div>
            <div className="input-item">
              <span className="label">Exercise/week:</span>
              <span className="value">
                {prediction.input_data.exercise_frequency} days
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Importance */}
      {prediction.feature_importance && (
        <div className="result-card feature-importance">
          <h3>Factors Affecting Your Premium</h3>
          <div className="importance-bars">
            {Object.entries(prediction.feature_importance)
              .sort(([, a], [, b]) => b - a)
              .slice(0, 6)
              .map(([feature, importance]) => (
                <div key={feature} className="importance-item">
                  <div className="importance-label">
                    {feature
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </div>
                  <div className="importance-bar">
                    <div
                      className="importance-fill"
                      style={{ width: `${importance * 100}%` }}
                    ></div>
                  </div>
                  <div className="importance-value">
                    {(importance * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* What-If Analysis */}
      {showWhatIf && (
        <div className="result-card what-if-analysis">
          <h3>What-If Analysis</h3>
          <p>Modify your information to see how it affects your premium:</p>

          <div className="what-if-form">
            <div className="what-if-grid">
              <div className="what-if-input">
                <label>Age:</label>
                <input
                  type="number"
                  value={whatIfData.age || ""}
                  onChange={(e) =>
                    setWhatIfData((prev) => ({ ...prev, age: e.target.value }))
                  }
                  placeholder={prediction.input_data.age}
                  min="18"
                  max="100"
                />
              </div>
              <div className="what-if-input">
                <label>BMI:</label>
                <input
                  type="number"
                  value={whatIfData.bmi || ""}
                  onChange={(e) =>
                    setWhatIfData((prev) => ({ ...prev, bmi: e.target.value }))
                  }
                  placeholder={prediction.input_data.bmi}
                  min="10"
                  max="50"
                  step="0.1"
                />
              </div>
              <div className="what-if-input">
                <label>Smoker:</label>
                <select
                  value={whatIfData.smoker || ""}
                  onChange={(e) =>
                    setWhatIfData((prev) => ({
                      ...prev,
                      smoker: e.target.value,
                    }))
                  }
                >
                  <option value="">
                    Current: {prediction.input_data.smoker}
                  </option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
              <div className="what-if-input">
                <label>Exercise (days/week):</label>
                <input
                  type="number"
                  value={whatIfData.exercise_frequency || ""}
                  onChange={(e) =>
                    setWhatIfData((prev) => ({
                      ...prev,
                      exercise_frequency: e.target.value,
                    }))
                  }
                  placeholder={prediction.input_data.exercise_frequency}
                  min="0"
                  max="7"
                />
              </div>
            </div>

            <button
              onClick={handleWhatIfAnalysis}
              disabled={whatIfLoading}
              className="btn btn-primary what-if-button"
            >
              {whatIfLoading ? "Analyzing..." : "Run Analysis"}
            </button>
          </div>

          {/* What-If Results */}
          {prediction.what_if_result && (
            <div className="what-if-results">
              <h4>Analysis Results</h4>
              <div className="comparison-grid">
                <div className="comparison-item">
                  <span className="comparison-label">Original Premium:</span>
                  <span className="comparison-value original">
                    {formatCurrency(prediction.predicted_price)}
                  </span>
                </div>
                <div className="comparison-item">
                  <span className="comparison-label">Modified Premium:</span>
                  <span className="comparison-value modified">
                    {formatCurrency(prediction.what_if_result.new_premium)}
                  </span>
                </div>
                <div className="comparison-item">
                  <span className="comparison-label">Difference:</span>
                  <span
                    className={`comparison-value ${
                      prediction.what_if_result.difference > 0
                        ? "increase"
                        : "decrease"
                    }`}
                  >
                    {prediction.what_if_result.difference > 0 ? "+" : ""}
                    {formatCurrency(prediction.what_if_result.difference)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="result-actions">
        <Link to="/history" className="btn btn-outline">
          View History
        </Link>
        <Link to="/predict" className="btn btn-primary">
          New Prediction
        </Link>
      </div>
    </div>
  );
};

export default PredictionResult;
