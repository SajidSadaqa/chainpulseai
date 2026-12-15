import React, { useState, useEffect, useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import { Card, PageHeader, Badge, LoadingState } from '../components/UI';
import { EChartBox } from '../components/EChartBox';
import {
  MlPredictionResponse,
  BigDataBenchmarkReport,
  fetchMlPrediction,
  fetchBigDataBenchmark,
} from '../api/client';

export const MlLabPage: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  const [simulateUnavailable, setSimulateUnavailable] = useState<boolean>(false);
  const [loadingMl, setLoadingMl] = useState<boolean>(true);
  const [mlResponse, setMlResponse] = useState<MlPredictionResponse | null>(null);
  const [benchmark, setBenchmark] = useState<BigDataBenchmarkReport | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingMl(true);
    fetchMlPrediction(selectedSymbol, { simulateUnavailable }).then((res) => {
      if (active) {
        setMlResponse(res);
        setLoadingMl(false);
      }
    });
    return () => {
      active = false;
    };
  }, [selectedSymbol, simulateUnavailable]);

  useEffect(() => {
    let active = true;
    fetchBigDataBenchmark().then((report) => {
      if (active) setBenchmark(report);
    });
    return () => {
      active = false;
    };
  }, []);

  const latencyChartOption: EChartsOption = useMemo(() => {
    if (!benchmark) return {};
    const timeRows = benchmark.rows.filter((r) => r.unit === 'Seconds (s)');
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['CSV (Seconds)', 'Parquet / PySpark (Seconds)'], bottom: 0 },
      grid: { left: '55px', right: '25px', top: '30px', bottom: '45px' },
      xAxis: {
        type: 'category',
        data: timeRows.map((r) => r.metricName),
      },
      yAxis: {
        type: 'value',
        name: 'Seconds (s)',
        min: 0,
      },
      series: [
        {
          name: 'CSV (Seconds)',
          type: 'bar',
          data: timeRows.map((r) => r.csvValue),
          itemStyle: { color: '#718096' },
        },
        {
          name: 'Parquet / PySpark (Seconds)',
          type: 'bar',
          data: timeRows.map((r) => r.parquetPySparkValue),
          itemStyle: { color: '#2b6cb0' },
        },
      ],
    };
  }, [benchmark]);

  const resourceChartOption: EChartsOption = useMemo(() => {
    if (!benchmark) return {};
    const sizeRows = benchmark.rows.filter((r) => r.unit === 'Megabytes (MB)');
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['CSV (MB)', 'Parquet / PySpark (MB)'], bottom: 0 },
      grid: { left: '65px', right: '25px', top: '30px', bottom: '45px' },
      xAxis: {
        type: 'category',
        data: sizeRows.map((r) => r.metricName),
      },
      yAxis: {
        type: 'value',
        name: 'Megabytes (MB)',
        min: 0,
      },
      series: [
        {
          name: 'CSV (MB)',
          type: 'bar',
          data: sizeRows.map((r) => r.csvValue),
          itemStyle: { color: '#a0aec0' },
        },
        {
          name: 'Parquet / PySpark (MB)',
          type: 'bar',
          data: sizeRows.map((r) => r.parquetPySparkValue),
          itemStyle: { color: '#2f855a' },
        },
      ],
    };
  }, [benchmark]);

  const getDirectionBadgeType = (dir: 'UP' | 'SIDEWAYS' | 'DOWN') => {
    if (dir === 'UP') return 'success';
    if (dir === 'DOWN') return 'error';
    return 'info';
  };

  const assets = ['BTC', 'ETH', 'SOL', 'AVAX'];

  return (
    <div>
      <PageHeader
        title="ML Regime Output & Big Data Lab Summary"
        subtitle="Experimental probabilistic regime classification with model metadata, graceful fallback, and unexaggerated storage/compute benchmarks."
      />

      {/* TEAM-702: Responsible Risk & Non-Advisory Framing Banner */}
      <div
        role="note"
        style={{
          backgroundColor: '#fffbeb',
          border: '1px solid #f6e05e',
          color: '#744210',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '18px',
          fontSize: '13px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <span>
          <strong>Research &amp; Experimental Notice:</strong> مخرجات النموذج تجريبية لأغراض التحليل الإحصائي فقط وليست نصيحة مالية أو استثمارية. نسبة الثقة تعكس احتمالاً تقديرياً وليست ضماناً لحركة السعر.
        </span>
        <Badge type="warning" text="Experimental — Not Financial Advice" />
      </div>

      {/* Controls: Asset Selection & Graceful Unavailable State Toggle (WEB-703) */}
      <Card
        title="إعدادات العرض والمحاكاة (Asset & Availability Controls)"
        subtitle="Switch assets or simulate ML service unavailability to verify graceful degradation"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div role="group" aria-label="Select Asset for ML Output" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {assets.map((sym) => (
              <button
                key={sym}
                type="button"
                aria-pressed={selectedSymbol === sym}
                onClick={() => setSelectedSymbol(sym)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e0',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  backgroundColor: selectedSymbol === sym ? '#1a202c' : '#ffffff',
                  color: selectedSymbol === sym ? '#ffffff' : '#1a202c',
                }}
              >
                {sym}
              </button>
            ))}
          </div>

          <div role="group" aria-label="ML Availability Mode" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              aria-pressed={!simulateUnavailable}
              onClick={() => setSimulateUnavailable(false)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid #276749',
                cursor: 'pointer',
                fontWeight: 600,
                backgroundColor: !simulateUnavailable ? '#276749' : '#ffffff',
                color: !simulateUnavailable ? '#ffffff' : '#276749',
              }}
            >
              Active Model Output
            </button>
            <button
              type="button"
              aria-pressed={simulateUnavailable}
              onClick={() => setSimulateUnavailable(true)}
              style={{
                padding: '8px 14px',
                borderRadius: '6px',
                border: '1px solid #975a16',
                cursor: 'pointer',
                fontWeight: 600,
                backgroundColor: simulateUnavailable ? '#975a16' : '#ffffff',
                color: simulateUnavailable ? '#ffffff' : '#975a16',
              }}
            >
              Simulate ML Unavailable (WEB-703)
            </button>
          </div>
        </div>
      </Card>

      {loadingMl && <LoadingState />}

      {/* WEB-703: Graceful State When ML Result Is Unavailable */}
      {!loadingMl && mlResponse && !mlResponse.prediction && (
        <Card
          title={`ML Regime Signal Temporarily Unavailable — ${selectedSymbol}`}
          subtitle="Page remains operational with live spot context and Big Data Lab benchmark results"
        >
          <div
            role="status"
            style={{
              backgroundColor: '#fefcbf',
              border: '1px solid #f6e05e',
              borderRadius: '8px',
              padding: '14px',
              marginBottom: '16px',
              color: '#744210',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
              <Badge type="warning" text="ML RESULT UNAVAILABLE" />
              <strong>تعذر عرض مخرجات النموذج حالياً</strong>
            </div>
            <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>{mlResponse.unavailableReason}</p>
            <button
              type="button"
              onClick={() => setSimulateUnavailable(false)}
              style={{
                padding: '6px 14px',
                backgroundColor: '#744210',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              إعادة تحميل نتيجة النموذج
            </button>
          </div>

          <div aria-label="Fallback Market Context" className="kpi-grid" style={{ marginBottom: 0 }}>
            <div style={{ backgroundColor: '#f7fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>Reference Spot Price ({selectedSymbol})</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a202c', margin: '4px 0' }}>
                ${mlResponse.fallbackMarketContext.spotPriceUsd.toLocaleString()}
              </div>
              <div style={{ fontSize: '12px', color: '#4a5568' }}>Unit: USD ($)</div>
            </div>

            <div style={{ backgroundColor: '#f7fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>Observed 24h Change</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a202c', margin: '4px 0' }}>
                {mlResponse.fallbackMarketContext.change24hPercent >= 0
                  ? `+${mlResponse.fallbackMarketContext.change24hPercent}%`
                  : `${mlResponse.fallbackMarketContext.change24hPercent}%`}
              </div>
              <div style={{ fontSize: '12px', color: '#4a5568' }}>Window: 24h Spot</div>
            </div>

            <div style={{ backgroundColor: '#f7fafc', padding: '14px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>14-Day Realized Volatility</div>
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1a202c', margin: '4px 0' }}>
                {mlResponse.fallbackMarketContext.volatility14dPercent}%
              </div>
              <div style={{ fontSize: '12px', color: '#4a5568' }}>Statistical Risk Context</div>
            </div>
          </div>
        </Card>
      )}

      {/* WEB-701 & WEB-702: ML Trend Card + Model Metadata Area */}
      {!loadingMl && mlResponse && mlResponse.prediction && (
        <div className="two-col-grid">
          {/* WEB-701: Probabilistic Trend Card */}
          <Card
            title={`ML Regime Classification — ${mlResponse.prediction.assetName} (${mlResponse.prediction.symbol})`}
            subtitle={mlResponse.prediction.horizonLabel}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <Badge type="warning" text="EXPERIMENTAL MODEL" />
              <span style={{ fontSize: '12px', color: '#4a5568' }}>Informational Signal Only</span>
            </div>

            <div
              style={{
                backgroundColor: '#f7fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '16px',
                marginBottom: '14px',
              }}
            >
              <div style={{ fontSize: '13px', color: '#4a5568', marginBottom: '6px' }}>
                Most Likely Regime Class (الفئة الأعلى احتمالاً):
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '28px', fontWeight: 'bold', color: '#1a202c' }}>
                  {mlResponse.prediction.predictedDirection}
                </span>
                <Badge
                  type={getDirectionBadgeType(mlResponse.prediction.predictedDirection)}
                  text={`Model Confidence: ${mlResponse.prediction.confidencePercent}%`}
                />
              </div>
              <p style={{ margin: '10px 0 0 0', fontSize: '12px', color: '#4a5568' }}>
                توضيح إحصائي: نسبة الثقة ({mlResponse.prediction.confidencePercent}%) تعني درجة ترجيح النموذج لهذه الفئة مقارنة ببقية الفئات، ولا تعني ضمان تحقق الحركة أو حجم الربح.
              </p>
            </div>

            {/* Full 3-Class Probability Distribution */}
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#2d3748', marginBottom: '8px' }}>
                Class Probability Distribution (توزيع الاحتمالات الكامل = 100%):
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>UP Regime Probability:</span>
                  <strong>{mlResponse.prediction.classProbabilities.up}%</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>SIDEWAYS Regime Probability:</span>
                  <strong>{mlResponse.prediction.classProbabilities.sideways}%</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>DOWN Regime Probability:</span>
                  <strong>{mlResponse.prediction.classProbabilities.down}%</strong>
                </div>
              </div>
            </div>
          </Card>

          {/* WEB-702: Model Metadata Area */}
          <Card
            title="Model Metadata & Evaluation Provenance"
            subtitle="Transparency details identifying the exact model version and validation metrics"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13px' }}>
              <div style={{ paddingBottom: '8px', borderBottom: '1px solid #edf2f7' }}>
                <div style={{ color: '#4a5568', fontWeight: 600 }}>Model Version (إصدار النموذج):</div>
                <code style={{ color: '#1a202c', fontWeight: 'bold' }}>{mlResponse.prediction.metadata.modelVersion}</code>
              </div>

              <div style={{ paddingBottom: '8px', borderBottom: '1px solid #edf2f7' }}>
                <div style={{ color: '#4a5568', fontWeight: 600 }}>Evaluation Metric (مقياس التقييم):</div>
                <div style={{ color: '#1a202c', fontWeight: 600 }}>
                  {mlResponse.prediction.metadata.evaluationMetricLabel}:{' '}
                  <span>{mlResponse.prediction.metadata.evaluationMetricValue}</span>
                </div>
              </div>

              <div style={{ paddingBottom: '8px', borderBottom: '1px solid #edf2f7' }}>
                <div style={{ color: '#4a5568', fontWeight: 600 }}>Evaluation / Run Date (تاريخ التقييم):</div>
                <div style={{ color: '#1a202c' }}>{mlResponse.prediction.metadata.evaluatedAtUtc}</div>
              </div>

              <div style={{ paddingBottom: '8px', borderBottom: '1px solid #edf2f7' }}>
                <div style={{ color: '#4a5568', fontWeight: 600 }}>Validation Protocol:</div>
                <div style={{ color: '#1a202c' }}>{mlResponse.prediction.metadata.validationWindow}</div>
              </div>

              <div>
                <div style={{ color: '#4a5568', fontWeight: 600 }}>Input Features Used:</div>
                <div style={{ color: '#1a202c' }}>{mlResponse.prediction.metadata.featureSetSummary}</div>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* BIG-703: Big Data Lab CSV vs Parquet/PySpark Benchmark Report */}
      {benchmark && (
        <Card
          title={benchmark.title}
          subtitle={`${benchmark.datasetDescription} | Source: ${benchmark.benchmarkedBy} | Date: ${benchmark.reportDateUtc}`}
        >
          <div style={{ overflowX: 'auto', width: '100%', marginBottom: '20px' }}>
            <table aria-label="CSV vs Parquet PySpark Benchmark Results" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '560px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #cbd5e0', backgroundColor: '#f7fafc', color: '#2d3748' }}>
                  <th scope="col" style={{ padding: '10px 12px' }}>Benchmark Metric</th>
                  <th scope="col" style={{ padding: '10px 12px' }}>Unit</th>
                  <th scope="col" style={{ padding: '10px 12px' }}>CSV (Pandas)</th>
                  <th scope="col" style={{ padding: '10px 12px' }}>Parquet (PySpark)</th>
                  <th scope="col" style={{ padding: '10px 12px' }}>Technical Observation</th>
                </tr>
              </thead>
              <tbody>
                {benchmark.rows.map((row) => (
                  <tr key={row.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>{row.metricName}</td>
                    <td style={{ padding: '10px 12px', color: '#4a5568' }}>{row.unit}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 'bold', color: '#4a5568' }}>{row.csvValue}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 'bold', color: '#22543d' }}>{row.parquetPySparkValue}</td>
                    <td style={{ padding: '10px 12px', fontSize: '13px', color: '#4a5568' }}>{row.labNote}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="two-col-grid" style={{ marginBottom: 0 }}>
            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#2d3748' }}>
                Execution Latency Comparison (Zero-Baseline Scale: Seconds)
              </h3>
              <EChartBox
                option={latencyChartOption}
                height={270}
                ariaLabel="Bar chart comparing CSV and Parquet PySpark execution latency in seconds starting from zero"
              />
            </div>

            <div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#2d3748' }}>
                Storage &amp; RAM Footprint Comparison (Zero-Baseline Scale: MB)
              </h3>
              <EChartBox
                option={resourceChartOption}
                height={270}
                ariaLabel="Bar chart comparing CSV and Parquet PySpark storage and memory usage in megabytes starting from zero"
              />
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};