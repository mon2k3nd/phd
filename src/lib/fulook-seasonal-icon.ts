export type SeasonalIconKey =
  | "default"
  | "tet"
  | "mid_autumn"
  | "vietnam"
  | "christmas";

export type SeasonalCalendarType = "solar" | "lunar";
export type SeasonalControlMode = "auto" | "manual";

export interface SeasonalIconRule {
  id: string;
  name: string;
  icon: SeasonalIconKey;
  calendar: SeasonalCalendarType;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  priority: number;
  enabled: boolean;
}

export interface SeasonalIconConfig {
  version: number;
  enabled: boolean;
  mode: SeasonalControlMode;
  forcedIcon: SeasonalIconKey;
  applyInAppLogo: boolean;
  rules: SeasonalIconRule[];
  updatedAt: string;
}

export interface VietnamLunarDate {
  day: number;
  month: number;
  year: number;
  isLeapMonth: boolean;
  label: string;
}

export interface SeasonalIconVariantMeta {
  key: SeasonalIconKey;
  name: string;
  shortNote: string;
  bgHex: string;
  accentHex: string;
  previewUrl: string;
}

export const SEASONAL_ICON_VARIANTS: readonly SeasonalIconVariantMeta[] = [
  {
    key: "default",
    name: "Nguyên bản",
    shortNote: "Logo mặc định các ngày thường",
    bgHex: "#FEFEFE",
    accentHex: "#1A2731",
    previewUrl: "/images/fulook/seasonal/default.png",
  },
  {
    key: "tet",
    name: "Tết · Mai vàng",
    shortNote: "20 tháng Chạp – 10 tháng Giêng (ÂL)",
    bgHex: "#FFF0DB",
    accentHex: "#C72426",
    previewUrl: "/images/fulook/seasonal/tet.png",
  },
  {
    key: "mid_autumn",
    name: "Trung thu",
    shortNote: "1/8 – 16/8 (Âm lịch)",
    bgHex: "#FFF1CD",
    accentHex: "#603672",
    previewUrl: "/images/fulook/seasonal/mid_autumn.png",
  },
  {
    key: "vietnam",
    name: "Việt Nam",
    shortNote: "Quốc Khánh 2/9, 30/4–1/5, Giỗ Tổ 10/3 ÂL",
    bgHex: "#FFF5E8",
    accentHex: "#C9232C",
    previewUrl: "/images/fulook/seasonal/vietnam.png",
  },
  {
    key: "christmas",
    name: "Giáng sinh",
    shortNote: "15/12 – 26/12 (Dương lịch)",
    bgHex: "#EBF7EF",
    accentHex: "#104639",
    previewUrl: "/images/fulook/seasonal/christmas.png",
  },
] as const;

export const DEFAULT_SEASONAL_ICON_CONFIG: SeasonalIconConfig = {
  version: 1,
  enabled: true,
  mode: "auto",
  forcedIcon: "default",
  applyInAppLogo: true,
  updatedAt: "2026-12-24T07:00:00.000Z",
  rules: [
    {
      id: "tet_nguyen_dan",
      name: "Tết Nguyên Đán",
      icon: "tet",
      calendar: "lunar",
      startMonth: 12,
      startDay: 20,
      endMonth: 1,
      endDay: 10,
      priority: 100,
      enabled: true,
    },
    {
      id: "trung_thu",
      name: "Tết Trung Thu",
      icon: "mid_autumn",
      calendar: "lunar",
      startMonth: 8,
      startDay: 1,
      endMonth: 8,
      endDay: 16,
      priority: 90,
      enabled: true,
    },
    {
      id: "quoc_khanh_2_9",
      name: "Quốc Khánh 2/9",
      icon: "vietnam",
      calendar: "solar",
      startMonth: 8,
      startDay: 30,
      endMonth: 9,
      endDay: 3,
      priority: 85,
      enabled: true,
    },
    {
      id: "giang_sinh",
      name: "Giáng Sinh",
      icon: "christmas",
      calendar: "solar",
      startMonth: 12,
      startDay: 15,
      endMonth: 12,
      endDay: 26,
      priority: 80,
      enabled: true,
    },
    {
      id: "thong_nhat_30_4",
      name: "Giải phóng miền Nam 30/4 & 1/5",
      icon: "vietnam",
      calendar: "solar",
      startMonth: 4,
      startDay: 28,
      endMonth: 5,
      endDay: 2,
      priority: 75,
      enabled: true,
    },
    {
      id: "gio_to_hung_vuong",
      name: "Giỗ Tổ Hùng Vương 10/3 ÂL",
      icon: "vietnam",
      calendar: "lunar",
      startMonth: 3,
      startDay: 9,
      endMonth: 3,
      endDay: 11,
      priority: 75,
      enabled: true,
    },
  ],
};

