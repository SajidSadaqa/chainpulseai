export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://api.chainpulse.ai/v1';

export interface MarketItem {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  updatedAt: string;
}

export interface MarketKPI {
  id: string;
  label: string;
  value: string;
  unit: string;
  period: string;
  delta: string;
  isPositive: boolean;
}

export interface MarketAPIResponse {
  data: MarketItem[];
  kpis: MarketKPI[];
  isStale: boolean;
  lastUpdated: string;
  error: string | null;
}

export type PeriodKey = '24H' | '7D' | '30D' | '90D';

export interface CoinHistoryPoint {
  timestamp: string;
  priceUsd: number;
  volumeBillions: number;
}

export interface CoinDetailResponse {
  symbol: string;
  name: string;
  currentPriceUsd: number;
  changePercent: number;
  period: PeriodKey;
  priceUnit: string;
  volumeUnit: string;
  series: CoinHistoryPoint[];
}

export interface AnalyticsOverviewResponse {
  movingAverage: {
    metric: string;
    windowLabel: string;
    unit: string;
    dates: string[];
    spotPrice: number[];
    sma7: number[];
    sma30: number[];
  };
  volatility: {
    metric: string;
    windowLabel: string;
    unit: string;
    assets: string[];
    values: number[];
  };
  correlation: {
    metric: string;
    windowLabel: string;
    scaleLabel: string;
    assets: string[];
    matrix: [number, number, number][];
  };
}

const MARKET_ITEMS: MarketItem[] = [
  { id: '1', symbol: 'BTC', name: 'Bitcoin', price: 64250.0, change24h: 2.5, volume24h: 34500000000, marketCap: 1265000000000, updatedAt: new Date().toISOString() },
  { id: '2', symbol: 'ETH', name: 'Ethereum', price: 3450.5, change24h: -1.2, volume24h: 18200000000, marketCap: 415000000000, updatedAt: new Date().toISOString() },
  { id: '3', symbol: 'SOL', name: 'Solana', price: 145.8, change24h: 5.8, volume24h: 5400000000, marketCap: 68500000000, updatedAt: new Date().toISOString() },
  { id: '4', symbol: 'AVAX', name: 'Avalanche', price: 28.4, change24h: -2.4, volume24h: 920000000, marketCap: 11200000000, updatedAt: new Date().toISOString() },
];

export async function fetchLiveMarkets(options?: { simulateError?: boolean; forceStale?: boolean; emptyData?: boolean }): Promise<MarketAPIResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (options?.simulateError) {
        resolve({
          data: [],
          kpis: [],
          isStale: true,
          lastUpdated: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          error: 'شبكة الاتصال غير مستقرة - فشل جلب بيانات خادم محمود (HTTP 503)',
        });
        return;
      }

      if (options?.emptyData) {
        resolve({
          data: [],
          kpis: [],
          isStale: false,
          lastUpdated: new Date().toISOString(),
          error: null,
        });
        return;
      }

      const kpis: MarketKPI[] = [
        { id: 'mcap', label: 'Total Market Cap', value: '$2.34T', unit: 'USD ($)', period: '24h Window', delta: '+1.85%', isPositive: true },
        { id: 'vol', label: '24h Trading Volume', value: '$84.2B', unit: 'USD ($)', period: '24h Window', delta: '+6.40%', isPositive: true },
        { id: 'dom', label: 'BTC Market Dominance', value: '54.1%', unit: 'Market Share (%)', period: '24h Window', delta: '+0.32%', isPositive: true },
        { id: 'fear', label: 'Volatility Index', value: '42.8', unit: 'Index Points (0-100)', period: '24h Window', delta: '-1.15%', isPositive: false },
      ];

      const lastUpdated = options?.forceStale
        ? new Date(Date.now() - 10 * 60 * 1000).toISOString()
        : new Date().toISOString();

      resolve({
        data: MARKET_ITEMS,
        kpis,
        isStale: options?.forceStale || false,
        lastUpdated,
        error: null,
      });
    }, 350);
  });
}

export async function fetchCoinDetail(symbol: string, period: PeriodKey): Promise<CoinDetailResponse> {
  const upper = symbol.toUpperCase();
  const baseCoin = MARKET_ITEMS.find((c) => c.symbol === upper) || MARKET_ITEMS[0];

  const periodConfig: Record<PeriodKey, { labels: string[]; factors: number[]; volFactors: number[]; change: number }> = {
    '24H': {
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'Now'],
      factors: [0.975, 0.981, 0.978, 0.989, 0.994, 0.998, 1.0],
      volFactors: [0.85, 0.78, 0.92, 1.15, 1.08, 1.21, 1.0],
      change: baseCoin.change24h,
    },
    '7D': {
      labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'],
      factors: [0.92, 0.94, 0.93, 0.96, 0.98, 0.99, 1.0],
      volFactors: [0.9, 1.05, 0.88, 1.12, 1.25, 1.1, 1.0],
      change: Number((baseCoin.change24h * 2.4).toFixed(2)),
    },
    '30D': {
      labels: ['W1', 'W2', 'W3', 'W4', 'Current'],
      factors: [0.86, 0.91, 0.89, 0.96, 1.0],
      volFactors: [0.95, 1.18, 0.82, 1.14, 1.0],
      change: Number((baseCoin.change24h * 4.8).toFixed(2)),
    },
    '90D': {
      labels: ['Month 1', 'Month 2', 'Month 3'],
      factors: [0.78, 0.89, 1.0],
      volFactors: [0.88, 1.12, 1.0],
      change: Number((baseCoin.change24h * 8.1).toFixed(2)),
    },
  };

  const cfg = periodConfig[period];
  const baseVolB = Number((baseCoin.volume24h / 1e9).toFixed(2));

  const series: CoinHistoryPoint[] = cfg.labels.map((label, idx) => ({
    timestamp: label,
    priceUsd: Number((baseCoin.price * cfg.factors[idx]).toFixed(2)),
    volumeBillions: Number((baseVolB * cfg.volFactors[idx]).toFixed(2)),
  }));

  return {
    symbol: baseCoin.symbol,
    name: baseCoin.name,
    currentPriceUsd: baseCoin.price,
    changePercent: cfg.change,
    period,
    priceUnit: 'USD ($)',
    volumeUnit: 'Billions USD ($B)',
    series,
  };
}

