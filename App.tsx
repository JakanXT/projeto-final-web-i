import React, { useEffect, useMemo, useState } from 'react';
import type { GestureResponderEvent } from 'react-native';
import {
  BackHandler,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar as NativeStatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';

/* -------------------------------------------------------------------------- */
/*                                   TIPOS                                    */
/* -------------------------------------------------------------------------- */

type ThemeMode = 'dark' | 'light';
type CoinKey = 'dolar' | 'tether' | 'bitcoin' | 'ethereum';
type PeriodKey = 'hoje' | '7d' | 'mes' | 'ano';
type ConversionDirection = 'TO_BRL' | 'FROM_BRL';
type IconName =
  | 'sun'
  | 'moon'
  | 'pin'
  | 'mail'
  | 'phone'
  | 'chevron'
  | 'arrow-left'
  | 'swap';

type DataPoint = { t: string; v: number };

type PeriodData = {
  label: string;
  change: number;
  points: DataPoint[];
};

type CoinConfig = {
  key: CoinKey;
  title: string;
  navTitle: string;
  navSubtitle: string;
  tag: string;
  code: string;
  prefix: string;
  currentPrice: number;
  color: string;
  tint: string;
  isCrypto: boolean;
  defaultAmount: number;
  defaultBrl: number;
  periods: Record<PeriodKey, PeriodData>;
};

type Palette = {
  bg: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  cardPressed: string;
  text: string;
  secondary: string;
  muted: string;
  border: string;
  borderStrong: string;
  purple: string;
  purpleStrong: string;
  purpleSoft: string;
  green: string;
  red: string;
  chartGrid: string;
  chartAxis: string;
  chartGuide: string;
  chartDotFill: string;
  chartAvg: string;
  chartAvgPillBg: string;
  chartAvgPillText: string;
  inputBg: string;
  resultBg: string;
  shadow: string;
  statusBar: 'light' | 'dark';
};

/* -------------------------------------------------------------------------- */
/*                                   TEMAS                                    */
/* -------------------------------------------------------------------------- */

const PALETTES: Record<ThemeMode, Palette> = {
  dark: {
    bg: '#0A0A0F',
    surface: '#111018',
    surfaceAlt: '#0D0C13',
    card: '#17161F',
    cardPressed: '#1E1C28',
    text: '#F8F7FC',
    secondary: '#A1A1AA',
    muted: '#71717A',
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(139,92,246,0.40)',
    purple: '#8B5CF6',
    purpleStrong: '#7C3AED',
    purpleSoft: 'rgba(139,92,246,0.14)',
    green: '#22C55E',
    red: '#EF4444',
    chartGrid: 'rgba(255,255,255,0.07)',
    chartAxis: '#71717A',
    chartGuide: 'rgba(255,255,255,0.28)',
    chartDotFill: '#17161F',
    chartAvg: '#A78BFA',
    chartAvgPillBg: '#272238',
    chartAvgPillText: '#C4B5FD',
    inputBg: '#0D0C13',
    resultBg: 'rgba(139,92,246,0.10)',
    shadow: '#000000',
    statusBar: 'light',
  },
  light: {
    bg: '#F4F5F8',
    surface: '#FFFFFF',
    surfaceAlt: '#EEF0F4',
    card: '#FFFFFF',
    cardPressed: '#F8F8FB',
    text: '#111827',
    secondary: '#4B5563',
    muted: '#6B7280',
    border: '#E5E7EB',
    borderStrong: 'rgba(124,58,237,0.38)',
    purple: '#7C3AED',
    purpleStrong: '#6D28D9',
    purpleSoft: 'rgba(124,58,237,0.08)',
    green: '#16A34A',
    red: '#DC2626',
    chartGrid: 'rgba(17,24,39,0.07)',
    chartAxis: '#6B7280',
    chartGuide: 'rgba(17,24,39,0.25)',
    chartDotFill: '#FFFFFF',
    chartAvg: '#7C3AED',
    chartAvgPillBg: '#EDE9FE',
    chartAvgPillText: '#6D28D9',
    inputBg: '#F5F3FF',
    resultBg: 'rgba(124,58,237,0.07)',
    shadow: '#111827',
    statusBar: 'dark',
  },
};

/* -------------------------------------------------------------------------- */
/*                              DADOS DE COTAÇÃO                              */
/* -------------------------------------------------------------------------- */

const PERIODS: { key: PeriodKey; label: string }[] = [
  { key: 'hoje', label: 'Hoje' },
  { key: '7d', label: '7 Dias' },
  { key: 'mes', label: 'Mês' },
  { key: 'ano', label: 'Ano' },
];

const COINS: Record<CoinKey, CoinConfig> = {
  dolar: {
    key: 'dolar',
    title: 'Dólar Hoje',
    navTitle: 'Dólar Hoje',
    navSubtitle: 'Cotação comercial em reais',
    tag: 'CÂMBIO COMERCIAL • USD',
    code: 'USD',
    prefix: 'US$',
    currentPrice: 5.42,
    color: '#22C55E',
    tint: 'rgba(34,197,94,0.14)',
    isCrypto: false,
    defaultAmount: 100,
    defaultBrl: 500,
    periods: {
      hoje: {
        label: 'Hoje',
        change: 0.48,
        points: [
          { t: '09:00', v: 5.39 },
          { t: '10:00', v: 5.4 },
          { t: '11:00', v: 5.38 },
          { t: '12:00', v: 5.41 },
          { t: '13:00', v: 5.43 },
          { t: '14:00', v: 5.41 },
          { t: '15:00', v: 5.44 },
          { t: '16:00', v: 5.42 },
        ],
      },
      '7d': {
        label: '7 Dias',
        change: 1.31,
        points: [
          { t: '03/12', v: 5.35 },
          { t: '04/12', v: 5.37 },
          { t: '05/12', v: 5.36 },
          { t: '06/12', v: 5.39 },
          { t: '07/12', v: 5.4 },
          { t: '08/12', v: 5.41 },
          { t: '09/12', v: 5.42 },
        ],
      },
      mes: {
        label: 'Mês',
        change: -0.91,
        points: [
          { t: 'Sem 1', v: 5.47 },
          { t: 'Sem 2', v: 5.45 },
          { t: 'Sem 3', v: 5.39 },
          { t: 'Sem 4', v: 5.41 },
          { t: 'Atual', v: 5.42 },
        ],
      },
      ano: {
        label: 'Ano',
        change: 8.62,
        points: [
          { t: 'Jan', v: 4.99 },
          { t: 'Mar', v: 5.05 },
          { t: 'Mai', v: 5.18 },
          { t: 'Jul', v: 5.34 },
          { t: 'Set', v: 5.46 },
          { t: 'Nov', v: 5.38 },
          { t: 'Dez', v: 5.42 },
        ],
      },
    },
  },
  tether: {
    key: 'tether',
    title: 'Dólar Tether',
    navTitle: 'Dólar Tether',
    navSubtitle: 'Stablecoin USDT em reais',
    tag: 'STABLECOIN • USDT',
    code: 'USDT',
    prefix: 'USDT',
    currentPrice: 5.44,
    color: '#26A17B',
    tint: 'rgba(38,161,123,0.14)',
    isCrypto: false,
    defaultAmount: 100,
    defaultBrl: 500,
    periods: {
      hoje: {
        label: 'Hoje',
        change: 0.55,
        points: [
          { t: '09:00', v: 5.41 },
          { t: '10:00', v: 5.42 },
          { t: '11:00', v: 5.4 },
          { t: '12:00', v: 5.43 },
          { t: '13:00', v: 5.45 },
          { t: '14:00', v: 5.43 },
          { t: '15:00', v: 5.46 },
          { t: '16:00', v: 5.44 },
        ],
      },
      '7d': {
        label: '7 Dias',
        change: 1.49,
        points: [
          { t: '03/12', v: 5.36 },
          { t: '04/12', v: 5.38 },
          { t: '05/12', v: 5.39 },
          { t: '06/12', v: 5.41 },
          { t: '07/12', v: 5.42 },
          { t: '08/12', v: 5.43 },
          { t: '09/12', v: 5.44 },
        ],
      },
      mes: {
        label: 'Mês',
        change: -0.73,
        points: [
          { t: 'Sem 1', v: 5.48 },
          { t: 'Sem 2', v: 5.46 },
          { t: 'Sem 3', v: 5.41 },
          { t: 'Sem 4', v: 5.43 },
          { t: 'Atual', v: 5.44 },
        ],
      },
      ano: {
        label: 'Ano',
        change: 8.8,
        points: [
          { t: 'Jan', v: 5.0 },
          { t: 'Mar', v: 5.07 },
          { t: 'Mai', v: 5.2 },
          { t: 'Jul', v: 5.36 },
          { t: 'Set', v: 5.49 },
          { t: 'Nov', v: 5.4 },
          { t: 'Dez', v: 5.44 },
        ],
      },
    },
  },
  bitcoin: {
    key: 'bitcoin',
    title: 'Bitcoin Hoje',
    navTitle: 'Bitcoin Hoje',
    navSubtitle: 'Cotação do BTC em reais',
    tag: 'CRIPTOMOEDA • BTC',
    code: 'BTC',
    prefix: 'BTC',
    currentPrice: 518450,
    color: '#F7931A',
    tint: 'rgba(247,147,26,0.14)',
    isCrypto: true,
    defaultAmount: 0.05,
    defaultBrl: 10000,
    periods: {
      hoje: {
        label: 'Hoje',
        change: 2.15,
        points: [
          { t: '09:00', v: 507500 },
          { t: '10:00', v: 509200 },
          { t: '11:00', v: 511800 },
          { t: '12:00', v: 510400 },
          { t: '13:00', v: 514900 },
          { t: '14:00', v: 516200 },
          { t: '15:00', v: 521100 },
          { t: '16:00', v: 518450 },
        ],
      },
      '7d': {
        label: '7 Dias',
        change: 6.42,
        points: [
          { t: '03/12', v: 487150 },
          { t: '04/12', v: 492300 },
          { t: '05/12', v: 498900 },
          { t: '06/12', v: 505400 },
          { t: '07/12', v: 503200 },
          { t: '08/12', v: 512800 },
          { t: '09/12', v: 518450 },
        ],
      },
      mes: {
        label: 'Mês',
        change: 14.85,
        points: [
          { t: 'Sem 1', v: 451400 },
          { t: 'Sem 2', v: 468900 },
          { t: 'Sem 3', v: 489200 },
          { t: 'Sem 4', v: 506700 },
          { t: 'Atual', v: 518450 },
        ],
      },
      ano: {
        label: 'Ano',
        change: 118.4,
        points: [
          { t: 'Jan', v: 237380 },
          { t: 'Mar', v: 325400 },
          { t: 'Mai', v: 358900 },
          { t: 'Jul', v: 342100 },
          { t: 'Set', v: 389500 },
          { t: 'Nov', v: 482300 },
          { t: 'Dez', v: 518450 },
        ],
      },
    },
  },
  ethereum: {
    key: 'ethereum',
    title: 'Ethereum Hoje',
    navTitle: 'Ethereum Hoje',
    navSubtitle: 'Cotação do ETH em reais',
    tag: 'CRIPTOMOEDA • ETH',
    code: 'ETH',
    prefix: 'ETH',
    currentPrice: 18420,
    color: '#627EEA',
    tint: 'rgba(98,126,234,0.14)',
    isCrypto: true,
    defaultAmount: 0.5,
    defaultBrl: 10000,
    periods: {
      hoje: {
        label: 'Hoje',
        change: 1.82,
        points: [
          { t: '09:00', v: 18090 },
          { t: '10:00', v: 18140 },
          { t: '11:00', v: 18210 },
          { t: '12:00', v: 18175 },
          { t: '13:00', v: 18310 },
          { t: '14:00', v: 18360 },
          { t: '15:00', v: 18490 },
          { t: '16:00', v: 18420 },
        ],
      },
      '7d': {
        label: '7 Dias',
        change: 5.14,
        points: [
          { t: '03/12', v: 17520 },
          { t: '04/12', v: 17680 },
          { t: '05/12', v: 17810 },
          { t: '06/12', v: 18050 },
          { t: '07/12', v: 17990 },
          { t: '08/12', v: 18240 },
          { t: '09/12', v: 18420 },
        ],
      },
      mes: {
        label: 'Mês',
        change: 11.3,
        points: [
          { t: 'Sem 1', v: 16550 },
          { t: 'Sem 2', v: 17120 },
          { t: 'Sem 3', v: 17690 },
          { t: 'Sem 4', v: 18110 },
          { t: 'Atual', v: 18420 },
        ],
      },
      ano: {
        label: 'Ano',
        change: 64.46,
        points: [
          { t: 'Jan', v: 11200 },
          { t: 'Mar', v: 14850 },
          { t: 'Mai', v: 16300 },
          { t: 'Jul', v: 15420 },
          { t: 'Set', v: 14980 },
          { t: 'Nov', v: 17450 },
          { t: 'Dez', v: 18420 },
        ],
      },
    },
  },
};

const COIN_ORDER: CoinKey[] = ['dolar', 'tether', 'bitcoin', 'ethereum'];

/* -------------------------------------------------------------------------- */
/*                                 FORMATAÇÃO                                 */
/* -------------------------------------------------------------------------- */

function groupThousands(value: string) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function formatBRL(value: number) {
  const safe = Number.isFinite(value) ? value : 0;
  const [integer, decimals] = Math.abs(safe).toFixed(2).split('.');
  return `${safe < 0 ? '-' : ''}R$ ${groupThousands(integer)},${decimals}`;
}

function formatPercent(value: number) {
  return `${value >= 0 ? '+' : ''}${value.toFixed(2).replace('.', ',')}%`;
}

function formatAmount(value: number, maxDecimals = 6, minDecimals = 2) {
  const safe = Number.isFinite(value) ? value : 0;
  let fixed = Math.abs(safe).toFixed(maxDecimals);

  if (maxDecimals > minDecimals) {
    fixed = fixed.replace(/0+$/, '').replace(/\.$/, '');
  }

  const [integer, rawDecimals = ''] = fixed.split('.');
  const decimals = rawDecimals.padEnd(minDecimals, '0');
  return `${safe < 0 ? '-' : ''}${groupThousands(integer)}${decimals ? `,${decimals}` : ''}`;
}

function parseAmount(value: string) {
  const clean = value.trim();
  if (!clean) {
    return 0;
  }

  const normalized = clean.includes(',')
    ? clean.replace(/\./g, '').replace(',', '.')
    : clean;
  const parsed = Number.parseFloat(normalized);

  return Number.isFinite(parsed) ? parsed : 0;
}

/* -------------------------------------------------------------------------- */
/*                                   ÍCONES                                   */
/* -------------------------------------------------------------------------- */

function AppIcon({
  name,
  size = 18,
  color,
  strokeWidth = 2,
}: {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
}) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  if (name === 'sun') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Circle cx="12" cy="12" r="4.5" {...common} />
        <Line x1="12" y1="1.5" x2="12" y2="3.5" {...common} />
        <Line x1="12" y1="20.5" x2="12" y2="22.5" {...common} />
        <Line x1="4.22" y1="4.22" x2="5.64" y2="5.64" {...common} />
        <Line x1="18.36" y1="18.36" x2="19.78" y2="19.78" {...common} />
        <Line x1="1.5" y1="12" x2="3.5" y2="12" {...common} />
        <Line x1="20.5" y1="12" x2="22.5" y2="12" {...common} />
        <Line x1="4.22" y1="19.78" x2="5.64" y2="18.36" {...common} />
        <Line x1="18.36" y1="5.64" x2="19.78" y2="4.22" {...common} />
      </Svg>
    );
  }

  if (name === 'moon') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" {...common} />
      </Svg>
    );
  }

  if (name === 'pin') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"
          {...common}
          fill={color}
          strokeWidth={0.5}
        />
        <Circle cx="12" cy="9" r="2.6" fill="#FFFFFF" />
      </Svg>
    );
  }

  if (name === 'mail') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Rect x="3.5" y="5.5" width="17" height="13" rx="2" {...common} />
        <Path d="m4.5 7 7.5 5.5L19.5 7" {...common} />
      </Svg>
    );
  }

  if (name === 'phone') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Rect x="7" y="2.5" width="10" height="19" rx="2.2" {...common} />
        <Line x1="10.7" y1="18.3" x2="13.3" y2="18.3" {...common} />
      </Svg>
    );
  }

  if (name === 'chevron') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="m9 18 6-6-6-6" {...common} strokeWidth={2.3} />
      </Svg>
    );
  }

  if (name === 'arrow-left') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path d="M19 12H5M12 19l-7-7 7-7" {...common} strokeWidth={2.3} />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 8h13l-3-3M20 16H7l3 3" {...common} strokeWidth={2.1} />
    </Svg>
  );
}

