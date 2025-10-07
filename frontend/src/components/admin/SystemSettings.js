// System Settings Component
import React, { useState } from "react";
import { toast } from "react-toastify";

const SystemSettings = () => {
  const [settings, setSettings] = useState({
    // Platform Settings
    platformName: "Health Insurance AI",
    platformDescription:
      "AI-powered health insurance premium prediction platform",
    maxPredictionsPerUser: 100,
    maintenanceMode: false,

    // API Settings
    apiRateLimit: 100,
    apiTimeoutSeconds: 30,
    enableApiLogging: true,

    // ML Settings
    defaultModel: "neural_network",
    modelConfidenceThreshold: 0.85,
    enableBiasChecking: true,
    autoRetrainEnabled: false,

    // Security Settings
    jwtExpirationHours: 24,
    passwordMinLength: 8,
    enableTwoFactor: false,
    sessionTimeout: 30,

    // Email Settings
    smtpServer: "",
    smtpPort: 587,
    smtpUsername: "",
    smtpPassword: "",
    enableEmailNotifications: false,

    // Backup Settings
    autoBackupEnabled: true,
    backupFrequencyDays: 7,
    retentionDays: 30,
  });

  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState("platform");

  const handleSettingChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSaveSettings = async () => {
    try {
      setLoading(true);
      // Simulate API call to save settings
      await new Promise((resolve) => setTimeout(resolve, 1500));
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast.error("Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  const handleResetToDefaults = () => {
    if (
      window.confirm(
        "Are you sure you want to reset all settings to defaults? This action cannot be undone."
      )
    ) {
      setSettings({
        platformName: "Health Insurance AI",
        platformDescription:
          "AI-powered health insurance premium prediction platform",
        maxPredictionsPerUser: 100,
        maintenanceMode: false,
        apiRateLimit: 100,
        apiTimeoutSeconds: 30,
        enableApiLogging: true,
        defaultModel: "neural_network",
        modelConfidenceThreshold: 0.85,
        enableBiasChecking: true,
        autoRetrainEnabled: false,
        jwtExpirationHours: 24,
        passwordMinLength: 8,
        enableTwoFactor: false,
        sessionTimeout: 30,
        smtpServer: "",
        smtpPort: 587,
        smtpUsername: "",
        smtpPassword: "",
        enableEmailNotifications: false,
        autoBackupEnabled: true,
        backupFrequencyDays: 7,
        retentionDays: 30,
      });
      toast.success("Settings reset to defaults");
    }
  };

  const handleExportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `admin_settings_${
      new Date().toISOString().split("T")[0]
    }.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Settings exported successfully");
  };

  const handleImportSettings = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target.result);
          setSettings((prev) => ({ ...prev, ...importedSettings }));
          toast.success("Settings imported successfully");
        } catch (error) {
          toast.error("Invalid settings file");
        }
      };
      reader.readAsText(file);
    }
  };

  const sections = [
    { id: "platform", label: "Platform", icon: "🏢" },
    { id: "api", label: "API", icon: "🔌" },
    { id: "ml", label: "ML Models", icon: "🤖" },
    { id: "security", label: "Security", icon: "🔐" },
    { id: "email", label: "Email", icon: "📧" },
    { id: "backup", label: "Backup", icon: "💾" },
  ];

  const renderSettingsSection = () => {
    switch (activeSection) {
      case "platform":
        return (
          <div className="settings-section">
            <h3>🏢 Platform Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>Platform Name</label>
                <input
                  type="text"
                  value={settings.platformName}
                  onChange={(e) =>
                    handleSettingChange("platformName", e.target.value)
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>Platform Description</label>
                <textarea
                  value={settings.platformDescription}
                  onChange={(e) =>
                    handleSettingChange("platformDescription", e.target.value)
                  }
                  className="admin-input"
                  rows="3"
                />
              </div>
              <div className="setting-item">
                <label>Max Predictions per User</label>
                <input
                  type="number"
                  value={settings.maxPredictionsPerUser}
                  onChange={(e) =>
                    handleSettingChange(
                      "maxPredictionsPerUser",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.maintenanceMode}
                    onChange={(e) =>
                      handleSettingChange("maintenanceMode", e.target.checked)
                    }
                  />
                  <span>Maintenance Mode</span>
                </label>
                <small>Temporarily disable the platform for maintenance</small>
              </div>
            </div>
          </div>
        );

      case "api":
        return (
          <div className="settings-section">
            <h3>🔌 API Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>Rate Limit (requests/minute)</label>
                <input
                  type="number"
                  value={settings.apiRateLimit}
                  onChange={(e) =>
                    handleSettingChange(
                      "apiRateLimit",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>Timeout (seconds)</label>
                <input
                  type="number"
                  value={settings.apiTimeoutSeconds}
                  onChange={(e) =>
                    handleSettingChange(
                      "apiTimeoutSeconds",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.enableApiLogging}
                    onChange={(e) =>
                      handleSettingChange("enableApiLogging", e.target.checked)
                    }
                  />
                  <span>Enable API Logging</span>
                </label>
                <small>Log all API requests and responses</small>
              </div>
            </div>
          </div>
        );

      case "ml":
        return (
          <div className="settings-section">
            <h3>🤖 ML Model Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>Default Model</label>
                <select
                  value={settings.defaultModel}
                  onChange={(e) =>
                    handleSettingChange("defaultModel", e.target.value)
                  }
                  className="admin-input"
                >
                  <option value="neural_network">Neural Network</option>
                  <option value="random_forest">Random Forest</option>
                  <option value="xgboost">XGBoost</option>
                </select>
              </div>
              <div className="setting-item">
                <label>Confidence Threshold</label>
                <input
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  value={settings.modelConfidenceThreshold}
                  onChange={(e) =>
                    handleSettingChange(
                      "modelConfidenceThreshold",
                      parseFloat(e.target.value)
                    )
                  }
                  className="admin-input"
                />
                <small>
                  Minimum confidence level for predictions (0.0 - 1.0)
                </small>
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.enableBiasChecking}
                    onChange={(e) =>
                      handleSettingChange(
                        "enableBiasChecking",
                        e.target.checked
                      )
                    }
                  />
                  <span>Enable Bias Checking</span>
                </label>
                <small>Automatically check for model bias</small>
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.autoRetrainEnabled}
                    onChange={(e) =>
                      handleSettingChange(
                        "autoRetrainEnabled",
                        e.target.checked
                      )
                    }
                  />
                  <span>Auto-Retrain Models</span>
                </label>
                <small>Automatically retrain models with new data</small>
              </div>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="settings-section">
            <h3>🔐 Security Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>JWT Expiration (hours)</label>
                <input
                  type="number"
                  value={settings.jwtExpirationHours}
                  onChange={(e) =>
                    handleSettingChange(
                      "jwtExpirationHours",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>Minimum Password Length</label>
                <input
                  type="number"
                  value={settings.passwordMinLength}
                  onChange={(e) =>
                    handleSettingChange(
                      "passwordMinLength",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>Session Timeout (minutes)</label>
                <input
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) =>
                    handleSettingChange(
                      "sessionTimeout",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.enableTwoFactor}
                    onChange={(e) =>
                      handleSettingChange("enableTwoFactor", e.target.checked)
                    }
                  />
                  <span>Enable Two-Factor Authentication</span>
                </label>
                <small>Require 2FA for admin accounts</small>
              </div>
            </div>
          </div>
        );

      case "email":
        return (
          <div className="settings-section">
            <h3>📧 Email Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>SMTP Server</label>
                <input
                  type="text"
                  value={settings.smtpServer}
                  onChange={(e) =>
                    handleSettingChange("smtpServer", e.target.value)
                  }
                  className="admin-input"
                  placeholder="smtp.gmail.com"
                />
              </div>
              <div className="setting-item">
                <label>SMTP Port</label>
                <input
                  type="number"
                  value={settings.smtpPort}
                  onChange={(e) =>
                    handleSettingChange("smtpPort", parseInt(e.target.value))
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>SMTP Username</label>
                <input
                  type="text"
                  value={settings.smtpUsername}
                  onChange={(e) =>
                    handleSettingChange("smtpUsername", e.target.value)
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>SMTP Password</label>
                <input
                  type="password"
                  value={settings.smtpPassword}
                  onChange={(e) =>
                    handleSettingChange("smtpPassword", e.target.value)
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.enableEmailNotifications}
                    onChange={(e) =>
                      handleSettingChange(
                        "enableEmailNotifications",
                        e.target.checked
                      )
                    }
                  />
                  <span>Enable Email Notifications</span>
                </label>
                <small>Send email notifications for important events</small>
              </div>
            </div>
          </div>
        );

      case "backup":
        return (
          <div className="settings-section">
            <h3>💾 Backup Settings</h3>
            <div className="settings-grid">
              <div className="setting-item">
                <label>Backup Frequency (days)</label>
                <input
                  type="number"
                  value={settings.backupFrequencyDays}
                  onChange={(e) =>
                    handleSettingChange(
                      "backupFrequencyDays",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label>Retention Period (days)</label>
                <input
                  type="number"
                  value={settings.retentionDays}
                  onChange={(e) =>
                    handleSettingChange(
                      "retentionDays",
                      parseInt(e.target.value)
                    )
                  }
                  className="admin-input"
                />
              </div>
              <div className="setting-item">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.autoBackupEnabled}
                    onChange={(e) =>
                      handleSettingChange("autoBackupEnabled", e.target.checked)
                    }
                  />
                  <span>Enable Automatic Backups</span>
                </label>
                <small>Automatically backup database and files</small>
              </div>
              <div className="setting-item">
                <button className="admin-btn">💾 Create Manual Backup</button>
                <small>Create an immediate backup of all data</small>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="system-settings">
      {/* Header */}
      <div className="admin-card">
        <div className="admin-card-header">
          <h2>
            <span>⚙️</span>
            System Settings
          </h2>
          <p>Configure platform settings, security, and system preferences</p>
        </div>

        {/* Settings Navigation */}
        <div className="settings-nav">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`settings-nav-btn ${
                activeSection === section.id ? "active" : ""
              }`}
            >
              <span className="nav-icon">{section.icon}</span>
              <span className="nav-label">{section.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="settings-content">{renderSettingsSection()}</div>

        {/* Action Buttons */}
        <div className="settings-actions">
          <div className="action-group">
            <button
              onClick={handleSaveSettings}
              disabled={loading}
              className="admin-btn"
            >
              {loading ? "💾 Saving..." : "💾 Save Settings"}
            </button>
            <button
              onClick={handleResetToDefaults}
              className="admin-btn admin-btn-secondary"
            >
              🔄 Reset to Defaults
            </button>
          </div>
          <div className="action-group">
            <button
              onClick={handleExportSettings}
              className="admin-btn admin-btn-secondary"
            >
              📤 Export Settings
            </button>
            <label className="admin-btn admin-btn-secondary file-input-label">
              📥 Import Settings
              <input
                type="file"
                accept=".json"
                onChange={handleImportSettings}
                style={{ display: "none" }}
              />
            </label>
          </div>
        </div>
      </div>

      <style jsx>{`
        .settings-nav {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 2rem;
          overflow-x: auto;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 1rem;
        }

        .settings-nav-btn {
          background: none;
          border: none;
          padding: 0.75rem 1rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #718096;
          font-weight: 500;
          transition: all 0.3s ease;
          border-radius: 8px;
          white-space: nowrap;
        }

        .settings-nav-btn:hover {
          color: #4a5568;
          background: rgba(102, 126, 234, 0.05);
        }

        .settings-nav-btn.active {
          color: #667eea;
          background: rgba(102, 126, 234, 0.1);
        }

        .nav-icon {
          font-size: 1.1rem;
        }

        .nav-label {
          font-size: 0.9rem;
        }

        .settings-content {
          margin-bottom: 2rem;
        }

        .settings-section h3 {
          margin: 0 0 1.5rem 0;
          color: #2d3748;
          font-size: 1.25rem;
        }

        .settings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .setting-item {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .setting-item label {
          font-weight: 500;
          color: #4a5568;
          font-size: 0.9rem;
        }

        .checkbox-label {
          display: flex !important;
          flex-direction: row !important;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
        }

        .checkbox-label input[type="checkbox"] {
          margin: 0;
        }

        .setting-item small {
          color: #718096;
          font-size: 0.8rem;
          margin-top: 0.25rem;
        }

        .settings-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 2rem;
          border-top: 1px solid #e2e8f0;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .action-group {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        .file-input-label {
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .settings-nav {
            gap: 0.25rem;
          }

          .settings-nav-btn {
            padding: 0.5rem 0.75rem;
          }

          .nav-label {
            display: none;
          }

          .settings-grid {
            grid-template-columns: 1fr;
          }

          .settings-actions {
            flex-direction: column;
            align-items: stretch;
          }

          .action-group {
            justify-content: center;
          }
        }
      `}</style>
    </div>
  );
};

export default SystemSettings;