export async function fetchAnalyticsData(): Promise<AnalyticsOverviewResponse> {
  return {
    movingAverage: {
      metric: 'BTC Spot Price vs Simple Moving Averages (SMA-7 & SMA-30)',
      windowLabel: '30-Day Daily Close Window',
      unit: 'USD ($)',
      dates: ['D-25', 'D-20', 'D-15', 'D-10', 'D-5', 'Today'],
      spotPrice: [59200, 60800, 60100, 62400, 63500, 64250],
      sma7: [58900, 59800, 60300, 61200, 62600, 63400],
      sma30: [57500, 58100, 58800, 59500, 60400, 61150],
    },
    volatility: {
      metric: 'Annualized Price Volatility (%)',
      windowLabel: '14-Day Rolling Window',
      unit: 'Percentage (%)',
      assets: ['BTC', 'ETH', 'SOL', 'AVAX'],
      values: [38.4, 46.2, 64.8, 71.5],
    },
    correlation: {
      metric: 'Pairwise Return Correlation (Pearson r)',
      windowLabel: '30-Day Daily Returns Window',
      scaleLabel: '-1.0 (Inverse) to +1.0 (Positive)',
      assets: ['BTC', 'ETH', 'SOL', 'AVAX'],
      matrix: [
        [0, 0, 1.0], [0, 1, 0.86], [0, 2, 0.74], [0, 3, 0.69],
        [1, 0, 0.86], [1, 1, 1.0], [1, 2, 0.79], [1, 3, 0.75],
        [2, 0, 0.74], [2, 1, 0.79], [2, 2, 1.0], [2, 3, 0.82],
        [3, 0, 0.69], [3, 1, 0.75], [3, 2, 0.82], [3, 3, 1.0],
      ],
    },
  };
}

// ============================================================================
// WEEK 6: Blockchain Explorer Types & Read-Only Public Lookup API
// ============================================================================

export type BlockchainNetworkId = 'ethereum' | 'bitcoin' | 'unsupported';

export interface BlockchainNetworkSummary {
  networkId: BlockchainNetworkId;
  networkName: string;
  chainDescriptor: string;
  latestBlock: string;
  blockUnit: string;
  baseFeeValue: string;
  baseFeeUnit: string;
  throughputValue: string;
  throughputUnit: string;
  updatedAt: string;
}

export interface BlockchainTxRecord {
  hash: string;
  networkName: string;
  status: 'Confirmed' | 'Pending' | 'Failed';
  blockHeight: string;
  confirmations: number;
  timestampUtc: string;
  fromAddress: string;
  toAddress: string;
  amountValue: string;
  amountUnit: string;
  feeValue: string;
  feeUnit: string;
}

export type BlockchainErrorCode =
  | 'INVALID_HASH'
  | 'NOT_FOUND'
  | 'PROVIDER_ERROR'
  | 'UNSUPPORTED_NETWORK';

export interface BlockchainLookupResponse {
  tx: BlockchainTxRecord | null;
  errorCode: BlockchainErrorCode | null;
  errorTitle: string | null;
  errorMessage: string | null;
}

export const SAMPLE_ETH_TX_HASH = '0x5c504ed432cb51138bcf09aa5e8a410dd4a1e204ef84bfed1be16dfba1b22060';
export const SAMPLE_BTC_TX_HASH = '4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b';
export const SAMPLE_NOT_FOUND_HASH = '0x000000000000000000000000000000000000000000000000000000000000dead';
export const SAMPLE_PROVIDER_ERROR_HASH = '0x9999999999999999999999999999999999999999999999999999999999999999';

const PUBLIC_TRANSACTIONS: Record<string, BlockchainTxRecord> = {
  [SAMPLE_ETH_TX_HASH.toLowerCase()]: {
    hash: SAMPLE_ETH_TX_HASH,
    networkName: 'Ethereum Mainnet',
    status: 'Confirmed',
    blockHeight: '#21,264,885',
    confirmations: 42,
    timestampUtc: '2026-11-25 13:15:24 UTC',
    fromAddress: '0x742d35Cc6634C0532925a3b844Bc454e4438f44e',
    toAddress: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B',
    amountValue: '2.4500',
    amountUnit: 'ETH',
    feeValue: '0.00042',
    feeUnit: 'ETH',
  },
  [SAMPLE_BTC_TX_HASH.toLowerCase()]: {
    hash: SAMPLE_BTC_TX_HASH,
    networkName: 'Bitcoin Mainnet',
    status: 'Confirmed',
    blockHeight: '#871,920',
    confirmations: 18,
    timestampUtc: '2026-11-25 12:48:10 UTC',
    fromAddress: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
    toAddress: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    amountValue: '0.38500000',
    amountUnit: 'BTC',
    feeValue: '0.00004120',
    feeUnit: 'BTC',
  },
};

export async function fetchBlockchainSummary(networkId: BlockchainNetworkId): Promise<BlockchainNetworkSummary> {
  const now = new Date().toISOString();
  if (networkId === 'bitcoin') {
    return {
      networkId: 'bitcoin',
      networkName: 'Bitcoin Mainnet',
      chainDescriptor: 'Network: BTC Mainnet (Public RPC)',
      latestBlock: '#871,938',
      blockUnit: 'Block Height',
      baseFeeValue: '14.2',
      baseFeeUnit: 'sat/vB',
      throughputValue: '6.8',
      throughputUnit: 'tx/sec',
      updatedAt: now,
    };
  }

  return {
    networkId: 'ethereum',
    networkName: 'Ethereum Mainnet',
    chainDescriptor: 'Network: ETH Mainnet (Chain ID: 1)',
    latestBlock: '#21,264,927',
    blockUnit: 'Block Height',
    baseFeeValue: '18.4',
    baseFeeUnit: 'Gwei',
    throughputValue: '15.4',
    throughputUnit: 'tx/sec',
    updatedAt: now,
  };
}

