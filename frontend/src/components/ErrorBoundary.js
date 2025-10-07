// Error boundary component to catch React errors
import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details
    console.error("🚨 Error Boundary caught an error:", error);
    console.error("Error Info:", errorInfo);

    this.setState({
      error: error,
      errorInfo: errorInfo,
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: "20px",
            margin: "20px",
            border: "1px solid #red",
            borderRadius: "8px",
            backgroundColor: "#ffe6e6",
          }}
        >
          <h2>🚨 Something went wrong</h2>
          <details style={{ whiteSpace: "pre-wrap" }}>
            <summary>Click for error details</summary>
            <div>
              <strong>Error:</strong>{" "}
              {this.state.error && this.state.error.toString()}
            </div>
            <div>
              <strong>Component Stack:</strong>{" "}
              {this.state.errorInfo.componentStack}
            </div>
          </details>
          <button
            onClick={() =>
              this.setState({ hasError: false, error: null, errorInfo: null })
            }
            style={{
              marginTop: "10px",
              padding: "8px 16px",
              backgroundColor: "#007bff",
              color: "white",
              border: "none",
              borderRadius: "4px",
            }}
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
