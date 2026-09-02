import React from "react";
import { Form, Input, Button, Select, message } from "antd";
import { useNavigate } from "react-router-dom";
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
      message.success("Registration successful! Please log in.");
      navigate("/login");
    } catch (err) {
      const apiMessage =
        (err.response && err.response.data && err.response.data) ||
        "Registration failed";
      message.error(String(apiMessage));
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "60px auto" }}>
      <h2>Create your DevPulse account</h2>
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item
          label="Full Name"
          name="fullName"
          rules={[{ required: true, message: "Full name is required" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Email is required" },
            { type: "email", message: "Enter a valid email address" },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Username"
          name="username"
          rules={[{ required: true, message: "Username is required" }]}
        >
          <Input />
        </Form.Item>
        <Form.Item
          label="Password"
          name="password"
          rules={[
            { required: true, message: "Password is required" },
            { min: 6, message: "Password must be at least 6 characters" },
          ]}
        >
          <Input.Password />
        </Form.Item>
        <Form.Item
          label="Role"
          name="role"
          rules={[{ required: true, message: "Please select a role" }]}
        >
          <Select placeholder="Select a role">
            <Option value="ROLE_ADMIN">Admin</Option>
            <Option value="ROLE_MANAGER">Manager</Option>
            <Option value="ROLE_DEVELOPER">Developer</Option>
          </Select>
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" block>
            Register
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}

export default RegisterPage;
