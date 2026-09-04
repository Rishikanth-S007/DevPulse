import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, Select, Tag, message } from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import { useSelector } from "react-redux";
import api from "../services/api";

const { Option } = Select;
const { TextArea } = Input;

const statusIcon = {
  OPEN: <SyncOutlined spin style={{ color: "#1677ff" }} />,
  MERGED: <CheckCircleOutlined style={{ color: "green" }} />,
  REJECTED: <CloseCircleOutlined style={{ color: "red" }} />,
  REVIEWING: <SyncOutlined style={{ color: "#faad14" }} />,
};

function PullRequestDashboard() {
  const [pullRequests, setPullRequests] = useState([]);
  const [repositories, setRepositories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const auth = useSelector((state) => state.auth);
  const role = auth.user ? auth.user.role : null;
  const canManage = role === "ROLE_ADMIN" || role === "ROLE_MANAGER";

  const loadData = () => {
    Promise.all([api.get("/pullrequests"), api.get("/repositories/owned")])
      .then(([prRes, repoRes]) => {
        setPullRequests(prRes.data || []);
        setRepositories(repoRes.data || []);
      })
      .catch(() => message.error("Unable to load pull requests"));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePR = async () => {
    try {
      const values = await form.validateFields();
      await api.post("/pullrequests", {
        title: values.title,
        description: values.description,
        repositoryId: values.repositoryId,
      });
      message.success("Pull request created");
      setModalOpen(false);
      form.resetFields();
      loadData();
    } catch (err) {
      message.error("Unable to create pull request");
    }
  };

  const handleMerge = async (id) => {
    try {
      await api.put(`/pullrequests/${id}/merge`);
      message.success("Pull request merged");
      loadData();
    } catch (err) {
      message.error("Unable to merge pull request");
    }
  };

  const handleReject = async (id) => {
    try {
      await api.put(`/pullrequests/${id}/reject`);
      message.success("Pull request rejected");
      loadData();
    } catch (err) {
      message.error("Unable to reject pull request");
    }
  };

  const columns = [
    { title: "Title", dataIndex: "title", key: "title" },
    { title: "Author", dataIndex: ["createdBy", "username"], key: "author" },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => (
        <span>
          {statusIcon[status]} {status}
        </span>
      ),
    },
    { title: "Repository", dataIndex: ["repository", "repoName"], key: "repo" },
    { title: "Created At", dataIndex: "createdAt", key: "createdAt" },
  ];

  if (canManage) {
    columns.push({
      title: "Actions",
      key: "actions",
      render: (_, pr) => (
        <>
          <Button size="small" onClick={() => handleMerge(pr.id)}>
            Merge
          </Button>{" "}
          <Button size="small" danger onClick={() => handleReject(pr.id)}>
            Reject
          </Button>
        </>
      ),
    });
  }

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Pull Request Workflow</h2>
          <p>Track review status from open through merged or rejected.</p>
        </div>
        <Button type="primary" onClick={() => setModalOpen(true)}>
          Create PR
        </Button>
      </div>

      <Table rowKey="id" columns={columns} dataSource={pullRequests} />

      <Modal
        title="Create Pull Request"
        open={modalOpen}
        onOk={handleCreatePR}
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
          <Form.Item label="Description" name="description" rules={[{ required: true }]}>
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default PullRequestDashboard;
