import React, { useState, useEffect } from "react";
import { Table, Row, Col, Statistic, Card } from "antd";
import { useSelector } from "react-redux";
import api from "../services/api";

function ProductivityScore() {
  const auth = useSelector((state) => state.auth);
  const role = auth.user ? auth.user.role : null;
  const isAdminOrManager = role === "ROLE_ADMIN" || role === "ROLE_MANAGER";

  const [allScores, setAllScores] = useState([]);
  const [myScore, setMyScore] = useState(null);

  useEffect(() => {
    if (isAdminOrManager) {
      api.get("/productivity/all").then((res) => setAllScores(res.data || []));
    } else {
      api.get("/productivity/me").then((res) => setMyScore(res.data));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminOrManager]);

  const columns = [
    { title: "Developer", dataIndex: "fullName", key: "fullName" },
    {
      title: "Commits",
      dataIndex: "commits",
      key: "commits",
      sorter: (a, b) => a.commits - b.commits,
    },
    {
      title: "Merged PRs",
      dataIndex: "mergedPrs",
      key: "mergedPrs",
      sorter: (a, b) => a.mergedPrs - b.mergedPrs,
    },
    {
      title: "Resolved Issues",
      dataIndex: "resolvedIssues",
      key: "resolvedIssues",
      sorter: (a, b) => a.resolvedIssues - b.resolvedIssues,
    },
    {
      title: "Total Score",
      dataIndex: "totalScore",
      key: "totalScore",
      sorter: (a, b) => a.totalScore - b.totalScore,
      defaultSortOrder: "descend",
    },
  ];

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Productivity Score</h2>
          <p>Commits, merged PRs, and resolved issues, weighted into one score.</p>
        </div>
      </div>

      {isAdminOrManager ? (
        <>
          <h3>Team Productivity Rankings</h3>
          <Table rowKey="username" columns={columns} dataSource={allScores} />
        </>
      ) : myScore ? (
        <Row gutter={16}>
          <Col span={6}>
            <Card>
              <Statistic title="Total Score" value={myScore.totalScore} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Commits" value={myScore.commits} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Merged PRs" value={myScore.mergedPrs} />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic title="Resolved Issues" value={myScore.resolvedIssues} />
            </Card>
          </Col>
        </Row>
      ) : null}
    </div>
  );
}

export default ProductivityScore;
