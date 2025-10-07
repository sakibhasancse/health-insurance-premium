// Enhanced prediction form using neural network model
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { predictionsAPI } from "../services/api";
// import { toast } from "react-toastify"; // Temporarily disabled due to React 19 compatibility
import LoadingSpinner from "../components/LoadingSpinner";
import "./PredictionForm.css";

// Simple notification function to replace toast
const showNotification = (message, type = "info") => {
  console.log(`📢 ${type.toUpperCase()}: ${message}`);

  // Create a simple notification div
  const notification = document.createElement("div");
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 24px;
    border-radius: 4px;
    color: white;
    font-weight: 500;
    z-index: 9999;
    max-width: 300px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    background-color: ${
      type === "error" ? "#dc3545" : type === "success" ? "#28a745" : "#007bff"
    };
  `;

  document.body.appendChild(notification);

  // Remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 5000);
};

const PredictionForm = () => {
  const [formData, setFormData] = useState({
    age: "",
    sex: "",
    bmi: "",
    children: "",
    smoker: "",
    region: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  // Test notifications on component mount
  React.useEffect(() => {
    console.log("🔧 PredictionForm component mounted");
    try {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        console.log("📢 Testing notification on mount...");
        showNotification("Prediction form loaded successfully!", "info");
      }, 100);
    } catch (error) {
      console.error("❌ Notification test failed on mount:", error);
    }
  }, []);

  // Form validation
  const validateForm = () => {
    const newErrors = {};

    // Age validation
    if (!formData.age) {
      newErrors.age = "Age is required";
    } else if (formData.age < 18 || formData.age > 100) {
      newErrors.age = "Age must be between 18 and 100";
    }

    // BMI validation
    if (!formData.bmi) {
      newErrors.bmi = "BMI is required";
    } else if (formData.bmi < 10 || formData.bmi > 50) {
      newErrors.bmi = "BMI must be between 10 and 50";
    }

    // Children validation
    if (!formData.children) {
      newErrors.children = "Number of children is required";
    } else if (formData.children < 0 || formData.children > 10) {
      newErrors.children = "Number of children must be between 0 and 10";
    }

    // Required field validation
    const requiredFields = ["sex", "smoker", "region"];
    requiredFields.forEach((field) => {
      if (!formData[field]) {
        newErrors[field] = `${
          field.charAt(0).toUpperCase() + field.slice(1)
        } is required`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    console.log("🚀 Form submission started");
    e.preventDefault();

    // Test notification immediately
    try {
      showNotification("Testing notification functionality...", "info");
      console.log("✅ Notification test successful");
    } catch (notificationError) {
      console.error("❌ Notification error:", notificationError);
      alert("Notification error: " + notificationError.message);
    }

    console.log("📝 Form data:", formData);

    if (!validateForm()) {
      console.log("❌ Form validation failed");
      try {
        showNotification("Please correct the errors in the form", "error");
      } catch (e) {
        console.error("Notification error:", e);
        alert("Please correct the errors in the form");
      }
      return;
    }

    console.log("✅ Form validation passed");
    setIsSubmitting(true);

    try {
      // Convert form data to proper types - only the 6 fields the model expects
      const predictionData = {
        age: parseInt(formData.age),
        sex: formData.sex,
        bmi: parseFloat(formData.bmi),
        children: parseInt(formData.children),
        smoker: formData.smoker,
        region: formData.region,
      };

      console.log("🔄 Sending API request with data:", predictionData);

      // Use neural network model (no model type selection needed)
      const response = await predictionsAPI.predict(
        predictionData,
        "neural_network"
      );

      console.log("🔍 API Response:", response);

      if (!response.prediction_id) {
        try {
          showNotification("API response missing prediction_id", "error");
        } catch (e) {
          console.error("Notification error:", e);
          alert("API response missing prediction_id");
        }
        console.error("Missing prediction_id in response:", response);
        return;
      }

      console.log(
        "🎯 Navigating to result page:",
        `/prediction/${response.prediction_id}`
      );

      try {
        showNotification(
          "Neural network prediction completed successfully!",
          "success"
        );
      } catch (e) {
        console.error("Notification error:", e);
        alert("Neural network prediction completed successfully!");
      }

      navigate(`/prediction/${response.prediction_id}`, {
        state: { prediction: response },
      });
    } catch (error) {
      console.error("❌ Prediction failed:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack,
      });

      const errorMessage =
        error.response?.data?.error ||
        error.message ||
        "Failed to generate prediction";

      try {
        showNotification(errorMessage, "error");
      } catch (e) {
        console.error("Notification error:", e);
        alert(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
      console.log("🏁 Form submission completed");
    }
  };

  const calculateBMI = () => {
    // BMI calculator helper
    window.open("https://www.calculator.net/bmi-calculator.html", "_blank");
  };

  if (isSubmitting) {
    return (
      <div className="prediction-form-container">
        <LoadingSpinner text="Neural network is analyzing your data..." />
      </div>
    );
  }

  return (
    <div className="prediction-form-container">
      <div className="form-header">
        <h1>🧠 AI Health Insurance Premium Prediction</h1>
        <p>
          Our advanced neural network analyzes your health data to provide an
          accurate insurance premium estimate using deep learning technology.
        </p>
        <div className="ai-badge">
          <span className="badge">🤖 Powered by Neural Network AI</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="prediction-form">
        {/* Personal Information Section */}
        <div className="form-section">
          <h2>📋 Personal Information</h2>

          <div className="form-group">
            <label htmlFor="age">Age *</label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min="18"
              max="100"
              className={errors.age ? "error" : ""}
              placeholder="Enter your age"
            />
            {errors.age && <span className="error-message">{errors.age}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="sex">Gender *</label>
            <select
              id="sex"
              name="sex"
              value={formData.sex}
              onChange={handleChange}
              className={errors.sex ? "error" : ""}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {errors.sex && <span className="error-message">{errors.sex}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="children">Number of Children *</label>
            <input
              type="number"
              id="children"
              name="children"
              value={formData.children}
              onChange={handleChange}
              min="0"
              max="10"
              className={errors.children ? "error" : ""}
              placeholder="Number of dependents"
            />
            {errors.children && (
              <span className="error-message">{errors.children}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="region">Region *</label>
            <select
              id="region"
              name="region"
              value={formData.region}
              onChange={handleChange}
              className={errors.region ? "error" : ""}
            >
              <option value="">Select region</option>
              <option value="northeast">Northeast</option>
              <option value="northwest">Northwest</option>
              <option value="southeast">Southeast</option>
              <option value="southwest">Southwest</option>
            </select>
            {errors.region && (
              <span className="error-message">{errors.region}</span>
            )}
          </div>
        </div>

        {/* Health Information Section */}
        <div className="form-section">
          <h2>🏥 Health Information</h2>

          <div className="form-group">
            <label htmlFor="bmi">
              Body Mass Index (BMI) *
              <button
                type="button"
                onClick={calculateBMI}
                className="helper-btn"
                title="Calculate your BMI"
              >
                📊 Calculate BMI
              </button>
            </label>
            <input
              type="number"
              step="0.1"
              id="bmi"
              name="bmi"
              value={formData.bmi}
              onChange={handleChange}
              min="10"
              max="50"
              className={errors.bmi ? "error" : ""}
              placeholder="e.g., 25.3"
            />
            {errors.bmi && <span className="error-message">{errors.bmi}</span>}
            <small className="helper-text">
              Normal BMI range: 18.5 - 24.9. Enter your BMI or use the
              calculator above.
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="smoker">Smoking Status *</label>
            <select
              id="smoker"
              name="smoker"
              value={formData.smoker}
              onChange={handleChange}
              className={errors.smoker ? "error" : ""}
            >
              <option value="">Select smoking status</option>
              <option value="yes">Yes, I smoke</option>
              <option value="no">No, I don't smoke</option>
            </select>
            {errors.smoker && (
              <span className="error-message">{errors.smoker}</span>
            )}
            <small className="helper-text">
              Smoking status significantly affects insurance premiums.
            </small>
          </div>
        </div>

        {/* AI Model Information */}
        <div className="form-section ai-info">
          <h2>🤖 AI Model Information</h2>
          <div className="ai-description">
            <div className="ai-feature">
              <span className="ai-icon">🧠</span>
              <div>
                <strong>Neural Network</strong>
                <p>Advanced deep learning model with multiple hidden layers</p>
              </div>
            </div>
            <div className="ai-feature">
              <span className="ai-icon">📊</span>
              <div>
                <strong>86.5% Accuracy</strong>
                <p>Trained on comprehensive health insurance data</p>
              </div>
            </div>
            <div className="ai-feature">
              <span className="ai-icon">⚡</span>
              <div>
                <strong>Real-time Analysis</strong>
                <p>Instant predictions with confidence intervals</p>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Section */}
        <div className="form-actions">
          <button
            type="submit"
            className="submit-btn neural-network-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner"></span>
                AI is Computing...
              </>
            ) : (
              <>🧠 Get AI Prediction</>
            )}
          </button>
        </div>

        <div className="form-disclaimer">
          <p>
            <strong>AI Disclaimer:</strong> This neural network prediction is
            for informational purposes only and should not be considered as a
            final insurance quote. Our AI model provides estimates based on the
            input data and may not reflect all factors considered by insurance
            providers.
          </p>
        </div>
      </form>
    </div>
  );
};

export default PredictionForm;
