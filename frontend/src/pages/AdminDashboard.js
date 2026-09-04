import React, { useState, useEffect } from "react";
import { Table, Row, Col, Statistic, Card, Tag, Button } from "antd";
import api from "../services/api";

const roleColor = {
  ROLE_ADMIN: "red",
  ROLE_MANAGER: "blue",
  ROLE_DEVELOPER: "green",
};

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/users").then((res) => setUsers(res.data || []));
    api.get("/admin/stats").then((res) => setStats(res.data));
  }, []);

  const columns = [
    { title: "Full Name", dataIndex: "fullName", key: "fullName" },
    { title: "Username", dataIndex: "username", key: "username" },
    { title: "Email", dataIndex: "email", key: "email" },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      render: (role) => <Tag color={roleColor[role] || "default"}>{role}</Tag>,
    },
    {
      title: "Actions",
      key: "actions",
      render: () => (
        <>
          <Button size="small">Edit</Button>{" "}
          <Button size="small" danger>
            Deactivate
          </Button>
        </>
      ),
    },
  ];

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p>System health and user management, visible to admins only.</p>
        </div>
      </div>

      {stats && (
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic title="Total Users" value={stats.totalUsers} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="System Health" value={stats.systemStatus} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Total Repositories" value={stats.totalRepositories} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Pending Requests" value={stats.pendingPRs} />
            </Card>
          </Col>
        </Row>
      )}

      <Table rowKey="id" columns={columns} dataSource={users} />
    </div>
  );
}

export default AdminDashboard;
