import React, { useState, useEffect } from "react";
import { Table, Button, Modal, Form, Input, Select, message, Tag } from "antd";
import { GithubOutlined, CodeOutlined } from "@ant-design/icons";
import repositoryService from "../services/repositoryService";

const { Option } = Select;

function RepositoryManagement() {
  const [repositories, setRepositories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRepo, setEditingRepo] = useState(null);
  const [form] = Form.useForm();

  const loadRepositories = () => {
    // /repositories/owned works for every role — Admin/Manager see everything,
    // Developers see their own. Plain /repositories is ADMIN/DEVELOPER only,
    // which is why this screen was failing for Manager logins.
    repositoryService
      .getOwned()
      .then((res) => setRepositories(res.data || []))
      .catch(() => message.error("Unable to load repositories"));
  };

  useEffect(() => {
    loadRepositories();
  }, []);

  const openAddModal = () => {
    setEditingRepo(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (repo) => {
    setEditingRepo(repo);
    form.setFieldsValue(repo);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await repositoryService.remove(id);
      message.success("Repository deleted successfully.");
      loadRepositories();
    } catch (err) {
      message.error("Unable to delete repository");
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      if (editingRepo) {
        await repositoryService.update(editingRepo.id, values);
        message.success("Repository updated successfully.");
      } else {
        await repositoryService.create(values);
        message.success("Repository created successfully.");
      }
      setModalOpen(false);
      loadRepositories();
    } catch (err) {
      message.error("Unable to save repository details");
    }
  };

  const columns = [
    {
      title: "Platform",
      dataIndex: "platform",
      key: "platform",
      render: (platform) =>
        platform === "GITHUB" ? (
          <Tag icon={<GithubOutlined />}>GitHub</Tag>
        ) : (
          <Tag icon={<CodeOutlined />}>GitLab</Tag>
        ),
    },
    { title: "Repository Name", dataIndex: "repoName", key: "repoName" },
    { title: "Owner", dataIndex: "owner", key: "owner" },
    {
      title: "URL",
      dataIndex: "repoUrl",
      key: "repoUrl",
      render: (url) => <span className="dp-mono">{url}</span>,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, repo) => (
        <>
          <Button size="small" onClick={() => openEditModal(repo)}>
            Edit
          </Button>{" "}
          <Button size="small" danger onClick={() => handleDelete(repo.id)}>
            Delete
          </Button>
        </>
      ),
    },
  ];

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Repositories</h2>
          <p>Linked GitHub and GitLab repositories tracked by DevPulse.</p>
        </div>
        <Button type="primary" onClick={openAddModal}>
          Add Repository
        </Button>
      </div>

      <Table rowKey="id" columns={columns} dataSource={repositories} />

      <Modal
        title={editingRepo ? "Edit Repository" : "Add Repository"}
        open={modalOpen}
        onOk={handleModalOk}
        onCancel={() => setModalOpen(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item label="Platform" name="platform" rules={[{ required: true }]}>
            <Select>
              <Option value="GITHUB">GitHub</Option>
              <Option value="GITLAB">GitLab</Option>
            </Select>
          </Form.Item>
          <Form.Item label="Repository Name" name="repoName" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Owner" name="owner" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Repository URL" name="repoUrl" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default RepositoryManagement;
