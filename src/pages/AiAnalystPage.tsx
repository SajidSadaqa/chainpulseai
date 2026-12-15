import React, { useState, useEffect } from 'react';
import { Card, PageHeader, Badge, LoadingState } from '../components/UI';
import {
  AiAnalystResponse,
  SUGGESTED_ANALYST_QUESTIONS,
  UNSUPPORTED_QUESTION_SAMPLE,
  askChainPulseAnalyst,
} from '../api/client';

export const AiAnalystPage: React.FC = () => {
  const [questionInput, setQuestionInput] = useState<string>(SUGGESTED_ANALYST_QUESTIONS[0]);
  const [simulateApiError, setSimulateApiError] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [response, setResponse] = useState<AiAnalystResponse | null>(null);

  const runQuestion = async (q: string, forceError = simulateApiError) => {
    setLoading(true);
    const res = await askChainPulseAnalyst(q, { simulateApiError: forceError });
    setResponse(res);
    setLoading(false);
  };

  useEffect(() => {
    runQuestion(SUGGESTED_ANALYST_QUESTIONS[0], false);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runQuestion(questionInput, simulateApiError);
  };

  const handleSelectSuggested = (q: string) => {
    setQuestionInput(q);
    setSimulateApiError(false);
    runQuestion(q, false);
  };

  const handleTestUnsupported = () => {
    setQuestionInput(UNSUPPORTED_QUESTION_SAMPLE);
    setSimulateApiError(false);
    runQuestion(UNSUPPORTED_QUESTION_SAMPLE, false);
  };

  const handleTestApiFailure = () => {
    setSimulateApiError(true);
    runQuestion(questionInput, true);
  };

  return (
    <div>
      <PageHeader
        title="Ask ChainPulse — Grounded AI Analyst"
        subtitle="Transparent explanations tied explicitly to analysis periods, generation timestamps, and verified supporting metrics."
      />

      {/* Grounding & Security Boundary Banner */}
      <div
        role="note"
        style={{
          backgroundColor: '#ebf8ff',
          border: '1px solid #90cdf4',
          color: '#2c5282',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '18px',
          fontSize: '13px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <span>
          <strong>Fact-Grounded Pipeline:</strong> جميع الإجابات تُجلب من خط أنابيب الحقائق في الخادم (Server Fact Pipeline) ولا تقوم الواجهة باختراع أي أرقام أو استدعاء مفاتيح سرية.
        </span>
        <Badge type="info" text="Verified Metrics Only" />
      </div>

      {/* WEB-801: Question Input & Suggested Questions */}
      <Card
        title="اطرح سؤالاً حول بيانات المنصة (Ask ChainPulse)"
        subtitle="Select a suggested question or type your own query to inspect grounded metrics"
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <label htmlFor="analyst-question-input" style={{ fontSize: '14px', fontWeight: 600, color: '#2d3748' }}>
            سؤالك التحليلي (Analysis Question):
          </label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input
              id="analyst-question-input"
              type="text"
              value={questionInput}
              onChange={(e) => setQuestionInput(e.target.value)}
              placeholder="Ask about BTC momentum, 14d volatility, Parquet vs CSV, or ETH network fees..."
              style={{
                flex: 1,
                minWidth: '250px',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                fontSize: '14px',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '10px 18px',
                backgroundColor: '#2b6cb0',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              Ask Analyst
            </button>
          </div>
        </form>

        {/* Suggested Questions */}
        <div style={{ marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #edf2f7' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#2d3748', marginBottom: '8px' }}>
            أسئلة مقترحة موثقة (Suggested Questions):
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {SUGGESTED_ANALYST_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSelectSuggested(q)}
                style={{
                  padding: '6px 12px',
                  fontSize: '12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e0',
                  backgroundColor: questionInput === q && !simulateApiError ? '#edf2f7' : '#ffffff',
                  color: '#1a202c',
                  cursor: 'pointer',
                  fontWeight: 500,
                  textAlign: 'left',
                }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* TEAM-802: Guardrail & Error State Test Buttons */}
        <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #edf2f7' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568', marginBottom: '8px' }}>
            اختبار حالات الحدود والأخطاء (TEAM-802 Review Controls):
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleTestUnsupported}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                borderRadius: '6px',
                border: '1px solid #975a16',
                backgroundColor: '#fef3c7',
                color: '#92400e',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Test Unsupported Question
            </button>
            <button
              type="button"
              onClick={handleTestApiFailure}
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                borderRadius: '6px',
                border: '1px solid #9b2c2c',
                backgroundColor: '#fde8e8',
                color: '#9b1c1c',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Simulate API Failure
            </button>
          </div>
        </div>
      </Card>

      {loading && <LoadingState />}

      {/* TEAM-802: API Failure State */}
      {!loading && response && response.apiError && (
        <div
          role="alert"
          style={{
            backgroundColor: '#fff5f5',
            border: '1px solid #feb2b2',
            borderRadius: '10px',
            padding: '18px',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <Badge type="error" text="API FAILURE" />
            <strong style={{ color: '#9b2c2c', fontSize: '16px' }}>Analyst Fact Pipeline Unavailable</strong>
          </div>
          <p style={{ margin: '0 0 12px 0', color: '#742a2a', fontSize: '14px' }}>{response.apiError}</p>
          <button
            type="button"
            onClick={() => handleSelectSuggested(SUGGESTED_ANALYST_QUESTIONS[0])}
            style={{
              padding: '6px 14px',
              backgroundColor: '#9b2c2c',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            إعادة المحاولة بسؤال موثق
          </button>
        </div>
      )}

      {/* WEB-801, WEB-802 & TEAM-802: Response Area + Period/Time + Supporting Metrics */}
      {!loading && response && response.result && (
        <div className="two-col-grid">
          {/* Answer & Metadata Provenance */}
          <Card
            title={response.result.answerTitle}
            subtitle={`Query: "${response.result.question}"`}
          >
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <Badge
                type={response.result.status === 'SUPPORTED' ? 'success' : 'warning'}
                text={response.result.status === 'SUPPORTED' ? 'GROUNDED ANSWER' : 'UNSUPPORTED QUERY'}
              />
              <Badge type="info" text={`Period: ${response.result.analysisPeriod}`} />
            </div>

            <p style={{ fontSize: '15px', lineHeight: 1.65, color: '#1a202c', margin: '0 0 16px 0' }}>
              {response.result.summaryText}
            </p>

            {response.result.unsupportedReason && (
              <div
                style={{
                  backgroundColor: '#fffbeb',
                  border: '1px solid #f6e05e',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  color: '#744210',
                  marginBottom: '14px',
                }}
              >
                <strong>Boundary Guardrail:</strong> {response.result.unsupportedReason}
              </div>
            )}

            {/* WEB-802: Explicit Analysis Period & Generated Time */}
            <div
              style={{
                backgroundColor: '#f7fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '12px',
                fontSize: '12px',
                color: '#4a5568',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div>
                <strong>Analysis Period (فترة التحليل):</strong> {response.result.analysisPeriod}
              </div>
              <div>
                <strong>Generated Time (وقت التوليد):</strong> {response.result.generatedAtUtc}
              </div>
              <div>
                <strong>Fact Source (مصدر البيانات):</strong> {response.result.pipelineSource}
              </div>
            </div>
          </Card>

          {/* WEB-802: Supporting Metrics Near the Answer */}
          <Card
            title="Supporting Metrics (المقاييس الداعمة للإجابة)"
            subtitle="Exact underlying data points referenced by the explanation above"
          >
            {response.result.supportingMetrics.length === 0 ? (
              <div
                style={{
                  padding: '20px',
                  backgroundColor: '#f7fafc',
                  border: '1px dashed #cbd5e0',
                  borderRadius: '8px',
                  color: '#4a5568',
                  fontSize: '13px',
                }}
              >
                لا توجد مقاييس داعمة لأن السؤال خارج نطاق البيانات الموثقة. اختر أحد الأسئلة المقترحة أعلاه لعرض المقاييس المرتبطة بها.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {response.result.supportingMetrics.map((metric) => (
                  <div
                    key={metric.id}
                    style={{
                      backgroundColor: '#f7fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '14px', color: '#1a202c' }}>{metric.label}</div>
                      <div style={{ fontSize: '12px', color: '#4a5568' }}>
                        Period: {metric.period} | Unit: {metric.unit} | Source: {metric.source}
                      </div>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#2b6cb0' }}>{metric.value}</div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
};