export interface ThemeColors {
  bgCanvas: string;
  bgSurface: string;
  bgSubtle: string;
  bgSegment: string;
  bgElevated: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  textOnBrand: string;
  brandPrimary: string;
  brandSoft: string;
  commerceAccent: string;
  commerceSoft: string;
  statusOkFg: string;
  statusOkBg: string;
  statusWarnFg: string;
  statusWarnBg: string;
  statusDangerFg: string;
  statusDangerBg: string;
  borderSubtle: string;
  borderStrong: string;
}

export const lightColors: ThemeColors = {
  bgCanvas: '#F5F2EB',
  bgSurface: '#FFFFFF',
  bgSubtle: '#ECE8DF',
  bgSegment: '#FFFFFF',
  bgElevated: '#FAF8F4',
  textPrimary: '#1C1B19',
  textSecondary: '#66625B',
  textTertiary: '#8E887F',
  textOnBrand: '#FFFFFF',
  brandPrimary: '#274939',
  brandSoft: '#E4EFE9',
  commerceAccent: '#B95A3A',
  commerceSoft: '#F8E6DF',
  statusOkFg: '#275740',
  statusOkBg: '#E4EFE9',
  statusWarnFg: '#9B5B13',
  statusWarnBg: '#F8EAD3',
  statusDangerFg: '#B33A3A',
  statusDangerBg: '#FBEBEB',
  borderSubtle: '#E6E1D7',
  borderStrong: '#D4CEC2',
};

export const darkColors: ThemeColors = {
  bgCanvas: '#111312',
  bgSurface: '#1A1D1B',
  bgSubtle: '#262A27',
  bgSegment: '#333834',
  bgElevated: '#151816',
  textPrimary: '#F3EFE8',
  textSecondary: '#A6A199',
  textTertiary: '#7A756E',
  textOnBrand: '#102018',
  brandPrimary: '#87C2A2',
  brandSoft: '#1D3026',
  commerceAccent: '#E68868',
  commerceSoft: '#38221B',
  statusOkFg: '#87C2A2',
  statusOkBg: '#1D3026',
  statusWarnFg: '#E5A952',
  statusWarnBg: '#362815',
  statusDangerFg: '#E36F6F',
  statusDangerBg: '#2E1919',
  borderSubtle: '#282C29',
  borderStrong: '#3A403C',
};

export const metrics = {
  screenPadding: 18,
  sectionGap: 14,
  cardRadius: 20,
  controlRadius: 14,
  pillRadius: 999,
  controlHeightPrimary: 44,
  controlHeightCompact: 36,
  minTouchTarget: 44,
} as const;

export const hitSlopCompact = {
  top: 12,
  bottom: 12,
  left: 12,
  right: 12,
} as const;
