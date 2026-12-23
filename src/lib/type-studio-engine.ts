export interface TypeStudioScene {
  id: number;
  title: string;
  story: string;
}

export interface TypeStudioSizeOption {
  value: string;
  label: string;
  ratio: string;
}

export const TYPE_STUDIO_SCENES: readonly TypeStudioScene[] = [
  {
    id: 1,
    title: "Bước đầu",
    story: "H dò một bước ngắn. P cúi xuống chờ, D nghiêng sang đón.",
  },
  {
    id: 2,
    title: "Chạy tiếp sức",
    story: "P lấy đà từ chân trụ, H bước nhanh, D lăn theo rồi phanh lại.",
  },
  {
    id: 3,
    title: "Dìu nhau",
    story: "H chao sang trái, tì vào P rồi ngả về cung D.",
  },
  {
    id: 4,
    title: "Vượt qua",
    story: "H khép hai chân, lấy đà nhảy qua P và tiếp đất giữa hai bạn.",
  },
  {
    id: 5,
    title: "Gõ cửa",
    story: "P gõ nhẹ hai lần bằng bầu chữ. H đáp lại rồi truyền nhịp cho D.",
  },
  {
    id: 6,
    title: "Bập bênh",
    story: "P hạ thấp, D nâng lên. Thanh ngang của H uốn theo hai phía.",
  },
  {
    id: 7,
    title: "Trượt băng",
    story: "H sải bước dài, lướt qua tâm và tự lấy lại thăng bằng.",
  },
  {
    id: 8,
    title: "Ôm",
    story: "Hai đầu trên của H mở ra đón P và D rồi ôm vào giữa.",
  },
  {
    id: 9,
    title: "Trễ một nhịp",
    story: "P và H đã sẵn sàng. D lăn vội vào, hai chữ kia nhường chỗ.",
  },
  {
    id: 10,
    title: "Đánh thức",
    story: "D ngủ nghiêng trên lưng cong, P và H gọi D bằng hai nhịp chạm.",
  },
  {
    id: 11,
    title: "Làn sóng",
    story: "Thân P uốn cong, chuyển lực sang H rồi tới D và dội ngược.",
  },
  {
    id: 12,
    title: "Chuyển trọng tâm",
    story: "P đứng trên một chân, H thử đứng trên một nét, D giữ bằng cạnh cong.",
  },
  {
    id: 13,
    title: "Bật nảy",
    story: "H hạ thấp như lò xo. P và D cùng nảy theo nhịp đáp đất.",
  },
  {
    id: 14,
    title: "Kéo gần",
    story: "H vươn hai nét ra xa, kéo P và D sát về tâm.",
  },
  {
    id: 15,
    title: "Đổi chỗ",
    story: "P và D đi ngược chiều, nhường nhau ở hai độ cao. H mở đường ở giữa.",
  },
  {
    id: 16,
    title: "Tò mò",
    story: "Ba chữ lần lượt nghiêng tới gần khung hình, nhìn nhau rồi lùi lại.",
  },
  {
    id: 17,
    title: "Cơn gió",
    story: "Một luồng gió uốn các nét từ trái sang phải. H trụ lại, kéo cả nhóm về.",
  },
  {
    id: 18,
    title: "Tập nhảy",
    story: "H làm mẫu một bước chéo. P và D bắt chước rồi cùng nhảy.",
  },
  {
    id: 19,
    title: "Tựa vai",
    story: "D từ từ lăn về H. Hai nét H đỡ D rồi tựa vào P.",
  },
  {
    id: 20,
    title: "Cúi chào",
    story: "Ba chữ lần lượt nhún mình chào, dừng một nhịp rồi khép thành logo.",
  },
] as const;