export async function searchBlockchainTransaction(
  rawHash: string,
  networkId: BlockchainNetworkId
): Promise<BlockchainLookupResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const trimmed = rawHash.trim();

      if (networkId === 'unsupported') {
        resolve({
          tx: null,
          errorCode: 'UNSUPPORTED_NETWORK',
          errorTitle: 'Unsupported Network Selected',
          errorMessage:
            'هذه الشبكة غير مدعومة حالياً في المستكشف. الشبكات المتاحة للقراءة العامة هي: Ethereum Mainnet و Bitcoin Mainnet.',
        });
        return;
      }

      const isEthFormat = /^0x[a-fA-F0-9]{64}$/.test(trimmed);
      const isBtcFormat = /^[a-fA-F0-9]{64}$/.test(trimmed);

      if (!trimmed || (networkId === 'ethereum' && !isEthFormat) || (networkId === 'bitcoin' && !isBtcFormat)) {
        const expectedHint =
          networkId === 'ethereum'
            ? 'يجب أن يبدأ الهاش بـ 0x ويتكون من 66 خانة سداسية عشرية (Hex).'
            : 'يجب أن يتكون هاش البيتكوين من 64 خانة سداسية عشرية (Hex) بدون 0x.';

        resolve({
          tx: null,
          errorCode: 'INVALID_HASH',
          errorTitle: 'Invalid Transaction Hash Format',
          errorMessage: `صيغة رقم المعاملة غير صحيحة لشبكة ${networkId === 'ethereum' ? 'Ethereum' : 'Bitcoin'}. ${expectedHint}`,
        });
        return;
      }

      if (trimmed.toLowerCase() === SAMPLE_PROVIDER_ERROR_HASH) {
        resolve({
          tx: null,
          errorCode: 'PROVIDER_ERROR',
          errorTitle: 'Blockchain Provider Error (HTTP 502)',
          errorMessage:
            'تعذر الاتصال بعقدة المزود الخارجي (RPC Node Timeout). يرجى إعادة المحاولة بعد قليل.',
        });
        return;
      }

      const found = PUBLIC_TRANSACTIONS[trimmed.toLowerCase()];
      if (!found) {
        resolve({
          tx: null,
          errorCode: 'NOT_FOUND',
          errorTitle: 'Transaction Not Found',
          errorMessage:
            'الهاش صحيح الصيغة لكن لم يتم العثور على المعاملة في السجل العام أو أنها لم تُؤكد بعد على هذه الشبكة.',
        });
        return;
      }

      resolve({
        tx: found,
        errorCode: null,
        errorTitle: null,
        errorMessage: null,
      });
    }, 300);
  });
}

// ============================================================================
// WEEK 7: Experimental ML Trend UI & Big Data Lab Benchmark Types/Data
// ============================================================================

export type MlTrendDirection = 'UP' | 'SIDEWAYS' | 'DOWN';

export interface MlModelMetadata {
  modelVersion: string;
  evaluatedAtUtc: string;
  evaluationMetricLabel: string;
  evaluationMetricValue: string;
  validationWindow: string;
  featureSetSummary: string;
}

export interface MlPredictionResult {
  symbol: string;
  assetName: string;
  predictedDirection: MlTrendDirection;
  confidencePercent: number;
  classProbabilities: {
    up: number;
    sideways: number;
    down: number;
  };
  horizonLabel: string;
  experimentalBadge: string;
  metadata: MlModelMetadata;
}

export interface MlPredictionResponse {
  prediction: MlPredictionResult | null;
  unavailableReason: string | null;
  fallbackMarketContext: {
    spotPriceUsd: number;
    change24hPercent: number;
    volatility14dPercent: number;
  };
}

export interface BigDataBenchmarkRow {
  id: string;
  metricName: string;
  unit: string;
  csvValue: number;
  parquetPySparkValue: number;
  labNote: string;
}

export interface BigDataBenchmarkReport {
  title: string;
  datasetDescription: string;
  benchmarkedBy: string;
  reportDateUtc: string;
  rows: BigDataBenchmarkRow[];
}