const BITCOIN_PATH =
  'M16.62 11.44c.58-.48.94-1.2.84-2.16-.15-1.45-1.37-2.17-3.15-2.34V5h-1.38v1.89c-.36 0-.73.01-1.1.02V5h-1.38v1.94H7.68v1.47s1.02-.02 1.01 0c.56 0 .74.32.79.6v6.01c-.04.24-.18.54-.65.54.02.02-1.01 0-1.01 0L7.5 17.2h2.93v1.95h1.38v-1.92c.38.01.75.01 1.1.01v1.91h1.38v-1.95c2.32-.14 3.94-.72 4.15-2.9.17-1.76-.66-2.55-1.82-2.86zm-4.8-3.11c.78 0 3.23-.25 3.23 1.4 0 1.58-2.45 1.4-3.23 1.4v-2.8zm0 7.45v-3.09c.94 0 3.81-.27 3.81 1.55 0 1.75-2.87 1.54-3.81 1.54z';

function CoinIcon({ coin, size = 44 }: { coin: CoinKey; size?: number }) {
  const border = 'rgba(255,255,255,0.26)';

  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {coin === 'dolar' && (
        <>
          <Circle cx="24" cy="24" r="23" fill="#22C55E" stroke={border} strokeWidth="1" />
          <G transform="translate(6.6 8) scale(1.45)">
            <Line
              x1="12"
              y1="2"
              x2="12"
              y2="22"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <Path
              d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </G>
        </>
      )}

      {coin === 'tether' && (
        <>
          <Circle cx="24" cy="24" r="23" fill="#26A17B" stroke={border} strokeWidth="1" />
          <Path
            d="M13.5 13.8h21v5.4H27v15.4h-6V19.2H13.5z"
            fill="#FFFFFF"
          />
          <Ellipse
            cx="24"
            cy="23.2"
            rx="12.4"
            ry="4.3"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />
        </>
      )}

      {coin === 'bitcoin' && (
        <>
          <Circle cx="24" cy="24" r="23" fill="#F7931A" stroke={border} strokeWidth="1" />
          <G transform="translate(1.6 2.8) scale(1.7)">
            <Path d={BITCOIN_PATH} fill="#FFFFFF" />
          </G>
        </>
      )}

      {coin === 'ethereum' && (
        <>
          <Circle cx="24" cy="24" r="23" fill="#627EEA" stroke={border} strokeWidth="1" />
          <Path d="M24 8 14.4 23.8 24 29.5Z" fill="#FFFFFF" fillOpacity="0.76" />
          <Path d="M24 8 33.6 23.8 24 29.5Z" fill="#FFFFFF" />
          <Path d="M24 32 14.4 25.4 24 41Z" fill="#FFFFFF" fillOpacity="0.76" />
          <Path d="M24 32 33.6 25.4 24 41Z" fill="#FFFFFF" fillOpacity="0.92" />
        </>
      )}
    </Svg>
  );
}

