import React, { useState } from "react";
import { Layout, Menu, Button } from "antd";
import { useSelector } from "react-redux";
import { useNavigate, Outlet } from "react-router-dom";
import authService from "../services/authService";

const { Sider, Header, Content } = Layout;

function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const auth = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const isAdmin = auth.user && auth.user.role === "ROLE_ADMIN";

  const menuItems = [
    { key: "/repositories", label: "Repositories" },
    { key: "/commits", label: "Commit Activity" },
    { key: "/pull-requests", label: "Pull Requests" },
    { key: "/issues", label: "Issue Tracker" },
    { key: "/productivity", label: "Productivity Score" },
    { key: "/reports", label: "Reports" },
  ];

  if (isAdmin) {
    menuItems.push({ key: "/admin", label: "Admin Panel" });
  }

  const handleMenuClick = ({ key }) => {
    navigate(key);
  };

  const handleLogout = () => {
    authService.logout();
    navigate("/login");
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div className="logo" style={{ color: "#fff", padding: 16 }}>
          DevPulse
        </div>
        <Menu
          theme="dark"
          mode="inline"
          onClick={handleMenuClick}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: "#fff",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "0 24px",
          }}
        >
          <Button onClick={handleLogout}>Logout</Button>
        </Header>
        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default MainLayout;