const ML_PREDICTION_FIXTURES: Record<string, MlPredictionResult> = {
  BTC: {
    symbol: 'BTC',
    assetName: 'Bitcoin',
    predictedDirection: 'UP',
    confidencePercent: 72,
    classProbabilities: { up: 72, sideways: 19, down: 9 },
    horizonLabel: 'Next 24h Regime Classification (Experimental)',
    experimentalBadge: 'EXPERIMENTAL OUTPUT — NOT FINANCIAL ADVICE',
    metadata: {
      modelVersion: 'chainpulse-regime-xgb-v0.4.2-exp',
      evaluatedAtUtc: '2026-12-02 10:00:00 UTC',
      evaluationMetricLabel: 'Out-of-Sample Macro F1 / Directional Accuracy',
      evaluationMetricValue: 'Macro F1: 0.68 | Accuracy: 71.4%',
      validationWindow: '90-Day Rolling Walk-Forward Split',
      featureSetSummary: 'SMA-7/30 spread, 14d rolling volatility, 24h volume delta',
    },
  },
  ETH: {
    symbol: 'ETH',
    assetName: 'Ethereum',
    predictedDirection: 'SIDEWAYS',
    confidencePercent: 64,
    classProbabilities: { up: 21, sideways: 64, down: 15 },
    horizonLabel: 'Next 24h Regime Classification (Experimental)',
    experimentalBadge: 'EXPERIMENTAL OUTPUT — NOT FINANCIAL ADVICE',
    metadata: {
      modelVersion: 'chainpulse-regime-xgb-v0.4.2-exp',
      evaluatedAtUtc: '2026-12-02 10:00:00 UTC',
      evaluationMetricLabel: 'Out-of-Sample Macro F1 / Directional Accuracy',
      evaluationMetricValue: 'Macro F1: 0.65 | Accuracy: 67.8%',
      validationWindow: '90-Day Rolling Walk-Forward Split',
      featureSetSummary: 'SMA-7/30 spread, 14d rolling volatility, 24h volume delta',
    },
  },
  SOL: {
    symbol: 'SOL',
    assetName: 'Solana',
    predictedDirection: 'UP',
    confidencePercent: 69,
    classProbabilities: { up: 69, sideways: 20, down: 11 },
    horizonLabel: 'Next 24h Regime Classification (Experimental)',
    experimentalBadge: 'EXPERIMENTAL OUTPUT — NOT FINANCIAL ADVICE',
    metadata: {
      modelVersion: 'chainpulse-regime-xgb-v0.4.2-exp',
      evaluatedAtUtc: '2026-12-02 10:00:00 UTC',
      evaluationMetricLabel: 'Out-of-Sample Macro F1 / Directional Accuracy',
      evaluationMetricValue: 'Macro F1: 0.66 | Accuracy: 69.2%',
      validationWindow: '90-Day Rolling Walk-Forward Split',
      featureSetSummary: 'SMA-7/30 spread, 14d rolling volatility, 24h volume delta',
    },
  },
  AVAX: {
    symbol: 'AVAX',
    assetName: 'Avalanche',
    predictedDirection: 'DOWN',
    confidencePercent: 61,
    classProbabilities: { up: 16, sideways: 23, down: 61 },
    horizonLabel: 'Next 24h Regime Classification (Experimental)',
    experimentalBadge: 'EXPERIMENTAL OUTPUT — NOT FINANCIAL ADVICE',
    metadata: {
      modelVersion: 'chainpulse-regime-xgb-v0.4.2-exp',
      evaluatedAtUtc: '2026-12-02 10:00:00 UTC',
      evaluationMetricLabel: 'Out-of-Sample Macro F1 / Directional Accuracy',
      evaluationMetricValue: 'Macro F1: 0.63 | Accuracy: 64.5%',
      validationWindow: '90-Day Rolling Walk-Forward Split',
      featureSetSummary: 'SMA-7/30 spread, 14d rolling volatility, 24h volume delta',
    },
  },
};

const VOLATILITY_LOOKUP: Record<string, number> = {
  BTC: 38.4,
  ETH: 46.2,
  SOL: 64.8,
  AVAX: 71.5,
};

export async function fetchMlPrediction(
  symbol: string,
  options?: { simulateUnavailable?: boolean }
): Promise<MlPredictionResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const upper = symbol.toUpperCase();
      const coin = MARKET_ITEMS.find((c) => c.symbol === upper) || MARKET_ITEMS[0];
      const fallbackMarketContext = {
        spotPriceUsd: coin.price,
        change24hPercent: coin.change24h,
        volatility14dPercent: VOLATILITY_LOOKUP[coin.symbol] || 45.0,
      };

      if (options?.simulateUnavailable) {
        resolve({
          prediction: null,
          unavailableReason:
            'خدمة الاستنتاج التجريبي (ML Inference Endpoint) غير متاحة حالياً أو تجاوزت مهلة الاستجابة. يمكنك متابعة بيانات السوق الحية وتقرير مختبر البيانات الضخمة أدناه.',
          fallbackMarketContext,
        });
        return;
      }

      resolve({
        prediction: ML_PREDICTION_FIXTURES[coin.symbol] || ML_PREDICTION_FIXTURES.BTC,
        unavailableReason: null,
        fallbackMarketContext,
      });
    }, 300);
  });
}

export async function fetchBigDataBenchmark(): Promise<BigDataBenchmarkReport> {
  return {
    title: 'Big Data Lab Benchmark: Raw CSV vs Columnar Parquet (PySpark)',
    datasetDescription: 'Historical OHLCV & On-Chain Tick Archive (5,000,000 records)',
    benchmarkedBy: 'Data & Analytics Lab (Nermeen)',
    reportDateUtc: '2026-12-01 UTC',
    rows: [
      {
        id: 'read_latency',
        metricName: 'Full Dataset Scan & Load Time',
        unit: 'Seconds (s)',
        csvValue: 4.8,
        parquetPySparkValue: 0.95,
        labNote: 'Columnar pruning reduces I/O overhead on multi-million row scans',
      },
      {
        id: 'agg_latency',
        metricName: 'Rolling Window Aggregation Query',
        unit: 'Seconds (s)',
        csvValue: 3.2,
        parquetPySparkValue: 0.62,
        labNote: 'Vectorized execution and predicate pushdown in PySpark',
      },
      {
        id: 'storage_size',
        metricName: 'Compressed Disk Footprint',
        unit: 'Megabytes (MB)',
        csvValue: 420.0,
        parquetPySparkValue: 98.5,
        labNote: 'Snappy columnar compression vs uncompressed plain-text CSV',
      },
      {
        id: 'peak_memory',
        metricName: 'Peak Worker Memory Usage',
        unit: 'Megabytes (MB)',
        csvValue: 1150.0,
        parquetPySparkValue: 340.0,
        labNote: 'Partitioned batch reads avoid loading full raw text into RAM',
      },
    ],
  };
}

// ============================================================================
// WEEK 8: Grounded AI Analyst, Executive Brief Reports & Bilingual Glossary
// ============================================================================

export interface SupportingMetric {
  id: string;
  label: string;
  value: string;
  unit: string;
  period: string;
  source: string;
}

