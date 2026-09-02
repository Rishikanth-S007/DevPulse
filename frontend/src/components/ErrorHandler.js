import React from "react";

function ErrorHandler({ error }) {
  return (
    <div className="error-boundary">
      <p>{error}</p>
    </div>
  );
}

export default ErrorHandler;
