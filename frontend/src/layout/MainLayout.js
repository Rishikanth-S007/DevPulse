import React, { useState } from "react";
import { Layout, Menu, Button } from "antd";
import { useSelector } from "react-redux";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import authService from "../services/authService";

const { Sider, Header, Content } = Layout;

const roleLabel = {
  ROLE_ADMIN: "Admin",
  ROLE_MANAGER: "Manager",
  ROLE_DEVELOPER: "Developer",
};

function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const auth = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const location = useLocation();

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
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
      >
        <div className="dp-brand">
          <span className="dp-brand-mark" />
          {!collapsed && <span className="dp-brand-name">DevPulse</span>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={handleMenuClick}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "0 24px",
            borderBottom: "1px solid #e7ebf0",
          }}
        >
          {auth.user && (
            <span className="dp-role-badge">
              {roleLabel[auth.user.role] || auth.user.role}
            </span>
          )}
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