export interface AiAnalystAnswer {
  question: string;
  status: 'SUPPORTED' | 'UNSUPPORTED';
  answerTitle: string;
  summaryText: string;
  analysisPeriod: string;
  generatedAtUtc: string;
  pipelineSource: string;
  supportingMetrics: SupportingMetric[];
  unsupportedReason?: string;
}

export interface AiAnalystResponse {
  result: AiAnalystAnswer | null;
  apiError: string | null;
}

export const SUGGESTED_ANALYST_QUESTIONS: string[] = [
  'Why is Bitcoin showing upward momentum over the last 24 hours?',
  'Which tracked asset has the highest 14-day volatility right now?',
  'How does Parquet with PySpark compare to CSV in the Big Data Lab?',
  'What is Ethereum current network fee rate and latest block height?',
];

export const UNSUPPORTED_QUESTION_SAMPLE =
  'What will Bitcoin exact price be next month and should I buy now?';

export async function askChainPulseAnalyst(
  rawQuestion: string,
  options?: { simulateApiError?: boolean }
): Promise<AiAnalystResponse> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const nowUtc = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

      if (options?.simulateApiError) {
        resolve({
          result: null,
          apiError:
            'فشل الاتصال بخط أنابيب التحليل في الخادم (Server Fact Pipeline HTTP 503). الواجهة لا تولّد إجابات من تلقاء نفسها عند انقطاع المصدر.',
        });
        return;
      }

      const q = rawQuestion.trim();
      const lower = q.toLowerCase();

      if (!q) {
        resolve({
          result: {
            question: '(Empty Query)',
            status: 'UNSUPPORTED',
            answerTitle: 'Empty Question Provided',
            summaryText: 'يرجى كتابة سؤال أو اختيار أحد الأسئلة المقترحة المرتبطة ببيانات المنصة.',
            analysisPeriod: 'N/A',
            generatedAtUtc: nowUtc,
            pipelineSource: 'Server-Side Fact Pipeline (Mahmoud API v1)',
            supportingMetrics: [],
            unsupportedReason: 'No query text submitted to the fact pipeline.',
          },
          apiError: null,
        });
        return;
      }

      // 1. BTC momentum / price / SMA question
      if (lower.includes('bitcoin') || lower.includes('btc') || lower.includes('momentum') || lower.includes('upward')) {
        if (lower.includes('next month') || lower.includes('guarantee') || lower.includes('should i buy') || lower.includes('predict exact')) {
          resolve({
            result: {
              question: q,
              status: 'UNSUPPORTED',
              answerTitle: 'Unsupported Query — Out of Verified Fact Scope',
              summaryText:
                'لا يمكن لنظام التحليل توقع الأسعار المستقبلية الدقيقة أو تقديم توصيات شراء/بيع. يقتصر التحليل على تلخيص القياسات التاريخية والحالية الموثقة فقط.',
              analysisPeriod: 'Historical & Live Telemetry Window Only',
              generatedAtUtc: nowUtc,
              pipelineSource: 'Server-Side Fact Pipeline (Mahmoud API v1 — Guardrail Active)',
              supportingMetrics: [],
              unsupportedReason:
                'Future price guarantees and financial advice are blocked by server prompt/fact boundaries.',
            },
            apiError: null,
          });
          return;
        }

        resolve({
          result: {
            question: q,
            status: 'SUPPORTED',
            answerTitle: 'Bitcoin (BTC) Short-Term Trend & Moving Average Summary',
            summaryText:
              'خلال نافذة الـ 24 ساعة الماضية، ارتفع سعر البيتكوين الفوري بنسبة +2.5% ليصل إلى $64,250 مع بقائه أعلى من المتوسط المتحرك لـ 7 أيام ($63,400) والمتوسط لـ 30 يوماً ($61,150)، مما يعكس زخماً إيجابياً مدعوماً بحجم تداول يومي يبلغ $34.50B.',
            analysisPeriod: '24h Spot Window & 30-Day Daily Close Window',
            generatedAtUtc: nowUtc,
            pipelineSource: 'Server-Side Fact Pipeline (Market & Analytics Endpoints)',
            supportingMetrics: [
              { id: 'btc-spot', label: 'BTC Spot Price', value: '$64,250.00', unit: 'USD ($)', period: 'Live Snapshot', source: 'Market Endpoint' },
              { id: 'btc-24h', label: '24h Price Change', value: '+2.50%', unit: 'Percentage (%)', period: '24h Window', source: 'Market Endpoint' },
              { id: 'btc-sma7', label: '7-Day Moving Average (SMA-7)', value: '$63,400.00', unit: 'USD ($)', period: '7-Day Rolling', source: 'Analytics Endpoint' },
              { id: 'btc-vol', label: '24h Trading Volume', value: '$34.50B', unit: 'Billions USD', period: '24h Window', source: 'Market Endpoint' },
            ],
          },
          apiError: null,
        });
        return;
      }

      // 2. Volatility question
      if (lower.includes('volatility') || lower.includes('volatile') || lower.includes('risk') || lower.includes('avax') || lower.includes('sol')) {
        resolve({
          result: {
            question: q,
            status: 'SUPPORTED',
            answerTitle: '14-Day Annualized Volatility Comparison Across Assets',
            summaryText:
              'تُسجل عملة Avalanche (AVAX) أعلى تذبذب سعري سنوي خلال نافذة الـ 14 يوماً بنسبة 71.5%، تليها Solana (SOL) بنسبة 64.8%، بينما يُظهر Bitcoin (BTC) أقل تذبذب نسبي بين الأصول المتابعة عند 38.4%.',
            analysisPeriod: '14-Day Rolling Window',
            generatedAtUtc: nowUtc,
            pipelineSource: 'Server-Side Fact Pipeline (Analytics Endpoint)',
            supportingMetrics: [
              { id: 'vol-avax', label: 'AVAX Annualized Volatility', value: '71.5%', unit: 'Percentage (%)', period: '14-Day Rolling', source: 'Analytics Endpoint' },
              { id: 'vol-sol', label: 'SOL Annualized Volatility', value: '64.8%', unit: 'Percentage (%)', period: '14-Day Rolling', source: 'Analytics Endpoint' },
              { id: 'vol-eth', label: 'ETH Annualized Volatility', value: '46.2%', unit: 'Percentage (%)', period: '14-Day Rolling', source: 'Analytics Endpoint' },
              { id: 'vol-btc', label: 'BTC Annualized Volatility', value: '38.4%', unit: 'Percentage (%)', period: '14-Day Rolling', source: 'Analytics Endpoint' },
            ],
          },
          apiError: null,
        });
        return;
      }

      // 3. Big Data Lab Parquet vs CSV question
      if (lower.includes('parquet') || lower.includes('pyspark') || lower.includes('csv') || lower.includes('big data') || lower.includes('lab')) {
        resolve({
          result: {
            question: q,
            status: 'SUPPORTED',
            answerTitle: 'Big Data Lab Storage & Scan Performance Summary',
            summaryText:
              'وفق نتائج اختبارات مختبر البيانات الضخمة على أرشيف يضم 5 ملايين سجل، خفّض تنسيق Parquet مع PySpark زمن مسح البيانات الكامل من 4.8 ثوانٍ إلى 0.95 ثانية، وقلّص مساحة التخزين على القرص من 420.0 MB إلى 98.5 MB.',
            analysisPeriod: 'Lab Benchmark Run (2026-12-01 UTC — 5M Records)',
            generatedAtUtc: nowUtc,
            pipelineSource: 'Server-Side Fact Pipeline (Big Data Lab Report)',
            supportingMetrics: [
              { id: 'bd-scan-csv', label: 'CSV Full Scan Time', value: '4.80 s', unit: 'Seconds (s)', period: '5M Records Run', source: 'Big Data Lab' },
              { id: 'bd-scan-pq', label: 'Parquet/PySpark Scan Time', value: '0.95 s', unit: 'Seconds (s)', period: '5M Records Run', source: 'Big Data Lab' },
              { id: 'bd-disk-csv', label: 'CSV Disk Footprint', value: '420.0 MB', unit: 'Megabytes (MB)', period: '5M Records Run', source: 'Big Data Lab' },
              { id: 'bd-disk-pq', label: 'Parquet Disk Footprint', value: '98.5 MB', unit: 'Megabytes (MB)', period: '5M Records Run', source: 'Big Data Lab' },
            ],
          },
          apiError: null,
        });
        return;
      }

      // 4. Ethereum network / fee / block question
      if (lower.includes('ethereum') || lower.includes('eth') || lower.includes('fee') || lower.includes('block') || lower.includes('gwei')) {
        resolve({
          result: {
            question: q,
            status: 'SUPPORTED',
            answerTitle: 'Ethereum Mainnet Telemetry & Fee Summary',
            summaryText:
              'تعمل شبكة Ethereum Mainnet حالياً عند البلوك رقم #21,264,927 بمعدل رسوم أساسية يبلغ 18.4 Gwei وسرعة معالجة 15.4 معاملة في الثانية، بينما يتداول سعر ETH عند $3,450.50 بانخفاض -1.2% خلال 24 ساعة.',
            analysisPeriod: 'Live Mainnet Telemetry & 24h Market Window',
            generatedAtUtc: nowUtc,
            pipelineSource: 'Server-Side Fact Pipeline (Blockchain & Market Endpoints)',
            supportingMetrics: [
              { id: 'eth-block', label: 'ETH Latest Block', value: '#21,264,927', unit: 'Block Height', period: 'Live Telemetry', source: 'Blockchain Explorer' },
              { id: 'eth-fee', label: 'Base Network Fee', value: '18.4 Gwei', unit: 'Gwei', period: 'Live Telemetry', source: 'Blockchain Explorer' },
              { id: 'eth-tps', label: 'Network Throughput', value: '15.4 tx/sec', unit: 'tx/sec', period: 'Live Telemetry', source: 'Blockchain Explorer' },
              { id: 'eth-price', label: 'ETH Spot Price', value: '$3,450.50', unit: 'USD ($)', period: '24h Window', source: 'Market Endpoint' },
            ],
          },
          apiError: null,
        });
        return;
      }

      // Default: Unsupported question outside verified metrics
      resolve({
        result: {
          question: q,
          status: 'UNSUPPORTED',
          answerTitle: 'Unsupported Question — Outside Grounded Dataset',
          summaryText:
            'هذا السؤال خارج نطاق البيانات الموثقة المتوفرة حالياً في خادم المنصة. حفاظاً على الدقة، لا يقوم النظام باختراع أرقام أو استنتاجات غير مدعومة.',
          analysisPeriod: 'No Matching Telemetry Window',
          generatedAtUtc: nowUtc,
          pipelineSource: 'Server-Side Fact Pipeline (Mahmoud API v1 — Guardrail Active)',
          supportingMetrics: [],
          unsupportedReason:
            'Query does not map to verified Market, Analytics, Blockchain, or Big Data Lab metrics.',
        },
        apiError: null,
      });
    }, 300);
  });
}