export const TYPE_STUDIO_SIZES: readonly TypeStudioSizeOption[] = [
  { value: "1920x1080", label: "1920×1080", ratio: "16:9 · Full HD" },
  { value: "1080x1920", label: "1080×1920", ratio: "9:16 · Reels / Shorts" },
  { value: "1080x1080", label: "1080×1080", ratio: "1:1 · Vuông" },
  { value: "1440x1080", label: "1440×1080", ratio: "4:3 · Ngang" },
  { value: "1080x1440", label: "1080×1440", ratio: "3:4 · Dọc" },
  { value: "1080x1350", label: "1080×1350", ratio: "4:5 · Feed" },
  { value: "3840x2160", label: "3840×2160", ratio: "16:9 · 4K UHD" },
] as const;

const L_PATH =
  "M110 0H290L239.95 182H171.95L197.25 90H153.25L68 400H0Z";
const R_PATH =
  "M112 400L162.05 218H230.05L195.4 344H239.4L330.15 14C387 43 418 117 418 200C418 310 348 400 248 400Z";

interface LetterRig {
  x: number;
  i: number;
  y: number;
  l: number;
  k: number;
  ang: number;
  w: number;
  v: number;
  tip: number;
  c: number;
}

export interface RenderTypeStudioParams {
  sceneId: number;
  progress: number;
  accent?: string;
  ink?: string;
  bg?: string;
  width?: number;
  height?: number;
}

/**
 * Generates an animated SVG frame for PHD Type Studio across all 20 motion presets.
 * Preserves the exact negative-space P-H-D geometric morphing and choreography of V1.
 */
