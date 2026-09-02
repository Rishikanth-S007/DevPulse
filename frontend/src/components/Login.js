import React, { useState } from "react";

// Generic, RTL-testable login form component.
// Distinct from pages/LoginPage.js, which is the Ant-Design-based routed page
// used in the actual app — this component targets the accessibility-query
// style requirements from the SRS (getByLabelText / getByPlaceholderText).
function Login({ onSubmit }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit({ email, password });
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        aria-label="email"
        placeholder="e.g. admin@devpulse.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        aria-label="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit">Login</button>
    </form>
  );
}

export default Login;