export type BriefFrequency = 'DAILY' | 'WEEKLY';

export interface ExecutiveBriefReport {
  frequency: BriefFrequency;
  reportId: string;
  title: string;
  periodCovered: string;
  generatedAtUtc: string;
  preparedBy: string;
  executiveSummary: string;
  keyMetrics: { label: string; value: string; unit: string; period: string; delta: string }[];
  highlights: { section: string; detail: string }[];
  methodologyNote: string;
}

export async function fetchExecutiveBrief(frequency: BriefFrequency): Promise<ExecutiveBriefReport> {
  const generatedAtUtc = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  if (frequency === 'WEEKLY') {
    return {
      frequency: 'WEEKLY',
      reportId: 'CP-BRIEF-W49-2026',
      title: 'ChainPulse AI — Weekly Market, Blockchain & Lab Brief',
      periodCovered: '7-Day Rolling Window (2026-12-01 to 2026-12-08 UTC)',
      generatedAtUtc,
      preparedBy: 'ChainPulse AI Automated Reporting Pipeline',
      executiveSummary:
        'سجلت أسواق العملات الرقمية الرئيسية أداءً إيجابياً خلال الأسبوع بقيادة Solana (+13.92% / 7D) وBitcoin (+6.00% / 7D)، مع استقرار رسوم شبكة Ethereum عند 18.4 Gwei وتفوق معالجة Parquet/PySpark في تقليص زمن الاستعلامات بنسبة تتجاوز 80% مقارنة بملفات CSV.',
      keyMetrics: [
        { label: 'Total Crypto Market Cap', value: '$2.34T', unit: 'USD ($)', period: 'End of 7D Window', delta: '+4.10%' },
        { label: 'BTC 7-Day Return', value: '$64,250.00', unit: 'USD ($)', period: '7D Window', delta: '+6.00%' },
        { label: 'SOL 7-Day Return', value: '$145.80', unit: 'USD ($)', period: '7D Window', delta: '+13.92%' },
        { label: 'Parquet vs CSV Scan Speedup', value: '0.95s vs 4.80s', unit: 'Seconds (s)', period: '5M Records Lab Run', delta: '-80.2% Latency' },
      ],
      highlights: [
        {
          section: '1. Market Trend & Moving Averages',
          detail: 'يتداول BTC فوق متوسطه المتحرك لـ 7 أيام ($63,400) ولـ 30 يوماً ($61,150)، مع بقاء هيمنة البيتكوين عند 54.1% من إجمالي القيمة السوقية.',
        },
        {
          section: '2. Volatility & Cross-Asset Correlation',
          detail: 'أظهرت مصفوفة الارتباط لـ 30 يوماً ارتباطاً قوياً بين BTC وETH (r = 0.86)، بينما سجلت AVAX أعلى تذبذب سنوي لـ 14 يوماً عند 71.5%.',
        },
        {
          section: '3. Public Blockchain Telemetry',
          detail: 'بلغ ارتفاع البلوك في Ethereum #21,264,927 بمتوسط رسوم 18.4 Gwei، وفي Bitcoin #871,938 بمتوسط رسوم 14.2 sat/vB.',
        },
        {
          section: '4. Experimental ML Regime Note',
          detail: 'يشير النموذج التجريبي (v0.4.2-exp) إلى تصنيف UP لعملة BTC بدرجة ترجيح 72% (إشارة إحصائية تجريبية وليست نصيحة استثمارية).',
        },
      ],
      methodologyNote:
        'جميع الأرقام مستمدة حصرياً من نقاط النهاية الموثقة في المنصة (Market, Analytics, Blockchain Explorer, Big Data Lab) دون أي توليد تخميني.',
    };
  }

  return {
    frequency: 'DAILY',
    reportId: 'CP-BRIEF-D20261208',
    title: 'ChainPulse AI — Daily Market & Telemetry Brief',
    periodCovered: '24-Hour Rolling Window (Ending 2026-12-08 UTC)',
    generatedAtUtc,
    preparedBy: 'ChainPulse AI Automated Reporting Pipeline',
    executiveSummary:
      'ارتفع إجمالي القيمة السوقية للعملات الرقمية بنسبة +1.85% خلال آخر 24 ساعة ليصل إلى $2.34T بحجم تداول يومي $84.2B. تصدرت Solana قائمة الرابحين بنسبة +5.80%، تلاها Bitcoin بنسبة +2.50%، فيما تراجعت Ethereum بشكل طفيف بنسبة -1.20%.',
    keyMetrics: [
      { label: 'Total Market Cap', value: '$2.34T', unit: 'USD ($)', period: '24h Window', delta: '+1.85%' },
      { label: '24h Trading Volume', value: '$84.2B', unit: 'USD ($)', period: '24h Window', delta: '+6.40%' },
      { label: 'Top 24h Gainer (SOL)', value: '$145.80', unit: 'USD ($)', period: '24h Window', delta: '+5.80%' },
      { label: 'ETH Base Network Fee', value: '18.4 Gwei', unit: 'Gwei', period: 'Live Telemetry', delta: 'Normal Load' },
    ],
    highlights: [
      {
        section: '1. Spot Market Movers (24h)',
        detail: 'حققت SOL أعلى مكاسب يومية (+5.8% إلى $145.80) وBTC (+2.5% إلى $64,250)، بينما سجلت AVAX (-2.4%) وETH (-1.2%) تراجعاً محدوداً.',
      },
      {
        section: '2. Risk & Volatility Snapshot',
        detail: 'استقر مؤشر التذبذب العام عند 42.8 نقطة (-1.15% خلال 24 ساعة)، مع بقاء التذبذب المحقق لـ 14 يوماً لعملة BTC عند 38.4%.',
      },
      {
        section: '3. Data Freshness & Pipeline Health',
        detail: 'جميع تدفقات البيانات المباشرة نشطة ومحدثة ضمن نافذة أقل من 5 دقائق دون تسجيل أي انقطاع في المزود.',
      },
    ],
    methodologyNote:
      'تقرير يومي موجز مبني على بيانات السوق والبلوكتشين المباشرة ومصمم للعرض على الشاشة والطباعة المباشرة (Print Preview).',
  };
}

