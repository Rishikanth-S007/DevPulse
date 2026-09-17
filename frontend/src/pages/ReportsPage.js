import React, { useState, useEffect } from "react";
import { Tabs, List, Button, Modal, Descriptions } from "antd";
import { jsPDF } from "jspdf";
import api from "../services/api";

function ReportsPage() {
  const [teamReports, setTeamReports] = useState([]);
  const [repoReports, setRepoReports] = useState([]);
  const [activityReports, setActivityReports] = useState([]);
  const [detailReport, setDetailReport] = useState(null);

  useEffect(() => {
    api.get("/reports/team").then((res) => setTeamReports(res.data || []));
    api.get("/reports/repository").then((res) => setRepoReports(res.data || []));
    api.get("/reports/activity").then((res) => setActivityReports(res.data || []));
  }, []);

  const handleDownload = (report) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`${report.reportType} Report`, 15, 20);
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`Generated: ${new Date(report.generatedAt).toLocaleString()}`, 15, 28);
    doc.setTextColor(20);
    doc.setFontSize(12);
    const lines = doc.splitTextToSize(report.summary, 180);
    doc.text(lines, 15, 42);
    doc.save(`${report.reportType.toLowerCase()}-report-${report.id}.pdf`);
  };

  const renderReportList = (reports) => (
    <List
      itemLayout="vertical"
      dataSource={reports}
      renderItem={(report) => (
        <List.Item
          key={report.id}
          actions={[
            <Button key="download" size="small" onClick={() => handleDownload(report)}>
              Download PDF
            </Button>,
            <Button key="view" size="small" type="link" onClick={() => setDetailReport(report)}>
              View Details
            </Button>,
          ]}
        >
          <List.Item.Meta
            title={report.reportType}
            description={new Date(report.generatedAt).toLocaleString()}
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

      <Modal
        title={detailReport ? `${detailReport.reportType} Report` : "Report Details"}
        open={!!detailReport}
        onCancel={() => setDetailReport(null)}
        footer={[
          <Button key="close" onClick={() => setDetailReport(null)}>
            Close
          </Button>,
          <Button
            key="download"
            type="primary"
            onClick={() => detailReport && handleDownload(detailReport)}
          >
            Download PDF
          </Button>,
        ]}
      >
        {detailReport && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Report Type">{detailReport.reportType}</Descriptions.Item>
            <Descriptions.Item label="Generated At">
              {new Date(detailReport.generatedAt).toLocaleString()}
            </Descriptions.Item>
            <Descriptions.Item label="Summary">{detailReport.summary}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
}

export default ReportsPage;