import React, { useState, useEffect } from "react";
import { Tabs, List, Button } from "antd";
import api from "../services/api";

function ReportsPage() {
  const [teamReports, setTeamReports] = useState([]);
  const [repoReports, setRepoReports] = useState([]);
  const [activityReports, setActivityReports] = useState([]);

  useEffect(() => {
    api.get("/reports/team").then((res) => setTeamReports(res.data || []));
    api.get("/reports/repository").then((res) => setRepoReports(res.data || []));
    api.get("/reports/activity").then((res) => setActivityReports(res.data || []));
  }, []);

  const renderReportList = (reports) => (
    <List
      itemLayout="vertical"
      dataSource={reports}
      renderItem={(report) => (
        <List.Item
          key={report.id}
          actions={[
            <Button key="download" size="small">
              Download PDF
            </Button>,
            <Button key="view" size="small" type="link">
              View Details
            </Button>,
          ]}
        >
          <List.Item.Meta
            title={report.reportType}
            description={report.generatedAt}
          />
          {report.summary}
        </List.Item>
      )}
    />
  );

  const items = [
    { key: "team", label: "Team Reports", children: renderReportList(teamReports) },
    { key: "repository", label: "Repository Reports", children: renderReportList(repoReports) },
    { key: "activity", label: "Activity Reports", children: renderReportList(activityReports) },
  ];

  return (
    <div>
      <div className="dp-page-header">
        <div>
          <h2>Reports</h2>
          <p>Auto-generated summaries across your team, repositories, and activity.</p>
        </div>
      </div>
      <Tabs items={items} />
    </div>
  );
}

export default ReportsPage;
