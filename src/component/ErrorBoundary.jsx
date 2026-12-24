import React from "react";

/**
 * Stops one broken screen from blanking the whole app. Without this, a component
 * that reads a property off a response the backend never returned takes the
 * entire tree down with it, which is easy to hit while the API is incomplete.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Render error:", error, info?.componentStack);
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
        <h1 className="text-xl font-semibold">Trang này gặp lỗi</h1>
        <p className="max-w-lg text-sm text-gray-500">
          {this.state.error?.message || "Unknown error"}
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={this.handleReset}
            className="rounded-full bg-blue-700 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Thử lại
          </button>
          <a
            href="/"
            className="rounded-full border border-gray-300 px-5 py-2 text-sm font-semibold hover:bg-gray-50"
          >
            Về trang chủ
          </a>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