export interface GlossaryEntry {
  id: string;
  termEn: string;
  termAr: string;
  category: 'Market & Risk' | 'Technical & Analytics' | 'Blockchain' | 'ML & Big Data';
  definitionEn: string;
  meaningAr: string;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'mcap',
    termEn: 'Market Capitalization (Market Cap)',
    termAr: 'القيمة السوقية الإجمالية',
    category: 'Market & Risk',
    definitionEn: 'Total market value of a cryptocurrency circulating supply, calculated as current price multiplied by circulating coins.',
    meaningAr: 'إجمالي القيمة السوقية للعملة الرقمية، وتُحسب بضرب السعر الحالي في عدد العملات المتداولة في السوق.',
  },
  {
    id: 'volatility',
    termEn: 'Annualized Rolling Volatility',
    termAr: 'التذبذب السعري السنوي المتحرك',
    category: 'Market & Risk',
    definitionEn: 'Statistical measure of price dispersion over a rolling window (e.g., 14 days), scaled to an annual percentage.',
    meaningAr: 'مقياس إحصائي لمدى حدة تقلب سعر الأصل صعوداً وهبوطاً خلال نافذة زمنية محددة (مثل 14 يوماً) معبّراً عنه كنسبة مئوية سنوية.',
  },
  {
    id: 'sma',
    termEn: 'Simple Moving Average (SMA)',
    termAr: 'المتوسط المتحرك البسيط',
    category: 'Technical & Analytics',
    definitionEn: 'Unweighted mean of closing prices over a fixed number of past periods (such as 7 days or 30 days) used to smooth short-term noise.',
    meaningAr: 'متوسط أسعار الإغلاق خلال فترة زمنية محددة (مثل 7 أو 30 يوماً) لتوضيح الاتجاه العام للسوق وتقليل الضوضاء اللحظية.',
  },
  {
    id: 'correlation',
    termEn: 'Pearson Correlation Coefficient (r)',
    termAr: 'معامل ارتباط بيرسون',
    category: 'Technical & Analytics',
    definitionEn: 'Metric ranging from -1.0 to +1.0 measuring how closely two assets move together in daily returns.',
    meaningAr: 'مقياس يتراوح بين -1.0 و +1.0 يوضح درجة تحرك عملتين معاً؛ القيمة القريبة من +1 تعني تحركهما في نفس الاتجاه غالباً.',
  },
  {
    id: 'stale-data',
    termEn: 'Stale Data Indicator (>5m)',
    termAr: 'مؤشر البيانات القديمة أو المتأخرة',
    category: 'Technical & Analytics',
    definitionEn: 'Freshness warning triggered when displayed market telemetry has not been refreshed within the 5-minute threshold.',
    meaningAr: 'تنبيه بصري يظهر عندما يتجاوز عمر البيانات المعروضة 5 دقائق دون تحديث جديد من الخادم.',
  },
  {
    id: 'tx-hash',
    termEn: 'Transaction Hash (TxID)',
    termAr: 'معرّف المعاملة الرقمي (الهاش)',
    category: 'Blockchain',
    definitionEn: 'Unique cryptographic identifier generated for every verified transaction recorded on a public blockchain.',
    meaningAr: 'بصمة رقمية فريدة تُنشأ لكل معاملة على البلوكتشين وتُستخدم لتتبع حالتها وتفاصيلها في المستكشف العام.',
  },
  {
    id: 'block-height',
    termEn: 'Block Height',
    termAr: 'رقم أو ارتفاع البلوك',
    category: 'Blockchain',
    definitionEn: 'Sequential number indicating the exact position of a block in the blockchain ledger since the genesis block.',
    meaningAr: 'الرقم التسلسلي للكتلة (البلوك) داخل سلسلة البلوكتشين، ويُستخدم لتحديد وقت تأكيد المعاملة وعدد التأكيدات اللاحقة.',
  },
  {
    id: 'gwei',
    termEn: 'Gwei (Gas Price Unit)',
    termAr: 'جوي (وحدة تسعير رسوم إيثيريوم)',
    category: 'Blockchain',
    definitionEn: 'Denomination of Ether (1 Gwei = 10^-9 ETH) used to express transaction gas fees on the Ethereum network.',
    meaningAr: 'وحدة قياس صغيرة من عملة الإيثيريوم تُستخدم لحساب تكلفة تنفيذ المعاملات (رسوم الغاز) على شبكة إيثيريوم.',
  },
  {
    id: 'regime-ml',
    termEn: 'Market Regime Classification (UP / SIDEWAYS / DOWN)',
    termAr: 'تصنيف حالة واتجاه السوق بالذكاء الاصطناعي',
    category: 'ML & Big Data',
    definitionEn: 'Experimental machine learning output categorizing short-term market behavior into directional or sideways regimes with probability scores.',
    meaningAr: 'مخرج تجريبي لنموذج التعلم الآلي يصنف سلوك السوق قصير المدى إلى صاعد أو عرضي أو هابط مع نسب ترجيح احتمالية.',
  },
  {
    id: 'confidence-score',
    termEn: 'Model Confidence Score',
    termAr: 'درجة ثقة أو ترجيح النموذج',
    category: 'ML & Big Data',
    definitionEn: 'Estimated probability assigned by a classifier to its top predicted class; it is not a guarantee of future price movement.',
    meaningAr: 'نسبة الاحتمال التي يمنحها النموذج للفئة الأعلى ترجيحاً بناءً على البيانات التاريخية، ولا تعني ضمان تحقق الحركة فعلياً.',
  },
  {
    id: 'parquet',
    termEn: 'Apache Parquet (Columnar Storage)',
    termAr: 'تنسيق باركيه للتخزين العمودي',
    category: 'ML & Big Data',
    definitionEn: 'Compressed, column-oriented data file format optimized for fast analytical queries and lower disk/memory footprint in PySpark.',
    meaningAr: 'تنسيق ملفات بيانات مضغوط يخزن البيانات بشكل عمودي لتسريع التحليلات الضخمة وتقليل استهلاك الذاكرة ومساحة التخزين مقارنة بـ CSV.',
  },
];