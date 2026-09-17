import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, Select, Tag, message } from "antd";
import api from "../services/api";

const { Option } = Select;

const statusColor = { OPEN: "blue", CLOSED: "green" };
const priorityColor = { HIGH: "red", MEDIUM: "gold", LOW: "default" };

function IssueTracker() {
  const [issues, setIssues] = useState([]);
  const [repositories, setRepositories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const loadData = () => {
    // /repositories/owned instead of /repositories — the plain endpoint is
    // ADMIN/DEVELOPER only and 403'd for Manager, which failed this whole
    // Promise.all (and therefore the whole page) even though /issues was fine.
    Promise.all([api.get("/issues"), api.get("/repositories/owned")])
      .then(([issuesRes, reposRes]) => {
        setIssues(issuesRes.data || []);
        setRepositories(reposRes.data || []);
      })
      .catch(() => message.error("Unable to load issue data"));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReportIssue = async () => {
    try {
      const values = await form.validateFields();
      await api.post("/issues", {
        title: values.title,
        status: "OPEN",
        priority: values.priority,
        repository: { id: values.repositoryId },
      });
      message.success("Issue reported successfully");
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (err) {
      message.error("Unable to report issue");
    }
  };

  const handleToggleStatus = async (issue) => {
    const newStatus = issue.status === "OPEN" ? "CLOSED" : "OPEN";
    try {
      await api.put(`/issues/${issue.id}`, { ...issue, status: newStatus });
      loadData();
    } catch (err) {
      message.error("Unable to update issue status");
    }
  };

  const columns = [
    { title: "Title", dataIndex: "title", key: "title" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color={statusColor[status]}>{status}</Tag>,
    },
    {
      title: "Priority",
      dataIndex: "priority",
      key: "priority",
      render: (priority) => <Tag color={priorityColor[priority]}>{priority}</Tag>,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, issue) => (
        <Button size="small" onClick={() => handleToggleStatus(issue)}>
          Mark as {issue.status === "OPEN" ? "CLOSED" : "OPEN"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Issue Tracker</h2>
          <p>Open and closed issues across every repository you have access to.</p>
        </div>
        <Button type="primary" onClick={() => setModalOpen(true)}>
          Report Issue
        </Button>
      </div>

      <Table rowKey="id" columns={columns} dataSource={issues} />

      <Modal
        title="Report an Issue"
        open={modalOpen}
        onOk={handleReportIssue}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Repository" name="repositoryId" rules={[{ required: true }]}>
            <Select>
              {repositories.map((r) => (
                <Option key={r.id} value={r.id}>
                  {r.repoName}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item label="Title" name="title" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Priority" name="priority" rules={[{ required: true }]}>
            <Select>
              <Option value="HIGH">HIGH</Option>
              <Option value="MEDIUM">MEDIUM</Option>
              <Option value="LOW">LOW</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default IssueTracker;