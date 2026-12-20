import { Component, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { logFrontendError } from "./utils/logger";

window.addEventListener("error", (event) => {
  logFrontendError(
    "WINDOW",
    event.message || "Uncaught error",
    event.error?.stack || `${event.filename}:${event.lineno}`
  );
});

window.addEventListener("unhandledrejection", (event) => {
  const reason = event.reason;
  logFrontendError(
    "PROMISE",
    reason?.message || String(reason || "Unhandled promise rejection"),
    reason?.stack || ""
  );
});

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || "Unexpected render error" };
  }

  componentDidCatch(error, info) {
    logFrontendError(
      "REACT",
      error?.message || "React render error",
      info?.componentStack || error?.stack || ""
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#050505] px-4 text-center text-[#F5F5F7]">
          <h1 className="text-xl font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-[#6D28D9] px-4 py-2 text-sm font-semibold text-white"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
