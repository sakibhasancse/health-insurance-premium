// Home page component
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import AuthTestSimple from "../components/AuthTestSimple";
import "./Home.css";

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1>HealthInsure AI</h1>
          <p className="hero-subtitle">
            Research-Grade Health Insurance Premium Prediction Platform
          </p>
          <p className="hero-description">
            Get accurate insurance premium predictions using advanced machine
            learning models. Understand your health risks and make informed
            decisions about your coverage.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to="/predict" className="cta-button primary">
                Make Prediction
              </Link>
            ) : (
              <>
                <Link to="/register" className="cta-button primary">
                  Get Started
                </Link>
                <Link to="/login" className="cta-button secondary">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="features-container">
          <h2>Platform Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🤖</div>
              <h3>Advanced ML Models</h3>
              <p>
                Random Forest and XGBoost models with explainable AI using SHAP
                and LIME
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Detailed Analytics</h3>
              <p>
                Comprehensive prediction analysis with confidence intervals and
                feature importance
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🏥</div>
              <h3>Health Risk Assessment</h3>
              <p>
                Personalized health risk scoring with actionable recommendations
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>What-If Analysis</h3>
              <p>
                Dynamic scenario testing to see how lifestyle changes affect
                premiums
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📈</div>
              <h3>Prediction History</h3>
              <p>
                Track your predictions over time with comprehensive analytics
                dashboard
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🛡️</div>
              <h3>Bias & Fairness</h3>
              <p>
                Advanced bias detection and fairness analysis across demographic
                groups
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="demo-section">
        <div className="demo-container">
          <h2>Try Our Demo</h2>
          <p>
            Experience the platform with sample data or create your account for
            personalized predictions
          </p>

          <div className="demo-stats">
            <div className="stat-item">
              <div className="stat-number">95%</div>
              <div className="stat-label">Accuracy</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">10k+</div>
              <div className="stat-label">Predictions</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">2</div>
              <div className="stat-label">ML Models</div>
            </div>
          </div>
        </div>

        {/* Add test component for debugging */}
        {!isAuthenticated && (
          <section className="test-section">
            <AuthTestSimple />
          </section>
        )}
      </section>
    </div>
  );
};

export default Home;