const VALID_ICON_KEYS = new Set<SeasonalIconKey>([
  "default",
  "tet",
  "mid_autumn",
  "vietnam",
  "christmas",
]);

export function normalizeSeasonalIconKey(raw: unknown): SeasonalIconKey {
  if (typeof raw === "string") {
    const k = raw.trim().toLowerCase() as SeasonalIconKey;
    if (VALID_ICON_KEYS.has(k)) return k;
  }
  return "default";
}

// ============================================================================
// Exact Vietnamese Lunar Calendar (Ho Ngoc Duc algorithm, UTC+7, 1900-2100)
// ============================================================================

function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd =
      dd +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      32083;
  }
  return jd;
}

function getNewMoonDay(k: number, timeZone: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = Math.PI / 180;
  let Jd1 =
    2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
  C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
  C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
  C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
  C1 -=
    0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
  C1 +=
    0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
  const deltat =
    T < -11
      ? 0.001 +
        0.000839 * T +
        0.0002261 * T2 -
        0.00000845 * T3 -
        0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  const JdNew = Jd1 + C1 - deltat;
  return Math.floor(JdNew + 0.5 + timeZone / 24);
}

function getSunLongitude(jdn: number, timeZone: number): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const dr = Math.PI / 180;
  const M =
    357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
  DL +=
    (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) +
    0.00029 * Math.sin(dr * 3 * M);
  let L = (L0 + DL) * dr;
  L -= Math.PI * 2 * Math.floor(L / (Math.PI * 2));
  return Math.floor((L / Math.PI) * 6);
}

function getLunarMonth11(yy: number, timeZone: number): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  if (getSunLongitude(nm, timeZone) >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, timeZone: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function solarToLunarVn(
  dd: number,
  mm: number,
  yy: number,
  timeZone = 7,
): VietnamLunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, timeZone);
  }
  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  const finalYear = lunarMonth >= 11 && diff < 4 ? lunarYear - 1 : lunarYear;
  return {
    day: lunarDay,
    month: lunarMonth,
    year: finalYear,
    isLeapMonth: lunarLeap,
    label: `${lunarDay}/${lunarMonth}${lunarLeap ? " nhuận" : ""}/${finalYear} ÂL`,
  };
}

export function getVietnamDateParts(date: Date): {
  year: number;
  month: number;
  day: number;
  isoDate: string;
} {
  const vnMs = date.getTime() + 7 * 60 * 60 * 1000;
  const vn = new Date(vnMs);
  const year = vn.getUTCFullYear();
  const month = vn.getUTCMonth() + 1;
  const day = vn.getUTCDate();
  const isoDate = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return { year, month, day, isoDate };
}

export function ruleMatchesDate(
  rule: SeasonalIconRule,
  solar: { month: number; day: number },
  lunar: VietnamLunarDate,
): boolean {
  if (!rule.enabled) return false;
  let m: number;
  let d: number;
  if (rule.calendar === "lunar") {
    if (lunar.isLeapMonth) return false;
    m = lunar.month;
    d = lunar.day;
  } else {
    m = solar.month;
    d = solar.day;
  }
  const cur = m * 100 + d;
  const start = rule.startMonth * 100 + rule.startDay;
  const end = rule.endMonth * 100 + rule.endDay;
  if (start <= end) {
    return cur >= start && cur <= end;
  }
  return cur >= start || cur <= end;
}

