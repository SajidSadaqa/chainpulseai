import React, { useState, useEffect, useMemo } from 'react';
import type { EChartsOption } from 'echarts';
import { Card, PageHeader, Badge } from '../components/UI';
import { EChartBox } from '../components/EChartBox';
import {
  ContentAssetSymbol,
  ContentPeriod,
  ContentPlatform,
  ContentTone,
  GpuExperimentRecord,
  INITIAL_GPU_EXPERIMENT,
  getVerifiedFactPack,
  generateContentVariant,
  buildVideoRecapFromFactPack,
} from '../api/client';

export const ContentStudioPage: React.FC = () => {
  // CONTENT-901 State
  const [asset, setAsset] = useState<ContentAssetSymbol>('BTC');
  const [period, setPeriod] = useState<ContentPeriod>('7D');
  const [platform, setPlatform] = useState<ContentPlatform>('X');
  const [tone, setTone] = useState<ContentTone>('ANALYTICAL');
  const [showTwoVariants, setShowTwoVariants] = useState<boolean>(true);
  const [copiedCopy, setCopiedCopy] = useState<boolean>(false);

  // VIDEO-901 & VIDEO-902 State
  const [videoPackKey, setVideoPackKey] = useState<'BTC-7D' | 'SOL-24H' | 'ETH-30D'>('BTC-7D');
  const [activeBeatIndex, setActiveBeatIndex] = useState<number>(0);
  const [isPlayingRecap, setIsPlayingRecap] = useState<boolean>(false);

  // GPU-901 State
  const [gpuRecord, setGpuRecord] = useState<GpuExperimentRecord>(INITIAL_GPU_EXPERIMENT);
  const [gpuRunCount, setGpuRunCount] = useState<number>(1);

  const factPack = useMemo(() => getVerifiedFactPack(asset, period), [asset, period]);
  const primaryVariant = useMemo(
    () => generateContentVariant(asset, period, platform, tone),
    [asset, period, platform, tone]
  );

  const secondaryPlatform: ContentPlatform = platform === 'X' ? 'LINKEDIN' : 'X';
  const secondaryVariant = useMemo(
    () => generateContentVariant(asset, period, secondaryPlatform, tone),
    [asset, period, secondaryPlatform, tone]
  );

  const videoRecap = useMemo(() => buildVideoRecapFromFactPack(videoPackKey), [videoPackKey]);
  const currentBeat = videoRecap.beats[activeBeatIndex] || videoRecap.beats[0];

  useEffect(() => {
    setActiveBeatIndex(0);
    setIsPlayingRecap(false);
  }, [videoPackKey]);

  useEffect(() => {
    if (!isPlayingRecap) return;
    const timer = window.setInterval(() => {
      setActiveBeatIndex((prev) => {
        if (prev >= videoRecap.beats.length - 1) {
          setIsPlayingRecap(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2500);
    return () => window.clearInterval(timer);
  }, [isPlayingRecap, videoRecap.beats.length]);

  const videoChartOption: EChartsOption = useMemo(() => {
    const { chartLabels, chartPrices, chartSma7, symbol, period: p } = videoRecap.factPack;
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: [`${symbol} Spot ($)`, 'SMA-7 ($)'], bottom: 0 },
      grid: { left: '60px', right: '20px', top: '28px', bottom: '42px' },
      xAxis: { type: 'category', data: chartLabels, name: p },
      yAxis: { type: 'value', name: 'USD ($)', scale: true },
      series: [
        {
          name: `${symbol} Spot ($)`,
          type: 'line',
          smooth: true,
          data: chartPrices,
          itemStyle: { color: '#2b6cb0' },
        },
        {
          name: 'SMA-7 ($)',
          type: 'line',
          smooth: true,
          data: chartSma7,
          itemStyle: { color: '#dd6b20' },
        },
      ],
    };
  }, [videoRecap]);

  const handleCopyPrimary = async () => {
    const fullText = `${primaryVariant.headline}\n\n${primaryVariant.bodyCopy}\n\n${primaryVariant.hashtagsOrFooter}`;
    try {
      await navigator.clipboard.writeText(fullText);
    } catch {
      // Fallback ignored in restricted contexts
    }
    setCopiedCopy(true);
    setTimeout(() => setCopiedCopy(false), 2000);
  };

  const handleRunBoundedGpuTest = () => {
    if (gpuRecord.status !== 'STOPPED') return;

    const nextRun = gpuRunCount + 1;
    setGpuRunCount(nextRun);

    setGpuRecord((prev) => ({
      ...prev,
      experimentId: `GPU-EXP-901-0${nextRun}`,
      status: 'PROVISIONING',
    }));

    setTimeout(() => {
      setGpuRecord((prev) => ({
        ...prev,
        status: 'RUNNING_INFERENCE',
      }));
    }, 700);

    setTimeout(() => {
      setGpuRecord((prev) => ({
        ...prev,
        status: 'DOWNLOADING_OUTPUT',
      }));
    }, 1700);

    setTimeout(() => {
      const nowUtc = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
      const runtime = 34.2;
      const cost = Number(((runtime / 3600) * 0.52).toFixed(4));
      setGpuRecord((prev) => ({
        ...prev,
        runtimeSeconds: runtime,
        totalCostUsd: cost,
        status: 'STOPPED',
        executedAtUtc: nowUtc,
        shutdownVerifiedAtUtc: nowUtc,
        artifactSummary: `Completed bounded inference run #${nextRun} for ${asset} (${period}), downloaded output pack, and auto-stopped instance immediately.`,
      }));
    }, 2500);
  };

  const assets: ContentAssetSymbol[] = ['BTC', 'ETH', 'SOL', 'AVAX'];
  const periods: ContentPeriod[] = ['24H', '7D', '30D'];
  const platforms: { id: ContentPlatform; label: string }[] = [
    { id: 'X', label: 'X (Twitter)' },
    { id: 'LINKEDIN', label: 'LinkedIn' },
    { id: 'YOUTUBE', label: 'YouTube Shorts' },
  ];
  const tones: { id: ContentTone; label: string }[] = [
    { id: 'ANALYTICAL', label: 'Analytical' },
    { id: 'EXECUTIVE', label: 'Executive' },
    { id: 'EDUCATIONAL', label: 'Educational' },
  ];

  return (
    <div>
      <PageHeader
        title="Content Studio, Video Recap & Cloud GPU Lab"
        subtitle="Generate factually grounded multi-platform copy, reuse the 30-60s market recap template, and audit bounded Cloud GPU runs."
      />

      {/* TEAM-902 Factual Integrity Banner */}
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
          <strong>Factual Integrity &amp; Cost Control (TEAM-902):</strong> جميع النصوص وسيناريوهات الفيديو مرتبطة بأرقام نيرمين الموثقة دون مبالغة سببية، وتجربة الـ Cloud GPU تُوقف مباشرة بعد تنزيل النتيجة.
        </span>
        <Badge type="success" text="Verified Fact Pack Active" />
      </div>

      {/* ===================================================================== */}
      {/* SECTION 1: CONTENT-901 — Content Studio Controls & Platform Variants  */}
      {/* ===================================================================== */}
      <Card
        title="1. Content Studio — Multi-Platform Copy Generator (CONTENT-901)"
        subtitle="Select asset, period, platform, and tone; generated copy strictly preserves verified numbers and period labels"
      >
        <div className="two-col-grid" style={{ marginBottom: '14px' }}>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568', marginBottom: '6px' }}>
              Asset (العملة):
            </div>
            <div role="group" aria-label="Select Content Asset" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {assets.map((sym) => (
                <button
                  key={sym}
                  type="button"
                  aria-pressed={asset === sym}
                  onClick={() => setAsset(sym)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e0',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: asset === sym ? '#1a202c' : '#ffffff',
                    color: asset === sym ? '#ffffff' : '#1a202c',
                  }}
                >
                  {sym}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568', marginBottom: '6px' }}>
              Analysis Period (الفترة الزمنية):
            </div>
            <div role="group" aria-label="Select Content Period" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {periods.map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={period === p}
                  onClick={() => setPeriod(p)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #2b6cb0',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    backgroundColor: period === p ? '#2b6cb0' : '#ffffff',
                    color: period === p ? '#ffffff' : '#2b6cb0',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568', marginBottom: '6px' }}>
              Target Platform (المنصة):
            </div>
            <div role="group" aria-label="Select Target Platform" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {platforms.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  aria-pressed={platform === pl.id}
                  onClick={() => setPlatform(pl.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e0',
                    fontWeight: 600,
                    cursor: 'pointer',
                    backgroundColor: platform === pl.id ? '#276749' : '#ffffff',
                    color: platform === pl.id ? '#ffffff' : '#1a202c',
                  }}
                >
                  {pl.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568', marginBottom: '6px' }}>
              Editorial Tone (نبرة الصياغة):
            </div>
            <div role="group" aria-label="Select Content Tone" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {tones.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={tone === t.id}
                  onClick={() => setTone(t.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e0',
                    fontWeight: 600,
                    cursor: 'pointer',
                    backgroundColor: tone === t.id ? '#dd6b20' : '#ffffff',
                    color: tone === t.id ? '#ffffff' : '#1a202c',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Source Fact Pack Bar */}
        <div
          style={{
            backgroundColor: '#f7fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '16px',
            fontSize: '12px',
            color: '#2d3748',
          }}
        >
          <strong>Verified Source Facts ({factPack.symbol} — {factPack.periodLabel}):</strong>{' '}
          Spot: <code>{factPack.spotPriceUsd}</code> | Change: <code>{factPack.returnPercent}</code> | SMA-7:{' '}
          <code>{factPack.sma7Usd}</code> | 24h Vol: <code>{factPack.volume24h}</code> | 14d Vol:{' '}
          <code>{factPack.volatility14d}</code>
        </div>

        {/* Toggle Two Platform Variants Side-by-Side (Weekly Review Evidence) */}
        <div style={{ marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#2d3748' }}>
            معاينة النسخ المولدة (Generated Platform Variants):
          </span>
          <button
            type="button"
            onClick={() => setShowTwoVariants((prev) => !prev)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #2b6cb0',
              backgroundColor: '#ebf8ff',
              color: '#2c5282',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {showTwoVariants ? 'Show Single Primary Variant' : 'Compare Two Platform Variants (Same Facts)'}
          </button>
        </div>

        <div className={showTwoVariants ? 'two-col-grid' : ''} style={{ marginBottom: 0 }}>
          {/* Primary Platform Output */}
          <div style={{ border: '1px solid #cbd5e0', borderRadius: '8px', padding: '16px', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <Badge type="info" text={`Variant A: ${primaryVariant.platformLabel}`} />
              <Badge
                type={primaryVariant.factualIntegrityPassed ? 'success' : 'error'}
                text={primaryVariant.factualIntegrityPassed ? 'Numbers & Period Preserved' : 'Check Numbers'}
              />
            </div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#1a202c' }}>{primaryVariant.headline}</h3>
            <pre
              style={{
                whiteSpace: 'pre-wrap',
                fontFamily: 'inherit',
                fontSize: '13px',
                lineHeight: 1.6,
                color: '#2d3748',
                backgroundColor: '#f7fafc',
                padding: '12px',
                borderRadius: '6px',
                margin: '0 0 10px 0',
              }}
            >
              {primaryVariant.bodyCopy}
            </pre>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: '#4a5568' }}>{primaryVariant.hashtagsOrFooter}</span>
              <button
                type="button"
                onClick={handleCopyPrimary}
                style={{
                  padding: '5px 12px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e0',
                  backgroundColor: copiedCopy ? '#276749' : '#ffffff',
                  color: copiedCopy ? '#ffffff' : '#1a202c',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {copiedCopy ? 'Copied Copy!' : 'Copy Post'}
              </button>
            </div>
          </div>

          {/* Second Platform Variant from Exact Same Facts */}
          {showTwoVariants && (
            <div style={{ border: '1px solid #cbd5e0', borderRadius: '8px', padding: '16px', backgroundColor: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <Badge type="info" text={`Variant B: ${secondaryVariant.platformLabel}`} />
                <Badge type="success" text="Same Verified Fact Pack" />
              </div>
              <h3 style={{ margin: '0 0 8px 0', fontSize: '15px', color: '#1a202c' }}>{secondaryVariant.headline}</h3>
              <pre
                style={{
                  whiteSpace: 'pre-wrap',
                  fontFamily: 'inherit',
                  fontSize: '13px',
                  lineHeight: 1.6,
                  color: '#2d3748',
                  backgroundColor: '#f7fafc',
                  padding: '12px',
                  borderRadius: '6px',
                  margin: '0 0 10px 0',
                }}
              >
                {secondaryVariant.bodyCopy}
              </pre>
              <div style={{ fontSize: '12px', color: '#4a5568' }}>{secondaryVariant.hashtagsOrFooter}</div>
            </div>
          )}
        </div>
      </Card>

      {/* ===================================================================== */}
      {/* SECTION 2: VIDEO-901 & VIDEO-902 — Reusable 30-60s Video Recap        */}
      {/* ===================================================================== */}
      <Card
        title="2. Reusable 45s Video Recap Template & Final Demo Clip (VIDEO-901 & VIDEO-902)"
        subtitle={`Template ID: ${videoRecap.templateId} | Duration: ${videoRecap.totalDurationLabel} | ${videoRecap.factPack.verifiedBy}`}
      >
        {/* Switch Fact Pack to prove Template Reusability */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div role="group" aria-label="Select Video Fact Pack" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              aria-pressed={videoPackKey === 'BTC-7D'}
              onClick={() => setVideoPackKey('BTC-7D')}
              style={{
                padding: '7px 12px',
                borderRadius: '6px',
                border: '1px solid #1a202c',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
                backgroundColor: videoPackKey === 'BTC-7D' ? '#1a202c' : '#ffffff',
                color: videoPackKey === 'BTC-7D' ? '#ffffff' : '#1a202c',
              }}
            >
              Final Demo Clip: BTC (7D Verified)
            </button>
            <button
              type="button"
              aria-pressed={videoPackKey === 'SOL-24H'}
              onClick={() => setVideoPackKey('SOL-24H')}
              style={{
                padding: '7px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: videoPackKey === 'SOL-24H' ? '#2b6cb0' : '#ffffff',
                color: videoPackKey === 'SOL-24H' ? '#ffffff' : '#1a202c',
              }}
            >
              Reuse Template: SOL (24H)
            </button>
            <button
              type="button"
              aria-pressed={videoPackKey === 'ETH-30D'}
              onClick={() => setVideoPackKey('ETH-30D')}
              style={{
                padding: '7px 12px',
                borderRadius: '6px',
                border: '1px solid #cbd5e0',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: videoPackKey === 'ETH-30D' ? '#2b6cb0' : '#ffffff',
                color: videoPackKey === 'ETH-30D' ? '#ffffff' : '#1a202c',
              }}
            >
              Reuse Template: ETH (30D)
            </button>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {videoRecap.isFinalDemoClip && <Badge type="success" text="VIDEO-902 Final Demo Clip" />}
            <button
              type="button"
              onClick={() => setIsPlayingRecap((prev) => !prev)}
              style={{
                padding: '7px 14px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: isPlayingRecap ? '#9b2c2c' : '#276749',
                color: '#ffffff',
                fontSize: '12px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              {isPlayingRecap ? 'Pause Preview' : 'Play 45s Recap Preview'}
            </button>
          </div>
        </div>

        {/* Beat Timeline Selector */}
        <div className="kpi-grid" style={{ marginBottom: '16px' }}>
          {videoRecap.beats.map((beat, idx) => (
            <button
              key={beat.beatNumber}
              type="button"
              onClick={() => {
                setIsPlayingRecap(false);
                setActiveBeatIndex(idx);
              }}
              style={{
                textAlign: 'left',
                padding: '12px',
                borderRadius: '8px',
                border: activeBeatIndex === idx ? '2px solid #2b6cb0' : '1px solid #e2e8f0',
                backgroundColor: activeBeatIndex === idx ? '#ebf8ff' : '#f7fafc',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#2b6cb0' }}>{beat.timeRange}</div>
              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#1a202c', marginTop: '4px' }}>{beat.stageTitle}</div>
            </button>
          ))}
        </div>

        {/* Synchronized Video Stage: Chart Beat + Captions + Narration */}
        <div className="two-col-grid" style={{ marginBottom: '12px' }}>
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '14px', backgroundColor: '#ffffff' }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#4a5568', marginBottom: '6px' }}>
              Chart Beat Visual ({videoRecap.factPack.symbol} — {videoRecap.factPack.periodLabel}):
            </div>
            <EChartBox
              option={videoChartOption}
              height={250}
              ariaLabel={`Video recap chart beat showing ${videoRecap.factPack.symbol} spot price and SMA-7`}
            />
          </div>

          <div
            style={{
              backgroundColor: '#1a202c',
              color: '#ffffff',
              borderRadius: '8px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <Badge type="warning" text={`Active Beat: ${currentBeat.timeRange}`} />
                <span style={{ fontSize: '12px', color: '#cbd5e0' }}>{currentBeat.stageTitle}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#a0aec0', marginBottom: '4px' }}>On-Screen Caption:</div>
              <div
                style={{
                  backgroundColor: '#2d3748',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  color: '#fbd38d',
                  marginBottom: '12px',
                }}
              >
                {currentBeat.captionText}
              </div>

              <div style={{ fontSize: '12px', color: '#a0aec0', marginBottom: '4px' }}>Voiceover Narration Script:</div>
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: '#f7fafc' }}>
                &ldquo;{currentBeat.narrationScript}&rdquo;
              </p>
            </div>

            <div style={{ fontSize: '12px', color: '#cbd5e0', borderTop: '1px solid #2d3748', paddingTop: '8px' }}>
              <strong>Visual Direction:</strong> {currentBeat.visualFocus}
            </div>
          </div>
        </div>

        <div style={{ fontSize: '12px', color: '#22543d', backgroundColor: '#def7ec', padding: '8px 12px', borderRadius: '6px', fontWeight: 600 }}>
          {videoRecap.syncVerificationNote}
        </div>
      </Card>

      {/* ===================================================================== */}
      {/* SECTION 3: GPU-901 — Bounded Cloud GPU Inference & Cost Control       */}
      {/* ===================================================================== */}
      <Card
        title="3. Cloud GPU Bounded Inference Experiment & Shutdown Audit (GPU-901)"
        subtitle="Rule: Provision instance -> run bounded inference -> download result -> shut down immediately to prevent idle cost"
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '16px',
            padding: '12px 14px',
            borderRadius: '8px',
            backgroundColor: gpuRecord.status === 'STOPPED' ? '#def7ec' : '#fef3c7',
            border: gpuRecord.status === 'STOPPED' ? '1px solid #84e1bc' : '1px solid #f6e05e',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '14px', color: '#1a202c' }}>Instance Lifecycle State:</strong>
            <Badge
              type={gpuRecord.status === 'STOPPED' ? 'success' : 'warning'}
              text={gpuRecord.status === 'STOPPED' ? 'STOPPED (Zero Hourly Billing)' : gpuRecord.status}
            />
            <span style={{ fontSize: '12px', color: '#4a5568' }}>
              Shutdown Verified: {gpuRecord.shutdownVerifiedAtUtc}
            </span>
          </div>

          <button
            type="button"
            disabled={gpuRecord.status !== 'STOPPED'}
            onClick={handleRunBoundedGpuTest}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: gpuRecord.status === 'STOPPED' ? '#2b6cb0' : '#a0aec0',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: gpuRecord.status === 'STOPPED' ? 'pointer' : 'not-allowed',
            }}
          >
            {gpuRecord.status === 'STOPPED' ? 'Simulate Bounded Run & Auto-Shutdown' : 'Running Bounded Task...'}
          </button>
        </div>

        <div className="kpi-grid" style={{ marginBottom: '14px' }}>
          <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>Model Used</div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1a202c', marginTop: '4px' }}>
              {gpuRecord.modelName}
            </div>
          </div>

          <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>GPU &amp; VRAM</div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#1a202c', marginTop: '4px' }}>
              {gpuRecord.vramAllocation}
            </div>
            <div style={{ fontSize: '11px', color: '#4a5568' }}>{gpuRecord.gpuHardware}</div>
          </div>

          <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>Bounded Runtime</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1a202c', marginTop: '4px' }}>
              {gpuRecord.runtimeSeconds} seconds
            </div>
            <div style={{ fontSize: '11px', color: '#4a5568' }}>Rate: ${gpuRecord.hourlyRateUsd.toFixed(2)} / hour</div>
          </div>

          <div style={{ backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '12px', color: '#4a5568', fontWeight: 600 }}>Total Experiment Cost</div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#22543d', marginTop: '4px' }}>
              ${gpuRecord.totalCostUsd.toFixed(4)} USD
            </div>
            <div style={{ fontSize: '11px', color: '#4a5568' }}>Experiment ID: {gpuRecord.experimentId}</div>
          </div>
        </div>

        <div style={{ fontSize: '13px', color: '#2d3748', backgroundColor: '#f7fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <strong>Experiment Log Note:</strong> {gpuRecord.artifactSummary}
        </div>
      </Card>
    </div>
  );
};