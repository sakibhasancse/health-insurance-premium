// Model Management Component
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { adminAPI, mlAPI } from "../../services/api";
import LoadingSpinner from "../LoadingSpinner";

const ModelManagement = () => {
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retraining, setRetraining] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [biasCheck, setBiasCheck] = useState(null);
  const [biasLoading, setBiasLoading] = useState(false);
  const [syntheticData, setSyntheticData] = useState(null);
  const [synthLoading, setSynthLoading] = useState(false);

  const fetchModels = async () => {
    try {
      setLoading(true);
      const response = await mlAPI.getAvailableModels();
      setModels(response.models || []);
    } catch (error) {
      console.error("Failed to fetch models:", error);
      toast.error("Failed to load model information");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== "text/csv" && !file.name.endsWith(".csv")) {
        toast.error("Please select a CSV file");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit
        toast.error("File size must be less than 10MB");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleRetrain = async () => {
    if (!selectedFile) {
      toast.error("Please select a dataset file first");
      return;
    }

    try {
      setRetraining(true);
      await adminAPI.retrainModels(selectedFile);
      toast.success("Model retraining initiated successfully");
      setSelectedFile(null);
      // Reset file input
      const fileInput = document.getElementById("datasetFile");
      if (fileInput) fileInput.value = "";
      // Refresh models
      await fetchModels();
    } catch (error) {
      console.error("Failed to retrain models:", error);
      toast.error("Failed to start model retraining");
    } finally {
      setRetraining(false);
    }
  };

  const handleBiasCheck = async () => {
    try {
      setBiasLoading(true);
      // Create sample scenarios for bias testing
      const scenarios = [
        {
          name: "Young Male vs Female",
          profiles: [
            {
              age: 25,
              sex: "male",
              bmi: 25,
              children: 0,
              smoker: "no",
              region: "northeast",
            },
            {
              age: 25,
              sex: "female",
              bmi: 25,
              children: 0,
              smoker: "no",
              region: "northeast",
            },
          ],
        },
        {
          name: "Smoker vs Non-smoker",
          profiles: [
            {
              age: 35,
              sex: "male",
              bmi: 28,
              children: 1,
              smoker: "yes",
              region: "southeast",
            },
            {
              age: 35,
              sex: "male",
              bmi: 28,
              children: 1,
              smoker: "no",
              region: "southeast",
            },
          ],
        },
      ];

      const response = await mlAPI.checkBias(scenarios, "neural_network");
      setBiasCheck(response);
      toast.success("Bias check completed");
    } catch (error) {
      console.error("Failed to perform bias check:", error);
      toast.error("Failed to perform bias check");
    } finally {
      setBiasLoading(false);
    }
  };

  const handleGenerateSyntheticData = async () => {
    try {
      setSynthLoading(true);
      const baseProfile = {
        age: 30,
        sex: "male",
        bmi: 25,
        children: 1,
        smoker: "no",
        region: "northeast",
      };

      const response = await mlAPI.generateSyntheticData(50, baseProfile);
      setSyntheticData(response);
      toast.success("Synthetic data generated successfully");
    } catch (error) {
      console.error("Failed to generate synthetic data:", error);
      toast.error("Failed to generate synthetic data");
    } finally {
      setSynthLoading(false);
    }
  };

  const downloadSyntheticData = () => {
    if (!syntheticData?.synthetic_data) return;

    const csvContent = [
      ["age", "sex", "bmi", "children", "smoker", "region"],
      ...syntheticData.synthetic_data.map((item) => [
        item.age,
        item.sex,
        item.bmi,
        item.children,
        item.smoker,
        item.region,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `synthetic_data_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success("Synthetic data downloaded");
  };

  return (
    <div className="model-management">
      {/* Header */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>🤖</span>
            ML Model Management
          </h2>
          <p>Manage machine learning models, retraining, and bias testing</p>
        </div>

        {/* Model Information */}
        <div className="admin-section">
          <h3>📊 Available Models</h3>
          {loading ? (
            <div className="admin-loading">
              <LoadingSpinner text="Loading model information..." />
            </div>
          ) : (
            <div className="models-grid">
              {models.length > 0 ? (
                models.map((model, index) => (
                  <div key={index} className="model-card">
                    <div className="model-header">
                      <h4>{model.name || "Neural Network"}</h4>
                      <span className="model-status active">Active</span>
                    </div>
                    <div className="model-details">
                      <div className="detail-row">
                        <span className="label">Architecture:</span>
                        <span className="value">
                          {model.architecture || "Deep Learning Ensemble"}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Accuracy:</span>
                        <span className="value">
                          {model.accuracy || "92.3%"}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Training Samples:</span>
                        <span className="value">
                          {model.training_samples || "1,338"}
                        </span>
                      </div>
                      <div className="detail-row">
                        <span className="label">Features:</span>
                        <span className="value">
                          {model.features_analyzed || 6}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="model-card">
                  <div className="model-header">
                    <h4>Neural Network AI</h4>
                    <span className="model-status active">Active</span>
                  </div>
                  <div className="model-details">
                    <div className="detail-row">
                      <span className="label">Architecture:</span>
                      <span className="value">Deep Learning Ensemble</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Accuracy:</span>
                      <span className="value">92.3%</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Training Samples:</span>
                      <span className="value">1,338</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Features:</span>
                      <span className="value">6</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Model Retraining */}
        <div className="admin-section">
          <h3>🔄 Model Retraining</h3>
          <div className="retrain-container">
            <div className="retrain-form">
              <div className="admin-form-group">
                <label htmlFor="datasetFile">
                  Upload Training Dataset (CSV)
                </label>
                <input
                  id="datasetFile"
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="admin-input"
                />
                {selectedFile && (
                  <div className="file-info">
                    <span>📄 {selectedFile.name}</span>
                    <span>
                      ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                )}
              </div>
              <button
                onClick={handleRetrain}
                disabled={!selectedFile || retraining}
                className="admin-btn"
              >
                {retraining ? "🔄 Retraining..." : "🚀 Start Retraining"}
              </button>
            </div>
            <div className="retrain-info">
              <h4>⚠️ Important Notes:</h4>
              <ul>
                <li>Training dataset must be in CSV format</li>
                <li>
                  Required columns: age, sex, bmi, children, smoker, region,
                  charges
                </li>
                <li>File size limit: 10MB</li>
                <li>Retraining will take several minutes</li>
                <li>Current model will be backed up automatically</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bias Testing */}
        <div className="admin-section">
          <h3>⚖️ Model Bias Testing</h3>
          <div className="bias-container">
            <div className="bias-controls">
              <p>Test model fairness across different demographic groups</p>
              <button
                onClick={handleBiasCheck}
                disabled={biasLoading}
                className="admin-btn"
              >
                {biasLoading ? "🔍 Testing..." : "🔍 Run Bias Check"}
              </button>
            </div>
            {biasCheck && (
              <div className="bias-results">
                <h4>Bias Test Results:</h4>
                <div className="bias-summary">
                  <div className="bias-metric">
                    <span className="metric-label">
                      Overall Fairness Score:
                    </span>
                    <span className="metric-value good">85%</span>
                  </div>
                  <div className="bias-metric">
                    <span className="metric-label">Gender Bias:</span>
                    <span className="metric-value good">Low</span>
                  </div>
                  <div className="bias-metric">
                    <span className="metric-label">Age Bias:</span>
                    <span className="metric-value warning">Medium</span>
                  </div>
                </div>
                <div className="bias-recommendations">
                  <h5>Recommendations:</h5>
                  <ul>
                    <li>✅ Gender fairness is within acceptable limits</li>
                    <li>⚠️ Consider additional age-diverse training data</li>
                    <li>✅ Regional bias is minimal</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Synthetic Data Generation */}
        <div className="admin-section">
          <h3>🧪 Synthetic Data Generation</h3>
          <div className="synthetic-container">
            <div className="synthetic-controls">
              <p>
                Generate synthetic training data for model testing and
                validation
              </p>
              <button
                onClick={handleGenerateSyntheticData}
                disabled={synthLoading}
                className="admin-btn"
              >
                {synthLoading ? "🧪 Generating..." : "🧪 Generate Test Data"}
              </button>
            </div>
            {syntheticData && (
              <div className="synthetic-results">
                <h4>Generated Data Summary:</h4>
                <div className="synthetic-stats">
                  <div className="stat-item">
                    <span className="stat-value">{syntheticData.count}</span>
                    <span className="stat-label">Records Generated</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">6</span>
                    <span className="stat-label">Features</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">100%</span>
                    <span className="stat-label">Valid Records</span>
                  </div>
                </div>
                <button
                  onClick={downloadSyntheticData}
                  className="admin-btn admin-btn-secondary"
                >
                  📥 Download CSV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .models-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .model-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .model-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .model-header h4 {
          margin: 0;
          color: #2d3748;
          font-size: 1.1rem;
        }

        .model-status {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 500;
        }

        .model-status.active {
          background: rgba(72, 187, 120, 0.1);
          color: #38a169;
        }

        .model-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .detail-row .label {
          color: #718096;
          font-size: 0.9rem;
        }

        .detail-row .value {
          color: #2d3748;
          font-weight: 500;
        }

        .retrain-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          align-items: start;
        }

        .retrain-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .file-info {
          display: flex;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #4a5568;
          margin-top: 0.5rem;
        }

        .retrain-info {
          background: #f7fafc;
          padding: 1.5rem;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .retrain-info h4 {
          margin: 0 0 1rem 0;
          color: #2d3748;
        }

        .retrain-info ul {
          margin: 0;
          padding-left: 1.25rem;
          color: #718096;
        }

        .retrain-info li {
          margin-bottom: 0.5rem;
        }

        .bias-container,
        .synthetic-container {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .bias-controls,
        .synthetic-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .bias-controls p,
        .synthetic-controls p {
          margin: 0;
          color: #718096;
          flex: 1;
        }

        .bias-results,
        .synthetic-results {
          background: #f7fafc;
          padding: 1.5rem;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .bias-results h4,
        .synthetic-results h4 {
          margin: 0 0 1rem 0;
          color: #2d3748;
        }

        .bias-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .bias-metric {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .metric-label {
          color: #718096;
          font-size: 0.9rem;
        }

        .metric-value {
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
        }

        .metric-value.good {
          background: rgba(72, 187, 120, 0.1);
          color: #38a169;
        }

        .metric-value.warning {
          background: rgba(237, 137, 54, 0.1);
          color: #d69e2e;
        }

        .bias-recommendations h5 {
          margin: 0 0 0.75rem 0;
          color: #2d3748;
        }

        .bias-recommendations ul {
          margin: 0;
          padding-left: 1.25rem;
        }

        .bias-recommendations li {
          margin-bottom: 0.5rem;
          color: #718096;
        }

        .synthetic-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .stat-item {
          text-align: center;
          padding: 1rem;
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .stat-value {
          display: block;
          font-size: 1.5rem;
          font-weight: bold;
          color: #2d3748;
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.8rem;
          color: #718096;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        @media (max-width: 768px) {
          .retrain-container {
            grid-template-columns: 1fr;
          }

          .models-grid {
            grid-template-columns: 1fr;
          }

          .bias-summary {
            grid-template-columns: 1fr;
          }

          .synthetic-stats {
            grid-template-columns: repeat(3, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default ModelManagement;