export function resolveSeasonalIconForDate(
  config: SeasonalIconConfig,
  date: Date = new Date(),
): {
  icon: SeasonalIconKey;
  occasionName: string | null;
  matchedRuleId: string | null;
  solarIso: string;
  lunar: VietnamLunarDate;
} {
  const solar = getVietnamDateParts(date);
  const lunar = solarToLunarVn(solar.day, solar.month, solar.year);

  if (!config.enabled) {
    return {
      icon: "default",
      occasionName: null,
      matchedRuleId: null,
      solarIso: solar.isoDate,
      lunar,
    };
  }
  if (config.mode === "manual") {
    const meta = SEASONAL_ICON_VARIANTS.find(
      (v) => v.key === config.forcedIcon,
    );
    return {
      icon: config.forcedIcon,
      occasionName:
        config.forcedIcon === "default"
          ? null
          : `Ép thủ công: ${meta?.name ?? config.forcedIcon}`,
      matchedRuleId: "__manual__",
      solarIso: solar.isoDate,
      lunar,
    };
  }

  let best: SeasonalIconRule | null = null;
  for (const rule of config.rules) {
    if (!ruleMatchesDate(rule, solar, lunar)) continue;
    if (!best || rule.priority > best.priority) {
      best = rule;
    }
  }

  return {
    icon: best ? best.icon : "default",
    occasionName: best ? best.name : null,
    matchedRuleId: best ? best.id : null,
    solarIso: solar.isoDate,
    lunar,
  };
}

export function sanitizeSeasonalIconConfig(
  raw: unknown,
): SeasonalIconConfig {
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_SEASONAL_ICON_CONFIG,
      updatedAt: new Date().toISOString(),
    };
  }
  const obj = raw as Record<string, unknown>;
  const rawRules = Array.isArray(obj.rules) ? obj.rules : [];
  const rules: SeasonalIconRule[] = [];
  for (const item of rawRules) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const id = typeof r.id === "string" ? r.id.trim().slice(0, 64) : "";
    const name = typeof r.name === "string" ? r.name.trim().slice(0, 80) : "";
    const sm = Math.max(1, Math.min(12, Math.floor(Number(r.startMonth) || 1)));
    const sd = Math.max(1, Math.min(31, Math.floor(Number(r.startDay) || 1)));
    const em = Math.max(1, Math.min(12, Math.floor(Number(r.endMonth) || 1)));
    const ed = Math.max(1, Math.min(31, Math.floor(Number(r.endDay) || 1)));
    const priority = Math.max(
      1,
      Math.min(999, Math.floor(Number(r.priority) || 50)),
    );
    if (!id) continue;
    rules.push({
      id,
      name: name || id,
      icon: normalizeSeasonalIconKey(r.icon),
      calendar: r.calendar === "lunar" ? "lunar" : "solar",
      startMonth: sm,
      startDay: sd,
      endMonth: em,
      endDay: ed,
      priority,
      enabled: typeof r.enabled === "boolean" ? r.enabled : true,
    });
  }

  return {
    version: 1,
    enabled: typeof obj.enabled === "boolean" ? obj.enabled : true,
    mode: obj.mode === "manual" ? "manual" : "auto",
    forcedIcon: normalizeSeasonalIconKey(obj.forcedIcon),
    applyInAppLogo:
      typeof obj.applyInAppLogo === "boolean" ? obj.applyInAppLogo : true,
    rules: rules.length > 0 ? rules : DEFAULT_SEASONAL_ICON_CONFIG.rules,
    updatedAt:
      typeof obj.updatedAt === "string" && obj.updatedAt.trim()
        ? obj.updatedAt
        : new Date().toISOString(),
  };
}
