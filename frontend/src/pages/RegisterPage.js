import React from "react";
import { Form, Input, Button, Select, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import authService from "../services/authService";

const { Option } = Select;

function RegisterPage() {
  const navigate = useNavigate();

  const onFinish = async (values) => {
    try {
      await authService.register({
        fullName: values.fullName,
        email: values.email,
        username: values.username,
        password: values.password,
        role: values.role,
      });
      message.success("Account created — sign in to continue");
      navigate("/login");
    } catch (err) {
      const apiMessage =
        (err.response && err.response.data && err.response.data) ||
        "Registration failed";
      message.error(String(apiMessage));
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
        padding: "24px 0",
      }}
    >
      <div
        style={{
          width: 420,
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
        <h2 style={{ margin: "8px 0 24px 0", fontSize: 22 }}>Create your account</h2>

        <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
          <Form.Item
            label="Full name"
            name="fullName"
            rules={[{ required: true, message: "Full name is required" }]}
          >
            <Input size="large" />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Email is required" },
              { type: "email", message: "Enter a valid email address" },
            ]}
          >
            <Input size="large" />
          </Form.Item>
          <Form.Item
            label="Username"
            name="username"
            rules={[{ required: true, message: "Username is required" }]}
          >
            <Input size="large" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[
              { required: true, message: "Password is required" },
              { min: 6, message: "At least 6 characters" },
            ]}
          >
            <Input.Password size="large" />
          </Form.Item>
          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: "Select a role" }]}
          >
            {/* Admin is deliberately not offered here — there is exactly one
                admin account, seeded at startup, never created via registration. */}
            <Select size="large" placeholder="Select a role">
              <Option value="ROLE_MANAGER">Manager</Option>
              <Option value="ROLE_DEVELOPER">Developer</Option>
            </Select>
          </Form.Item>
          <Form.Item style={{ marginBottom: 12, marginTop: 8 }}>
            <Button type="primary" htmlType="submit" size="large" block>
              Create account
            </Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: "center", fontSize: 13, color: "var(--dp-muted)" }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;