import React, { useState, useEffect } from 'react';
import { Card, PageHeader, Badge, LoadingState } from '../components/UI';
import { BriefFrequency, ExecutiveBriefReport, fetchExecutiveBrief } from '../api/client';

export const ReportsPage: React.FC = () => {
  const [frequency, setFrequency] = useState<BriefFrequency>('DAILY');
  const [loading, setLoading] = useState<boolean>(true);
  const [report, setReport] = useState<ExecutiveBriefReport | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchExecutiveBrief(frequency).then((data) => {
      if (active) {
        setReport(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [frequency]);

  const handlePrintPreview = () => {
    window.print();
  };

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Executive Brief Reports (Daily & Weekly)"
          subtitle="Structured, export-ready summary layout optimized for both screen reading and print preview."
        />

        <Card title="خيارات التقرير والتصدير (Report Controls)">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div role="group" aria-label="Select Report Frequency" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                aria-pressed={frequency === 'DAILY'}
                onClick={() => setFrequency('DAILY')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #1a202c',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  backgroundColor: frequency === 'DAILY' ? '#1a202c' : '#ffffff',
                  color: frequency === 'DAILY' ? '#ffffff' : '#1a202c',
                }}
              >
                Daily Brief (24h)
              </button>
              <button
                type="button"
                aria-pressed={frequency === 'WEEKLY'}
                onClick={() => setFrequency('WEEKLY')}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #1a202c',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  backgroundColor: frequency === 'WEEKLY' ? '#1a202c' : '#ffffff',
                  color: frequency === 'WEEKLY' ? '#ffffff' : '#1a202c',
                }}
              >
                Weekly Brief (7D)
              </button>
            </div>

            <button
              type="button"
              onClick={handlePrintPreview}
              style={{
                padding: '9px 18px',
                backgroundColor: '#276749',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Print / Export PDF Preview
            </button>
          </div>
        </Card>
      </div>

      {loading || !report ? (
        <LoadingState />
      ) : (
        <article
          aria-label={report.title}
          className="print-report-sheet"
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e0',
            borderRadius: '10px',
            padding: '28px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
          }}
        >
          {/* Report Header */}
          <div style={{ borderBottom: '2px solid #1a202c', paddingBottom: '16px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
              <Badge type="info" text={`Report ID: ${report.reportId}`} />
              <span style={{ fontSize: '13px', color: '#4a5568' }}>Generated: {report.generatedAtUtc}</span>
            </div>
            <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', color: '#1a202c' }}>{report.title}</h2>
            <div style={{ fontSize: '13px', color: '#4a5568' }}>
              <strong>Period Covered:</strong> {report.periodCovered} | <strong>Source:</strong> {report.preparedBy}
            </div>
          </div>

          {/* Executive Summary */}
          <section style={{ marginBottom: '22px' }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#1a202c' }}>Executive Summary (الملخص التنفيذي)</h3>
            <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.65, color: '#2d3748' }}>{report.executiveSummary}</p>
          </section>

          {/* Key Metrics Snapshot */}
          <section style={{ marginBottom: '22px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#1a202c' }}>Key Period Metrics (مؤشرات الفترة الرئيسية)</h3>
            <div className="kpi-grid" style={{ marginBottom: 0 }}>
              {report.keyMetrics.map((m) => (
                <div
                  key={m.label}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    padding: '12px',
                    backgroundColor: '#f7fafc',
                  }}
                >
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568' }}>{m.label}</div>
                  <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a202c', margin: '4px 0' }}>{m.value}</div>
                  <div style={{ fontSize: '12px', color: '#4a5568' }}>
                    {m.period} | {m.unit} | <strong>{m.delta}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Structured Analytical Highlights */}
          <section style={{ marginBottom: '22px' }}>
            <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', color: '#1a202c' }}>Analytical Highlights (أبرز الملاحظات التحليلية)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {report.highlights.map((item) => (
                <div
                  key={item.section}
                  style={{
                    padding: '12px 14px',
                    borderLeft: '4px solid #2b6cb0',
                    backgroundColor: '#f7fafc',
                    borderRadius: '4px',
                  }}
                >
                  <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#1a202c', marginBottom: '4px' }}>
                    {item.section}
                  </div>
                  <div style={{ fontSize: '14px', color: '#2d3748', lineHeight: 1.55 }}>{item.detail}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Methodology Footer */}
          <footer style={{ borderTop: '1px solid #cbd5e0', paddingTop: '12px', fontSize: '12px', color: '#4a5568' }}>
            <strong>Data Provenance &amp; Scope:</strong> {report.methodologyNote}
          </footer>
        </article>
      )}
    </div>
  );
};