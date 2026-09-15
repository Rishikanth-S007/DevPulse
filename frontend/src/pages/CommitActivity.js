import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, Select, Tag, message } from "antd";
import { useSelector } from "react-redux";
import api from "../services/api";

const { Option } = Select;

const statusColor = {
  VERIFIED: "green",
  REJECTED: "red",
  PENDING: "gold",
};

function CommitActivity() {
  const [repositories, setRepositories] = useState([]);
  const [commits, setCommits] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const auth = useSelector((state) => state.auth);
  const username = auth.user ? auth.user.username : "";

  useEffect(() => {
    // /repositories/owned instead of /repositories — the plain endpoint is
    // ADMIN/DEVELOPER only and 500'd for Manager logins hitting this dropdown.
    api.get("/repositories/owned").then((res) => setRepositories(res.data || []));
  }, []);

  const loadCommits = (repoId) => {
    const url = repoId ? `/commits/${repoId}` : "/commits";
    api
      .get(url)
      .then((res) => setCommits(res.data || []))
      .catch(() => message.error("Unable to load commit activity"));
  };

  useEffect(() => {
    loadCommits(selectedRepo);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRepo]);

  const handleAddActivity = async () => {
    try {
      const values = await form.validateFields();
      await api.post("/commits", { ...values, author: username });
      message.success("Commit logged successfully");
      setModalOpen(false);
      form.resetFields();
      loadCommits(selectedRepo);
    } catch (err) {
      message.error("Unable to log commit");
    }
  };

  const columns = [
    { title: "Hash", dataIndex: "commitHash", key: "commitHash" },
    { title: "Message", dataIndex: "message", key: "message" },
    { title: "Author", dataIndex: "author", key: "author" },
    { title: "Repository", dataIndex: ["repository", "repoName"], key: "repo" },
    { title: "Date", dataIndex: "commitDate", key: "commitDate" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color={statusColor[status] || "default"}>{status}</Tag>,
    },
  ];

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Commit Activity</h2>
          <p>Verified and pending commits across your linked repositories.</p>
        </div>
        <Button type="primary" onClick={() => setModalOpen(true)}>
          Add Activity
        </Button>
      </div>

      <Select
        placeholder="Filter by repository"
        style={{ width: 260, marginBottom: 16 }}
        allowClear
        onChange={(value) => setSelectedRepo(value)}
      >
        {repositories.map((r) => (
          <Option key={r.id} value={r.id}>
            {r.repoName}
          </Option>
        ))}
      </Select>

      <Table rowKey="id" columns={columns} dataSource={commits} />

      <Modal
        title="Log a Commit"
        open={modalOpen}
        onOk={handleAddActivity}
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
          <Form.Item label="Commit Message" name="message" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Commit Hash (optional)" name="commitHash">
            <Input placeholder="Leave blank to auto-generate" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default CommitActivity;