function DashedLegend({ color }: { color: string }) {
  return (
    <Svg width={19} height={4} viewBox="0 0 19 4">
      <Line
        x1="0"
        y1="2"
        x2="19"
        y2="2"
        stroke={color}
        strokeWidth="2"
        strokeDasharray="4,3"
      />
    </Svg>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   GRÁFICO                                  */
/* -------------------------------------------------------------------------- */

function InteractiveChart({
  points,
  average,
  color,
  theme,
  gradientId,
}: {
  points: DataPoint[];
  average: number;
  color: string;
  theme: Palette;
  gradientId: string;
}) {
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const chartHeight = 192;

  const geometry = useMemo(() => {
    if (width < 40 || points.length === 0) {
      return null;
    }

    const left = 12;
    const right = 12;
    const top = 28;
    const bottom = 30;
    const plotW = Math.max(1, width - left - right);
    const plotH = chartHeight - top - bottom;
    const values = points.map((point) => point.v);
    const rawMin = Math.min(...values, average);
    const rawMax = Math.max(...values, average);
    const range = rawMax - rawMin || Math.max(rawMax * 0.01, 1);
    const minBound = rawMin - range * 0.14;
    const maxBound = rawMax + range * 0.14;

    const xFor = (index: number) =>
      left + (index / Math.max(points.length - 1, 1)) * plotW;
    const yFor = (value: number) =>
      top + plotH - ((value - minBound) / (maxBound - minBound)) * plotH;

    const coords = points.map((point, index) => ({
      x: xFor(index),
      y: yFor(point.v),
      t: point.t,
      v: point.v,
    }));

    const linePath = coords
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
      .join(' ');
    const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(2)} ${(
      top + plotH
    ).toFixed(2)} L ${coords[0].x.toFixed(2)} ${(top + plotH).toFixed(2)} Z`;

    return {
      left,
      right,
      top,
      bottom,
      plotW,
      plotH,
      coords,
      linePath,
      areaPath,
      averageY: yFor(average),
    };
  }, [average, chartHeight, points, width]);

  const handleTouch = (event: GestureResponderEvent) => {
    if (!geometry) {
      return;
    }

    const x = Math.max(
      geometry.left,
      Math.min(geometry.left + geometry.plotW, event.nativeEvent.locationX),
    );
    const index = Math.round(
      ((x - geometry.left) / geometry.plotW) * Math.max(points.length - 1, 1),
    );

    setSelected(Math.max(0, Math.min(points.length - 1, index)));
  };

  const selectedPoint =
    selected !== null && selected >= 0 && selected < points.length
      ? points[selected]
      : null;

  return (
    <View>
      <View style={styles.chartReadout}>
        <View style={styles.chartReadoutLeft}>
          <View style={[styles.chartReadoutDot, { backgroundColor: color }]} />
          <Text style={[styles.chartReadoutLabel, { color: theme.secondary }]}>
            {selectedPoint ? selectedPoint.t : 'Toque no gráfico'}
          </Text>
        </View>
        <Text
          style={[
            styles.chartReadoutValue,
            { color: selectedPoint ? theme.text : theme.muted },
          ]}
        >
          {selectedPoint ? formatBRL(selectedPoint.v) : 'Arraste para explorar'}
        </Text>
      </View>

      <View
        style={[styles.chartCanvas, { height: chartHeight }]}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onTouchStart={handleTouch}
        onTouchMove={handleTouch}
      >
        {geometry && (
          <Svg width={width} height={chartHeight}>
            <Defs>
              <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <Stop offset="100%" stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>

            <Line
              x1={geometry.left}
              y1={geometry.top}
              x2={geometry.left + geometry.plotW}
              y2={geometry.top}
              stroke={theme.chartGrid}
              strokeWidth="1"
            />
            <Line
              x1={geometry.left}
              y1={geometry.top + geometry.plotH / 2}
              x2={geometry.left + geometry.plotW}
              y2={geometry.top + geometry.plotH / 2}
              stroke={theme.chartGrid}
              strokeWidth="1"
            />
            <Line
              x1={geometry.left}
              y1={geometry.top + geometry.plotH}
              x2={geometry.left + geometry.plotW}
              y2={geometry.top + geometry.plotH}
              stroke={theme.chartGrid}
              strokeWidth="1.2"
            />

            <Path d={geometry.areaPath} fill={`url(#${gradientId})`} />
            <Path
              d={geometry.linePath}
              fill="none"
              stroke={color}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <Line
              x1={geometry.left}
              y1={geometry.averageY}
              x2={geometry.left + geometry.plotW}
              y2={geometry.averageY}
              stroke={theme.chartAvg}
              strokeWidth="1.5"
              strokeDasharray="5,4"
              opacity={0.95}
            />

            <Rect
              x={geometry.left + 3}
              y={Math.max(4, Math.min(chartHeight - 28, geometry.averageY - 17))}
              width="58"
              height="15"
              rx="4"
              fill={theme.chartAvgPillBg}
            />
            <SvgText
              x={geometry.left + 32}
              y={Math.max(14, Math.min(chartHeight - 18, geometry.averageY - 7))}
              fill={theme.chartAvgPillText}
              fontSize="8.5"
              fontWeight="700"
              textAnchor="middle"
            >
              MÉDIA
            </SvgText>

            {selectedPoint && selected !== null && geometry.coords[selected] && (
              <>
                <Line
                  x1={geometry.coords[selected].x}
                  y1={geometry.top}
                  x2={geometry.coords[selected].x}
                  y2={geometry.top + geometry.plotH}
                  stroke={theme.chartGuide}
                  strokeWidth="1"
                  strokeDasharray="3,3"
                />
                <Circle
                  cx={geometry.coords[selected].x}
                  cy={geometry.coords[selected].y}
                  r="6.5"
                  fill={color}
                  fillOpacity="0.22"
                />
              </>
            )}

            {geometry.coords.map((point, index) => (
              <Circle
                key={`${point.t}-${index}`}
                cx={point.x}
                cy={point.y}
                r={selected === index ? 4.8 : 3.4}
                fill={selected === index ? color : theme.chartDotFill}
                stroke={color}
                strokeWidth={selected === index ? 2.5 : 2}
              />
            ))}

            {[0, Math.floor((points.length - 1) / 2), points.length - 1]
              .filter((value, index, array) => array.indexOf(value) === index)
              .map((index) => {
                const point = geometry.coords[index];
                const anchor =
                  index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle';

                return (
                  <SvgText
                    key={`axis-${point.t}-${index}`}
                    x={point.x}
                    y={chartHeight - 6}
                    fill={theme.chartAxis}
                    fontSize="10"
                    textAnchor={anchor}
                  >
                    {point.t}
                  </SvgText>
                );
              })}
          </Svg>
        )}
      </View>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                              COMPONENTES BASE                              */
/* -------------------------------------------------------------------------- */

function ThemeToggle({
  mode,
  onToggle,
  theme,
}: {
  mode: ThemeMode;
  onToggle: () => void;
  theme: Palette;
}) {
  const nextMode = mode === 'dark' ? 'Claro' : 'Escuro';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ativar modo ${nextMode.toLowerCase()}`}
      onPress={onToggle}
      style={({ pressed }) => [
        styles.themeToggle,
        {
          backgroundColor: theme.card,
          borderColor: pressed ? theme.borderStrong : theme.border,
        },
        pressed && styles.pressed,
      ]}
    >
      <AppIcon
        name={mode === 'dark' ? 'sun' : 'moon'}
        size={15}
        color={theme.purple}
        strokeWidth={2.2}
      />
      <Text style={[styles.themeToggleText, { color: theme.text }]}>{nextMode}</Text>
    </Pressable>
  );
}

function ChangeBadge({
  value,
  theme,
  suffix = '',
}: {
  value: number;
  theme: Palette;
  suffix?: string;
}) {
  const positive = value >= 0;

  return (
    <View
      style={[
        styles.changeBadge,
        {
          backgroundColor: positive
            ? 'rgba(34,197,94,0.14)'
            : 'rgba(239,68,68,0.14)',
        },
      ]}
    >
      <Text style={[styles.changeBadgeText, { color: positive ? theme.green : theme.red }]}>
        {formatPercent(value)}
        {suffix}
      </Text>
    </View>
  );
}

function ContactRow({
  icon,
  text,
  color,
  theme,
  onPress,
}: {
  icon: IconName;
  text: string;
  color: string;
  theme: Palette;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'link' : undefined}
      accessibilityLabel={text}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.contactRow, pressed && onPress && styles.pressed]}
    >
      <AppIcon name={icon} size={15} color={color} strokeWidth={1.9} />
      <Text style={[styles.contactText, { color: theme.secondary }]}>{text}</Text>
    </Pressable>
  );
}

function NavCard({
  coin,
  theme,
  onPress,
}: {
  coin: CoinConfig;
  theme: Palette;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir ${coin.navTitle}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.navCard,
        {
          backgroundColor: pressed ? theme.cardPressed : theme.card,
          borderColor: pressed ? theme.borderStrong : theme.border,
        },
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.navCardLeft}>
        <View style={[styles.navIconBox, { backgroundColor: coin.tint }]}>
          <CoinIcon coin={coin.key} size={29} />
        </View>
        <View style={styles.navInfo}>
          <Text numberOfLines={1} style={[styles.navTitle, { color: theme.text }]}>
            {coin.navTitle}
          </Text>
          <Text numberOfLines={1} style={[styles.navSubtitle, { color: theme.secondary }]}>
            {coin.navSubtitle}
          </Text>
        </View>
      </View>
      <AppIcon name="chevron" size={19} color={theme.purple} strokeWidth={2.2} />
    </Pressable>
  );
}

function SectionLabel({ text, theme }: { text: string; theme: Palette }) {
  return (
    <View style={styles.sectionLabelRow}>
      <Text style={[styles.sectionLabel, { color: theme.purple }]}>{text}</Text>
      <View style={[styles.sectionLabelRule, { backgroundColor: theme.border }]} />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                               TELA INICIAL                                 */
/* -------------------------------------------------------------------------- */

function HomeScreen({
  theme,
  mode,
  onToggleTheme,
  onOpenCoin,
}: {
  theme: Palette;
  mode: ThemeMode;
  onToggleTheme: () => void;
  onOpenCoin: (coin: CoinKey) => void;
}) {
  const shadowOpacity = mode === 'dark' ? 0.42 : 0.22;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.homeTopBar}>
        <ThemeToggle mode={mode} onToggle={onToggleTheme} theme={theme} />
      </View>

      <View style={styles.profile}>
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: theme.purpleStrong,
              shadowColor: theme.purple,
              shadowOpacity,
            },
          ]}
        >
          <Text style={styles.avatarLetter}>N</Text>
        </View>

        <Text style={[styles.profileName, { color: theme.text }]}>NT Oliveira</Text>
        <Text style={[styles.profileRole, { color: theme.purple }]}>
          Desenvolvedor Mobile
        </Text>

        <View style={styles.contactList}>
          <ContactRow icon="pin" text="PVH" color="#EF4444" theme={theme} />
          <ContactRow
            icon="mail"
            text="ntoliveira@gmail.com"
            color={theme.secondary}
            theme={theme}
            onPress={() => {
              void Linking.openURL('mailto:ntoliveira@gmail.com').catch(() => undefined);
            }}
          />
          <ContactRow
            icon="phone"
            text="069 00000000"
            color={theme.secondary}
            theme={theme}
            onPress={() => {
              void Linking.openURL('tel:06900000000').catch(() => undefined);
            }}
          />
        </View>
      </View>

      <SectionLabel text="NAVEGAÇÃO" theme={theme} />

      <View style={styles.navList}>
        {COIN_ORDER.map((coinKey) => (
          <NavCard
            key={coinKey}
            coin={COINS[coinKey]}
            theme={theme}
            onPress={() => onOpenCoin(coinKey)}
          />
        ))}
      </View>

      <Text style={[styles.footerHint, { color: theme.muted }]}>
        Toque em qualquer moeda para ver gráficos e cotações
      </Text>
    </ScrollView>
  );
}

function cardSurface(theme: Palette, mode: ThemeMode): ViewStyle {
  return {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderWidth: 1,
    borderRadius: 18,
    shadowColor: theme.shadow,
    shadowOpacity: mode === 'dark' ? 0.2 : 0.06,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: mode === 'dark' ? 3 : 1,
  };
}

/* -------------------------------------------------------------------------- */
/*                             TELA DA COTAÇÃO                                */
/* -------------------------------------------------------------------------- */

function CoinScreen({
  coin,
  theme,
  mode,
  onToggleTheme,
  onBack,
}: {
  coin: CoinConfig;
  theme: Palette;
  mode: ThemeMode;
  onToggleTheme: () => void;
  onBack: () => void;
}) {
  const [period, setPeriod] = useState<PeriodKey>('hoje');
  const [direction, setDirection] = useState<ConversionDirection>('TO_BRL');
  const [amount, setAmount] = useState(() =>
    String(coin.defaultAmount).replace('.', ','),
  );

  const periodData = coin.periods[period];
  const values = periodData.points.map((point) => point.v);
  const average = values.reduce((total, value) => total + value, 0) / values.length;
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const parsedAmount = parseAmount(amount);
  const converted =
    direction === 'TO_BRL'
      ? parsedAmount * coin.currentPrice
      : coin.currentPrice > 0
        ? parsedAmount / coin.currentPrice
        : 0;

  const resultText =
    direction === 'TO_BRL'
      ? formatBRL(converted)
      : `${formatAmount(converted, 6)} ${coin.code}`;

  const stats = [
    {
      label: `Média · ${periodData.label}`,
      value: formatBRL(average),
      color: theme.chartAvg,
    },
    {
      label: `Variação · ${periodData.label}`,
      value: formatPercent(periodData.change),
      color: periodData.change >= 0 ? theme.green : theme.red,
    },
    {
      label: `Mínima · ${periodData.label}`,
      value: formatBRL(minValue),
      color: theme.text,
    },
    {
      label: `Máxima · ${periodData.label}`,
      value: formatBRL(maxValue),
      color: theme.text,
    },
  ];

  const toggleDirection = () => {
    const nextDirection: ConversionDirection =
      direction === 'TO_BRL' ? 'FROM_BRL' : 'TO_BRL';
    setDirection(nextDirection);
    setAmount(
      String(
        nextDirection === 'TO_BRL' ? coin.defaultAmount : coin.defaultBrl,
      ).replace('.', ','),
    );
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.screenContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <View style={styles.detailTopBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar para a tela inicial"
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButton,
            {
              backgroundColor: theme.card,
              borderColor: pressed ? theme.borderStrong : theme.border,
            },
            pressed && styles.pressed,
          ]}
        >
          <AppIcon name="arrow-left" size={16} color={theme.text} strokeWidth={2.2} />
          <Text style={[styles.backButtonText, { color: theme.text }]}>Voltar</Text>
        </Pressable>

        <ThemeToggle mode={mode} onToggle={onToggleTheme} theme={theme} />
      </View>

      <View style={styles.coinHeading}>
        <CoinIcon coin={coin.key} size={47} />
        <View style={styles.coinHeadingText}>
          <Text style={[styles.coinTag, { color: theme.purple }]}>{coin.tag}</Text>
          <Text style={[styles.coinTitle, { color: theme.text }]}>{coin.title}</Text>
        </View>
      </View>

      <View style={[styles.card, styles.quoteCard, cardSurface(theme, mode)]}>
        <View style={styles.quoteTopRow}>
          <Text style={[styles.quoteLabel, { color: theme.secondary }]}>
            COTAÇÃO HOJE • 1 {coin.code}
          </Text>
          <ChangeBadge value={coin.periods.hoje.change} theme={theme} suffix=" hoje" />
        </View>

        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[styles.quotePrice, { color: coin.color }]}
        >
          {formatBRL(coin.currentPrice)}
        </Text>

        <Text style={[styles.quoteNote, { color: theme.muted }]}>
          Cotação atual em Reais (BRL) • variação diária
        </Text>
      </View>

      <View style={[styles.card, cardSurface(theme, mode)]}>
        <View style={styles.cardTitleRow}>
          <View style={styles.cardTitleBlock}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Desempenho</Text>
            <Text style={[styles.cardSubtitle, { color: theme.muted }]}>
              Média do período em linha tracejada
            </Text>
          </View>
          <View style={[styles.periodBadge, { backgroundColor: theme.purpleSoft }]}>
            <Text style={[styles.periodBadgeText, { color: theme.purple }]}>
              {periodData.label}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.periodTabs,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
        >
          {PERIODS.map((item) => {
            const active = item.key === period;

            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setPeriod(item.key)}
                style={({ pressed }) => [
                  styles.periodTab,
                  active && {
                    backgroundColor: theme.purpleStrong,
                    shadowColor: theme.purpleStrong,
                  },
                  pressed && !active && { backgroundColor: theme.surface },
                ]}
              >
                <Text
                  style={[
                    styles.periodTabText,
                    { color: active ? '#FFFFFF' : theme.secondary },
                    active && styles.periodTabTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.chartLegend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendSolid, { backgroundColor: coin.color }]} />
            <Text style={[styles.legendText, { color: theme.secondary }]}>
              Preço · {periodData.label}
            </Text>
          </View>

          <View style={styles.legendItem}>
            <DashedLegend color={theme.chartAvg} />
            <Text style={[styles.legendText, { color: theme.chartAvg }]}>
              Média {formatBRL(average)}
            </Text>
          </View>
        </View>

        <InteractiveChart
          key={`${coin.key}-${period}`}
          points={periodData.points}
          average={average}
          color={coin.color}
          theme={theme}
          gradientId={`chart-${coin.key}-${period}-${mode}`}
        />
      </View>

      <SectionLabel text="VARIAÇÕES" theme={theme} />

      <View style={styles.variationsRow}>
        {PERIODS.map((item) => {
          const data = coin.periods[item.key];
          const positive = data.change >= 0;
          const active = period === item.key;

          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setPeriod(item.key)}
              style={({ pressed }) => [
                styles.variationCard,
                {
                  backgroundColor: active ? theme.purpleSoft : theme.card,
                  borderColor: active ? theme.purple : theme.border,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.variationLabel, { color: theme.secondary }]}>
                {data.label}
              </Text>
              <Text
                style={[
                  styles.variationValue,
                  { color: positive ? theme.green : theme.red },
                ]}
              >
                {formatPercent(data.change)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SectionLabel text="RESUMO DO PERÍODO" theme={theme} />

      <View style={styles.cardTitleRow}>
        <View style={styles.cardTitleBlock}>
          <Text style={[styles.cardTitle, { color: theme.text }]}>Resumo estatístico</Text>
          <Text style={[styles.cardSubtitle, { color: theme.muted }]}>
            Média, Variação, Mínima e Máxima
          </Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        {stats.map((stat) => (
          <View
            key={stat.label}
            style={[styles.statCard, cardSurface(theme, mode)]}
          >
            <Text numberOfLines={1} style={[styles.statLabel, { color: theme.secondary }]}>
              {stat.label}
            </Text>
            <Text numberOfLines={1} style={[styles.statValue, { color: stat.color }]}>
              {stat.value}
            </Text>
          </View>
        ))}
      </View>

      <SectionLabel text="SIMULADOR DE CONVERSÃO" theme={theme} />

      <View style={[styles.card, cardSurface(theme, mode)]}>
        <View style={styles.converterHeader}>
          <View style={styles.cardTitleBlock}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>Simulador de conversão</Text>
            <Text style={[styles.cardSubtitle, { color: theme.muted }]}>
              {direction === 'TO_BRL'
                ? `${coin.code} → BRL (moeda ↔ BRL)`
                : `BRL → ${coin.code} (moeda ↔ BRL)`}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Inverter direção da conversão"
            onPress={toggleDirection}
            style={({ pressed }) => [
              styles.swapButton,
              {
                backgroundColor: theme.purpleSoft,
                borderColor: theme.borderStrong,
              },
              pressed && styles.pressed,
            ]}
          >
            <AppIcon name="swap" size={14} color={theme.purple} strokeWidth={2} />
            <Text style={[styles.swapButtonText, { color: theme.purple }]}>
              Inverter
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.converterInputRow,
            { backgroundColor: theme.inputBg, borderColor: theme.borderStrong },
          ]}
        >
          <Text style={[styles.converterPrefix, { color: theme.purple }]}>
            {direction === 'TO_BRL' ? coin.prefix : 'R$'}
          </Text>
          <TextInput
            accessibilityLabel="Valor para conversão"
            keyboardType="decimal-pad"
            keyboardAppearance={mode}
            maxLength={16}
            placeholder="0,00"
            placeholderTextColor={theme.muted}
            selectionColor={theme.purple}
            style={[styles.converterInput, { color: theme.text }]}
            value={amount}
            onChangeText={(text) =>
              setAmount(text.replace(/[^0-9,.]/g, '').slice(0, 16))
            }
          />
        </View>

        <View style={[styles.converterResult, { backgroundColor: theme.resultBg }]}>
          <Text style={[styles.converterResultLabel, { color: theme.secondary }]}>
            {direction === 'TO_BRL' ? 'Total em reais' : `Total em ${coin.code}`}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            style={[styles.converterResultValue, { color: theme.text }]}
          >
            {resultText}
          </Text>
        </View>

        <Text style={[styles.converterHint, { color: theme.muted }]}>
          1 {coin.code} = {formatBRL(coin.currentPrice)}
        </Text>
      </View>

      <Text style={[styles.disclaimer, { color: theme.muted }]}>
        Valores ilustrativos para demonstração. O aplicativo não consulta cotações
        em tempo real.
      </Text>
    </ScrollView>
  );
}

/* -------------------------------------------------------------------------- */
/*                                APP PRINCIPAL                               */
/* -------------------------------------------------------------------------- */

export default function App() {
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [activeCoin, setActiveCoin] = useState<CoinKey | null>(null);
  const theme = PALETTES[mode];
  const topInset =
    Platform.OS === 'android' ? NativeStatusBar.currentHeight ?? 0 : 0;

  useEffect(() => {
    if (!activeCoin) {
      return undefined;
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveCoin(null);
      return true;
    });

    return () => subscription.remove();
  }, [activeCoin]);

  const toggleTheme = () => {
    setMode((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  return (
    <View style={[styles.app, { backgroundColor: theme.bg }]}>
      <StatusBar style={theme.statusBar} />

      <View
        pointerEvents="none"
        style={[styles.ambientGlow, { backgroundColor: theme.purpleSoft }]}
      />

      <View style={{ height: topInset }} />

      <SafeAreaView style={styles.safe}>
        {activeCoin ? (
          <CoinScreen
            key={activeCoin}
            coin={COINS[activeCoin]}
            theme={theme}
            mode={mode}
            onToggleTheme={toggleTheme}
            onBack={() => setActiveCoin(null)}
          />
        ) : (
          <HomeScreen
            theme={theme}
            mode={mode}
            onToggleTheme={toggleTheme}
            onOpenCoin={setActiveCoin}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   ESTILOS                                  */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  app: {
    flex: 1,
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  ambientGlow: {
    position: 'absolute',
    top: -150,
    right: -110,
    width: 310,
    height: 310,
    borderRadius: 155,
  },
  screenContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 34,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
  cardPressed: {
    transform: [{ scale: 0.992 }],
  },

  /* Cabeçalho e tema */
  homeTopBar: {
    width: '100%',
    minHeight: 42,
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: 8,
  },
  themeToggle: {
    minHeight: 35,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  themeToggleText: {
    fontSize: 12,
    fontWeight: '700',
  },

  /* Perfil */
  profile: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 28,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  avatarLetter: {
    color: '#FFFFFF',
    fontSize: 37,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  profileName: {
    marginTop: 17,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.6,
  },
  profileRole: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  contactList: {
    marginTop: 18,
    alignItems: 'center',
    gap: 8,
  },
  contactRow: {
    minHeight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
  },
  contactText: {
    fontSize: 13,
    fontWeight: '500',
  },

  /* Rótulos de seção */
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 11,
    paddingHorizontal: 1,
  },
  sectionLabel: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.25,
  },
  sectionLabelRule: {
    flex: 1,
    height: 1,
  },

  /* Navegação */
  navList: {
    gap: 11,
  },
  navCard: {
    minHeight: 72,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navCardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: 8,
  },
  navIconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navInfo: {
    flex: 1,
  },
  navTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  navSubtitle: {
    marginTop: 3,
    fontSize: 11.5,
    fontWeight: '500',
  },
  footerHint: {
    marginTop: 22,
    textAlign: 'center',
    fontSize: 11.5,
    lineHeight: 17,
  },

  /* Detalhe da moeda */
  detailTopBar: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 20,
  },
  backButton: {
    minHeight: 36,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  backButtonText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  coinHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  coinHeadingText: {
    flex: 1,
  },
  coinTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.05,
    marginBottom: 3,
  },
  coinTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.45,
  },

  /* Cards */
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
  },
  quoteCard: {
    paddingTop: 17,
    paddingBottom: 16,
  },
  quoteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quoteLabel: {
    flexShrink: 1,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.55,
  },
  quotePrice: {
    marginTop: 7,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
  },
  quoteNote: {
    marginTop: 3,
    fontSize: 11.5,
    fontWeight: '500',
  },
  changeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  changeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },

  /* Card do gráfico */
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  cardTitleBlock: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  cardSubtitle: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '500',
    lineHeight: 15,
  },
  periodBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  periodBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  periodTabs: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 3,
    marginBottom: 14,
  },
  periodTab: {
    flex: 1,
    minHeight: 33,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    shadowOpacity: 0.32,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  periodTabText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  periodTabTextActive: {
    color: '#FFFFFF',
  },
  chartLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendSolid: {
    width: 17,
    height: 3,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  chartReadout: {
    minHeight: 30,
    marginTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  chartReadoutLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  chartReadoutDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  chartReadoutLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  chartReadoutValue: {
    fontSize: 12,
    fontWeight: '800',
  },
  chartCanvas: {
    width: '100%',
    marginTop: 1,
  },

  /* Variações */
  variationsRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 18,
  },
  variationCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  variationLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 4,
  },
  variationValue: {
    fontSize: 11.5,
    fontWeight: '800',
  },

  /* Resumo estatístico */
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statCard: {
    width: '48.3%',
    minHeight: 69,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 10,
  },
  statLabel: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.35,
    textTransform: 'uppercase',
  },
  statValue: {
    marginTop: 5,
    fontSize: 14.5,
    fontWeight: '800',
    letterSpacing: -0.2,
  },

  /* Conversor */
  converterHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 13,
  },
  swapButton: {
    minHeight: 32,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  swapButtonText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  converterInputRow: {
    borderWidth: 1,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    minHeight: 54,
  },
  converterPrefix: {
    minWidth: 33,
    marginRight: 8,
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  converterInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 18,
    fontWeight: '700',
  },
  converterResult: {
    marginTop: 11,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  converterResultLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  converterResultValue: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '800',
    textAlign: 'right',
  },
  converterHint: {
    marginTop: 10,
    fontSize: 10.5,
    fontWeight: '500',
  },
  disclaimer: {
    marginTop: 3,
    marginBottom: 10,
    paddingHorizontal: 8,
    textAlign: 'center',
    fontSize: 10.5,
    lineHeight: 16,
  },
});