export function renderTypeStudioSvg({
  sceneId: n,
  progress: t,
  accent = "#76c9ff",
  ink = "#000000",
  bg = "#00ff00",
  width: w = 1080,
  height: h = 1080,
}: RenderTypeStudioParams): string {
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const smooth = (x: number) => {
    const c = clamp(x);
    return c * c * c * (10 + c * (-15 + 6 * c));
  };
  const e = (a: number, b: number) => smooth((t - a) / (b - a));
  const mix = (a: number, b: number, q: number) => a + (b - a) * q;
  const pi = Math.PI;

  const g = (s: string, transform: string, alpha = 1) =>
    alpha <= 0
      ? ""
      : `<g transform="${transform}" opacity="${clamp(alpha)}">${s}</g>`;
  const tr = (x: number, y = 0) => `translate(${x} ${y}) `;
  const rot = (ang: number, x = 0, y = 0) => `rotate(${ang} ${x} ${y}) `;
  const scale = (x: number, y = x) => `scale(${x} ${y}) `;
  const path = (d: string, color = ink, other = "") =>
    `<path d="${d}" fill="${color}" fill-rule="evenodd" ${other}/>`;
  const box = (x: number, y: number, bw: number, bh: number, color = accent) =>
    bw <= 0 || bh <= 0
      ? ""
      : path(`M${x} ${y}h${bw}v${bh}h${-bw}Z`, color);

  const logo = path(`${L_PATH} ${R_PATH}`);
  const makeH = (
    a: number,
    b: number,
    u: number,
    v: number,
    z: number,
    c = accent,
  ) =>
    box(a, u, z, 400 - u, c) +
    box(b, 0, z, v, c) +
    box(a + z * 0.5, 200 - (z * 9) / 22, b - a, (z * 9) / 11, c);

  const finalH = makeH(68, 180, 90, 344, 44);
  const shear = "matrix(1 0 -0.275 1 110 0) ";

  const glyph = (d: number, q = 0) => {
    const m = (a: number, b: number) => mix(a, b, q);
    const s = (x: number) => m(x, 112);
    if (!d) {
      return (
        `M0 400V0H180C` +
        [m(246, 180), 0, m(300, 180), m(51, 0), m(300, 180), m(118, 100)].join(
          " ",
        ) +
        "C" +
        [m(300, 180), m(185, 180), m(246, 180), m(236, 218), 180, m(236, 218)].join(
          " ",
        ) +
        `H${m(68, 112)}V400Z M68 ${m(68, 90)}H${s(179)}C` +
        [s(208), m(68, 90), s(232), m(89, 110), s(232), 118].join(" ") +
        "C" +
        [s(232), 147, s(208), 168, s(179), 168].join(" ") +
        "H68Z"
      );
    }
    return (
      `M${m(0, 68)} 0L${s(120)} ${m(0, 14)}C` +
      [
        m(232, 186.825),
        m(0, 43),
        m(300, 228.175),
        117,
        m(300, 251),
        200,
      ].join(" ") +
      "C" +
      [m(300, 281.25), 310, m(232, 236), 400, m(120, 136), 400].join(" ") +
      `H0V182H${m(0, 68)}Z M68 68H${s(115)}C` +
      [s(192), 68, s(232), 123, s(232), 200].join(" ") +
      "C" +
      [s(232), 277, s(192), 332, s(115), 332].join(" ") +
      "H68Z"
    );
  };

  const sin = Math.sin;
  const cos = Math.cos;
  const abs = Math.abs;
  const u = t / 0.665;
  const E = (a: number, b: number) => smooth((u - a) / (b - a));
  const P = (a: number, b: number, c: number) => E(a, b) - E(b, c);
  const B = (a: number, b: number) => {
    const x = clamp((u - a) / (b - a));
    return 4 * x * (1 - x);
  };
  const Q = (a: number, w0 = 0.055) => P(a - w0, a, a + w0);

  const Z: LetterRig[] = [-390, 0, 390].map((x, i) => ({
    x,
    i,
    y: 0,
    l: 0,
    k: 0,
    ang: 0,
    w: 1,
    v: 1,
    tip: 0,
    c: 0,
  }));
  const [p, m, d] = Z;

  let a = 0;
  let b = 0;
  let c = 0;
  let j = 0;
  let lift = 0;
  let right = 0;
  let arch = 0;
  let lean = 0;
  let foot = 0;
  let sc = 0.736;
  let cam = 0;
  let stack: LetterRig[] = [p, d, m];

  const hop = (o: LetterRig, a0: number, b0: number, hh: number) => {
    const v = B(a0, b0);
    o.y -= hh * v;
    o.k +=
      (0.11 * Q(a0 - 0.019, 0.056) +
        0.135 * Q(b0 + 0.022, 0.064) -
        0.053 * Q((a0 + b0) / 2, 0.125)) *
      (hh / 195) ** 0.55;
    if (o === p) o.tip += v * 74 * sin(((u - a0) / (b0 - a0)) * pi * 2);
    if (o === m) {
      lift += v * 48;
      right += v * 21;
      foot += v * 45;
    }
  };

  const step = (
    x: number,
    y: number,
    x0: number,
    x1: number,
    count: number,
  ) => {
    if (u < x && x > 0.6) return;
    if (n === 18 && x > 0 && u < x) return;
    const r = clamp((u - x) / (y - x));
    const k0 = r * count;
    const h0 = Math.floor(k0);
    const z = k0 - h0;
    const dir = h0 % 2 === 0 ? 1 : -1;
    const s = (x1 - x0) / count;
    m.x = mix(x0, x1, r);
    const reach = s * (smooth(z) - z);
    const hold = s * Math.min(1, k0, count - k0) * 0.47;
    a += reach + dir * hold * (0.5 - smooth(z)) * 1.8;
    b += reach - dir * hold * (0.5 - smooth(z)) * 1.8;
    const height = sin(pi * z) ** 2;
    if (dir > 0) lift += height * 82;
    else right += height * 82;
    m.k += 0.038 * height;
    arch += height * 19;
    m.l += 26 * Math.sign(s) * sin(pi * r);
    lean += dir * height * 17;
  };

  const roll = (t1: number, t2: number, max: number) => {
    d.ang = max * (1 - E(t1, t2));
  };

  const arrive = (o: LetterRig, t0: number, t1: number) => {
    const v = E(t0, t1);
    o.w = 0.001 + 0.999 * v;
    o.v = 0.001 + 0.999 * v;
    o.k = 0.115 * Q(t1, 0.055);
  };

  const hello = () => {
    Z.forEach((o) => arrive(o, 0.001 + 0.038 * o.i, 0.163 + 0.038 * o.i));
  };

  switch (n) {
    case 1:
      p.l = 71 * P(0.02, 0.222, 0.642);
      p.k = 0.08 * Q(0.253, 0.16);
      p.tip = -42 * Q(0.36, 0.235);
      d.ang = -10 * P(0.415, 0.705, 0.96);
      step(0.075, 0.527, -140, 75, 3);
      step(0.63, 0.91, 75, 0, 2);
      if (u < 0.63 && u > 0.527) m.x = 75;
      c = -48 * Q(0.263, 0.14);
      j = 76 * Q(0.66, 0.183);
      arch = 24 * Q(0.47, 0.12);
      break;
    case 2:
      p.x = -1650 + 1260 * E(-0.142, 0.37);
      hop(p, 0.008, 0.19, 95);
      hop(p, 0.194, 0.375, 67);
      p.l = 62 * P(-0.18, 0.09, 0.394) - 28 * Q(0.399);
      step(-0.047, 0.624, -1560, 0, 9);
      d.x = 1600 - 1250 * E(0.26, 0.816) + 40 * E(0.81, 0.934);
      roll(0.26, 0.824, 286);
      j = 58 * Q(0.834, 0.12);
      p.l = 52 * Q(0.802, 0.12);
      break;
    case 3:
      lean = -70 * P(0.03, 0.295, 0.54) + 75 * P(0.424, 0.689, 0.962);
      m.l = lean * 0.7;
      arch = 39 * sin(4 * pi * u) * sin(pi * clamp(u));
      p.l = -40 * Q(0.36, 0.14);
      p.tip = 37 * Q(0.35, 0.21);
      d.ang = 12 * Q(0.737, 0.155);
      lift = 73 * P(0.43, 0.676, 0.91);
      right = 69 * P(0.05, 0.29, 0.51);
      break;
    case 4:
      m.x = -820 * (1 - E(0.205, 0.744));
      hop(m, 0.208, 0.756, 514);
      m.l = 80 * Q(0.28, 0.153) - 53 * Q(0.725, 0.127);
      a = 76 * Q(0.437, 0.14);
      b = 74 * Q(0.543, 0.17);
      p.k = 0.27 * Q(0.485, 0.181);
      p.l = -47 * Q(0.422, 0.16);
      d.ang = -10 * Q(0.765, 0.179);
      sc = 0.639;
      cam = 126 * P(0.12, 0.436, 0.897);
      break;
    case 5:
      p.l = 92 * (Q(0.165, 0.132) + Q(0.384, 0.133));
      p.tip = -42 * Q(0.29, 0.15);
      m.l = 66 * (Q(0.215, 0.118) + Q(0.447, 0.132));
      arch = -38 * Q(0.51, 0.143);
      j = 60 * Q(0.557, 0.132);
      d.ang = 17 * Q(0.616, 0.154) - 7 * Q(0.812, 0.116);
      d.x += 28 * Q(0.625, 0.14);
      break;
    case 6: {
      const r = sin(4 * pi * u) * sin(pi * clamp(u));
      p.k = 0.2 * r;
      d.v = 1 + 0.18 * r;
      lean = 38 * r;
      arch = 32 * r;
      c = 27 * r;
      j = -29 * r;
      lift = 49 * Math.max(0, r);
      right = 49 * Math.max(0, -r);
      m.l = -34 * r;
      d.ang = -8 * r;
      break;
    }
    case 7:
      step(-0.12, 0.554, -1060, 137, 5);
      if (u > 0.554 && u < 0.647) m.x = 137;
      step(0.647, 0.944, 137, 0, 2);
      foot = 33 * P(0.276, 0.535, 0.831);
      j = 41 * Q(0.56, 0.167);
      d.x += 130 * Q(0.56, 0.266);
      p.x -= 104 * Q(0.433, 0.28);
      p.k = 0.28 * Q(0.215, 0.27);
      d.ang = 13 * Q(0.588, 0.18);
      break;
    case 8: {
      const r = P(0.04, 0.336, 0.624);
      const v = P(0.33, 0.673, 0.988);
      c = -96 * r + 43 * v;
      j = 96 * r - 43 * v;
      arch = -43 * r + 27 * v;
      p.x += 50 * v;
      d.x -= 49 * v;
      p.l = 29 * v;
      d.ang = -4 * v;
      m.k = 0.093 * v;
      foot = 25 * r;
      break;
    }
    case 9:
      d.x = 1670 - 1360 * E(0.205, 0.702) + 80 * E(0.694, 0.936);
      roll(0.2, 0.698, 360);
      p.l = 65 * P(0.003, 0.25, 0.59) - 65 * Q(0.697, 0.17);
      m.l = 60 * P(0.174, 0.35, 0.576) - 83 * Q(0.695, 0.16);
      m.x = -56 * Q(0.682, 0.185);
      p.x -= 40 * Q(0.697, 0.143);
      hop(m, 0.716, 0.883, 64);
      break;
    case 10:
      d.ang = 88 * (1 - E(0.475, 0.774)) - 9 * Q(0.809, 0.102);
      d.x += 55 * (1 - E(0.52, 0.89));
      p.l = 77 * Q(0.211, 0.165);
      c = -59 * Q(0.154, 0.168);
      j = 100 * (Q(0.33, 0.096) + Q(0.486, 0.088));
      m.l = 44 * Q(0.497, 0.135);
      arch = -26 * Q(0.42, 0.14);
      hop(d, 0.548, 0.823, 126);
      break;
    case 11: {
      const wave = (x: number) =>
        48 * (Q(x, 0.13) - Q(x + 0.142, 0.138) + 0.59 * Q(0.985 - x * 0.5, 0.088));
      p.l = wave(0.135);
      p.tip = -wave(0.186);
      c = wave(0.228);
      j = wave(0.322);
      arch = wave(0.279);
      m.l = wave(0.36);
      d.ang = wave(0.45) * 0.29;
      d.w = 1 + (0.06 * wave(0.517)) / 48;
      break;
    }
    case 12:
      p.tip = -78 * P(0.017, 0.214, 0.482);
      p.l = 54 * Q(0.197, 0.209);
      p.v = 1 + 0.09 * Q(0.212, 0.17);
      right = 125 * P(0.21, 0.456, 0.703);
      b = 52 * Q(0.46, 0.18);
      j = 62 * Q(0.492, 0.19);
      m.l = -52 * Q(0.51, 0.23);
      d.ang = 57 * P(0.495, 0.728, 0.976);
      d.x += 63 * Q(0.704, 0.24);
      break;
    case 13:
      hello();
      m.k = 0.25 * Q(0.287, 0.12);
      hop(m, 0.316, 0.715, 333);
      p.l = 52 * Q(0.495, 0.192);
      d.ang = -8 * Q(0.486, 0.157);
      arch = -39 * Q(0.282, 0.145);
      hop(p, 0.726, 0.934, 122);
      hop(d, 0.738, 0.946, 122);
      m.k += 0.17 * Q(0.748, 0.096);
      break;
    case 14: {
      const r = P(0.003, 0.31, 0.86);
      p.x -= 109 * r;
      d.x += 109 * r;
      c = -177 * r;
      j = 177 * r;
      foot = 25 * r;
      arch = -50 * r;
      p.l = 47 * r;
      d.ang = -7 * r;
      const k0 = Q(0.708, 0.15);
      p.x += 52 * k0;
      d.x -= 52 * k0;
      m.k = 0.13 * k0;
      break;
    }
    case 15:
      p.x = 397 - 787 * E(0.065, 0.81);
      d.x = -397 + 787 * E(0.116, 0.89);
      hop(p, 0.063, 0.813, 508);
      p.l = -45 * Q(0.191, 0.158);
      m.k = 0.38 * Q(0.455, 0.254);
      m.w = 1 - 0.32 * Q(0.505, 0.26);
      d.v = 1 - 0.25 * Q(0.511, 0.271);
      d.ang = -21 * Q(0.63, 0.15);
      cam = 130 * P(0.04, 0.424, 0.946);
      sc = 0.605;
      stack = [m, d, p];
      break;
    case 16:
      for (const o of Z) {
        const r = P(0.004 + 0.12 * o.i, 0.304 + 0.12 * o.i, 0.886 + 0.04 * o.i);
        o.v = o.w = 1 + 0.24 * r;
        o.x *= 1 + 0.21 * r;
        o.l = (1 - o.i) * 40 * r;
        o.k = 0.09 * Q(0.35 + 0.121 * o.i, 0.106);
      }
      sc = 0.621;
      arch = 42 * Q(0.489, 0.197);
      break;
    case 17:
      for (const o of Z) {
        const s0 = 0.163 + 0.083 * o.i;
        const r = P(s0 - 0.16, s0, s0 + 0.45) - 0.32 * Q(s0 + 0.524, 0.128);
        o.l = 97 * r;
        o.x += 42 * r;
        o.k = 0.07 * r;
      }
      p.tip = -52 * Q(0.21, 0.158);
      d.ang = 13 * Q(0.396, 0.231);
      c = 51 * Q(0.39, 0.156);
      j = 49 * Q(0.418, 0.156);
      foot = 38 * Q(0.313, 0.168);
      break;
    case 18:
      step(0, 0.224, 0, 47, 2);
      step(0.226, 0.397, 47, 0, 2);
      hop(p, 0.278, 0.512, 120);
      hop(d, 0.408, 0.637, 127);
      for (const o of Z) hop(o, 0.691, 0.931, 161);
      m.l += 35 * Q(0.161, 0.119);
      p.tip += 31 * Q(0.598, 0.098);
      break;
    case 19:
      d.ang = -27 * P(0.06, 0.36, 0.717);
      d.x -= 26 * Q(0.365, 0.214);
      j = 59 * P(0.074, 0.314, 0.698);
      m.l = -69 * P(0.264, 0.516, 0.812);
      c = -49 * Q(0.54, 0.147);
      p.l = -47 * Q(0.598, 0.154);
      m.k = 0.113 * Q(0.536, 0.231);
      arch = 29 * Q(0.503, 0.215);
      break;
    case 20:
      for (const o of Z) {
        const s0 = 0.205 + 0.178 * o.i;
        const r = Q(s0, 0.187);
        o.l = 65 * r;
        o.k = 0.237 * r;
        o.w = 1 - 0.064 * r;
        o.x -= 21 * r;
        o.k += 0.11 * Q(0.84, 0.122);
      }
      arch = 35 * Q(0.398, 0.143);
      p.tip = -42 * Q(0.214, 0.125);
      d.ang = 8 * Q(0.556, 0.15);
      break;
  }

  const J = e(0.646, 0.874);
  const M = e(0.688, 0.874);
  const k = 1 - e(0.621, 0.72);
  const sk = 0.275 * e(0.635, 0.819);
  const s = mix(sc, 1.089, e(0.653, 0.907)) - 0.032 * e(0.9, 0.978);

  const bez = (...nums: number[]) =>
    nums.map((v) => Math.round(v * 1e3) / 1e3).join(" ");

  const stem = (
    x: number,
    delta: number,
    arm: number,
    y: number,
    other: number,
    low: number,
    width: number,
  ) => {
    const z = x + delta;
    const top = x + arm;
    const base = x + other;
    return (
      `M${bez(top, y)}C` +
      bez(top, y + (200 - y) * 0.44, z, 112 + y * 0.33, z, 200) +
      "C" +
      bez(z, 266, base, low - (low - 200) * 0.53, base, low) +
      `h${width}C` +
      bez(
        base + width,
        low - (low - 200) * 0.53,
        z + width,
        266,
        z + width,
        200,
      ) +
      "C" +
      bez(
        z + width,
        112 + y * 0.33,
        top + width,
        y + (200 - y) * 0.44,
        top + width,
        y,
      ) +
      "Z"
    );
  };

  const body = (o: LetterRig) => {
    const i = o.i;
    const X = mix(o.x, [-17, 0, 95][i], J);
    const Y = o.y * k;
    const wd = 1 + (o.w - 1) * k;
    const ht = 1 + (o.v - 1) * k;
    const stretch = ht * (1 - o.k * k);
    const k1 = wd * (1 + 0.38 * o.k * k);
    const ln = o.l * k;
    const ang = o.ang * k;
    let tform =
      tr(X, Y) +
      tr(0, 200) +
      scale(k1, stretch) +
      `matrix(1 0 ${-ln / 400} 1 0 0) ` +
      tr(0, -400);

    if (i === 0) {
      const z = o.tip * k;
      const ank = 68 + 44 * M;
      const face = glyph(0, M)
        .replace(
          "M0 400V0",
          `M${bez(z, 400)}C${bez(z, 310, 0, 309, 0, 236)}V0`,
        )
        .replace(
          `H${ank}V400Z`,
          `H${ank}C${bez(ank, 309, ank + z, 310, ank + z, 400)}Z`,
        );
      return g(path(face), tform + tr(-150));
    }

    if (i === 2) {
      if (abs(ang) > 0.001) {
        const uRad = (ang * pi) / 180;
        const cc = cos(uRad);
        const ss = sin(uRad);
        let bot = -1e5;
        const proj = (px0: number, py0: number) => {
          const py = (py0 - 200) * stretch;
          const px = (px0 - 150) * k1;
          bot = Math.max(bot, ss * px + cc * py);
        };
        proj(0, 0);
        proj(0, 400);
        for (let jj = 0; jj <= 40; jj++) {
          const r = jj / 40;
          const v = 1 - r;
          proj(
            120 * v ** 3 + 696 * v * v * r + 900 * v * r * r + 300 * r ** 3,
            351 * v * r * r + 200 * r ** 3,
          );
          proj(
            300 * v ** 3 + 900 * v * v * r + 696 * v * r * r + 120 * r ** 3,
            200 * v ** 3 + 930 * v * v * r + 1200 * v * r * r + 400 * r ** 3,
          );
        }
        tform =
          tr(X + ln * 0.5, Y + 200 - bot) +
          rot(ang) +
          scale(k1, stretch) +
          `matrix(1 0 ${-ln / 400} 1 0 0) ` +
          tr(0, -200);
      }
      return g(path(glyph(1, M)), tform + tr(-150));
    }

    const x = mix(-150, -99, M);
    const y = mix(82, 13, M);
    const ww = 68 - 24 * M;
    const vv = 68 - 32 * M;
    const left = stem(
      x,
      -lean * 0.18 * k,
      (c + lean * 0.45) * k,
      90 * M,
      (a - foot) * k,
      400 - lift * k,
      ww,
    );
    const rightS = stem(
      y,
      lean * 0.18 * k,
      (j - lean * 0.45) * k,
      0,
      (b + foot) * k,
      400 - 56 * M - right * k,
      ww,
    );
    const X0 = x + ww * 0.53 - lean * 0.18 * k;
    const X1 = y + ww * 0.47 + lean * 0.18 * k;
    const B0 = 200 - vv / 2;
    const bar =
      `M${bez(X0, B0)}Q` +
      bez((X0 + X1) / 2, B0 + arch * 1.68 * k, X1, B0) +
      `v${vv}Q` +
      bez((X0 + X1) / 2, B0 + vv + arch * 1.68 * k, X0, B0 + vv) +
      "Z";
    return g(
      path(left, accent) + path(rightS, accent) + path(bar, accent),
      tform,
    );
  };

  const off = n % 4;
  const swing = sin(pi * J);
  const layers = stack
    .map((o) =>
      g(
        body(o),
        tr(
          0,
          (o.i === 0 ? -1 : o.i === 2 ? 1 : 0) *
            [54, 88, -57, 30][off] *
            swing,
        ),
      ),
    )
    .join("");

  let out = g(layers, `matrix(1 0 ${-sk} 1 0 ${cam * k})`);
  if (t >= 0.874) {
    out =
      g(logo, tr(-222, -200)) +
      g(finalH, tr(-222, -200) + shear, 1 - e(0.874, 0.942));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${
    bg ? box(0, 0, w, h, bg) : ""
  }${g(out, tr(w / 2, h / 2) + scale((s * Math.min(w, h)) / 1080))}</svg>`;
}
