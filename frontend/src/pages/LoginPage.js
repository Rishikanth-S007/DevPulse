import React from "react";
import { Form, Input, Button, message } from "antd";
import { useDispatch } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import authService from "../services/authService";
import { loginSuccess } from "../store/slices/authSlice";

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      const data = await authService.login(values.username, values.password);
      dispatch(loginSuccess(data));
      message.success("Signed in");
      navigate("/repositories");
    } catch (err) {
      message.error("Username or password is incorrect");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--dp-navy)",
      }}
    >
      <div
        style={{
          width: 380,
          background: "#fff",
          borderRadius: 12,
          padding: "36px 32px",
          boxShadow: "0 20px 60px rgba(11,30,61,0.35)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span className="dp-brand-mark" style={{ background: "var(--dp-teal)" }} />
          <span style={{ fontWeight: 700, fontSize: 15, color: "var(--dp-navy)" }}>
            DevPulse
          </span>
        </div>
        <h2 style={{ margin: "8px 0 24px 0", fontSize: 22 }}>Sign in</h2>

        <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: "Enter your username" }]}
          >
            <Input size="large" autoFocus />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: "Enter your password" }]}
          >
            <Input.Password size="large" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 12, marginTop: 24 }}>
            <Button type="primary" htmlType="submit" size="large" block>
              Sign in
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", fontSize: 13, color: "var(--dp-muted)" }}>
          New to DevPulse? <Link to="/register">Create an account</Link>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
