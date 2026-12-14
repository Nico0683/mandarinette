// Illustrations originales des leçons de culture (SVG, libres de droits, CC0).
// Usage : node scripts/make-culture-art.mjs  →  public/culture/<nom>.svg
import { mkdirSync, writeFileSync } from 'node:fs'

const C = { red: '#c8372d', red2: '#e2553f', or: '#f2b84b', mand: '#f28b24', jade: '#2f8f6f', jade2: '#7cc4a4', ink: '#2b2118', cream: '#fff4de', sky: '#ffe3b3', white: '#ffffff', brown: '#9a5b2c', grey: '#c9bba6', blue: '#5b8fc7', night: '#2c3557' }

const bg = (color, extra = '') => `<rect width="320" height="200" fill="${color}"/>${extra}`
const dots = (color) => Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 53) % 320}" cy="${(i * 37) % 200}" r="${2 + (i % 3)}" fill="${color}" opacity=".35"/>`).join('')

const ART = {
  lanterne: bg(C.red, dots(C.or)) + [110, 210].map((x, k) => `
    <line x1="${x}" y1="0" x2="${x}" y2="${40 + k * 14}" stroke="${C.ink}" stroke-width="3"/>
    <rect x="${x - 18}" y="${36 + k * 14}" width="36" height="10" rx="3" fill="${C.or}"/>
    <ellipse cx="${x}" cy="${88 + k * 14}" rx="46" ry="44" fill="${C.mand}"/>
    <ellipse cx="${x}" cy="${88 + k * 14}" rx="28" ry="44" fill="none" stroke="${C.red}" stroke-width="3"/>
    <ellipse cx="${x}" cy="${88 + k * 14}" rx="10" ry="44" fill="none" stroke="${C.red}" stroke-width="3"/>
    <text x="${x}" y="${100 + k * 14}" font-size="34" text-anchor="middle" fill="${C.red}" font-family="serif" font-weight="bold">${k ? '春' : '福'}</text>
    <rect x="${x - 18}" y="${128 + k * 14}" width="36" height="10" rx="3" fill="${C.or}"/>
    <path d="M${x - 10} ${138 + k * 14} v28 M${x} ${138 + k * 14} v34 M${x + 10} ${138 + k * 14} v28" stroke="${C.or}" stroke-width="4" stroke-linecap="round"/>`).join(''),

  tangyuan: bg(C.night, dots(C.or)) + `
    <circle cx="250" cy="48" r="26" fill="${C.sky}"/>
    <ellipse cx="160" cy="150" rx="110" ry="26" fill="${C.jade}"/>
    <path d="M50 130 q110 90 220 0 z" fill="${C.white}"/>
    <ellipse cx="160" cy="130" rx="110" ry="18" fill="#f6e7cf"/>
    ${[[120, 126], [160, 122], [200, 127], [140, 134], [182, 136]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="15" fill="${C.white}" stroke="${C.grey}" stroke-width="2"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#fff" opacity=".9"/>`).join('')}
    <path d="M230 110 l40 -50" stroke="${C.mand}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="226" cy="116" rx="16" ry="8" fill="${C.mand}"/>`,

  cerfvolant: bg('#cfe8f5', `<circle cx="270" cy="40" r="22" fill="${C.or}"/>`) + `
    <path d="M0 200 q80 -60 160 -20 t160 -10 v30 z" fill="${C.jade2}"/>
    <path d="M0 200 q100 -30 200 0 t120 -10 v10 z" fill="${C.jade}"/>
    <path d="M150 30 l45 40 l-45 50 l-45 -50 z" fill="${C.red}"/>
    <path d="M150 30 v90 M105 70 h90" stroke="${C.or}" stroke-width="3"/>
    <path d="M150 120 q-10 20 5 35 q15 15 0 30" stroke="${C.ink}" stroke-width="2" fill="none"/>
    ${[0, 1, 2].map((i) => `<path d="M${148 + (i % 2) * 6} ${140 + i * 16} l-8 -6 l8 -4 z" fill="${C.mand}"/>`).join('')}
    <path d="M150 120 q60 40 100 80" stroke="${C.ink}" stroke-width="1.5" fill="none" opacity=".6"/>`,

  bateaudragon: bg('#bfe3e8') + `
    <path d="M0 140 q40 -10 80 0 t80 0 t80 0 t80 0 v60 h-320 z" fill="${C.blue}"/>
    <path d="M30 120 h240 q20 0 26 -14 l-6 30 q-10 14 -40 14 h-210 q-20 0 -20 -16 z" fill="${C.red}"/>
    <path d="M266 106 q14 -30 34 -26 q8 2 4 12 q-6 -2 -10 4 q8 6 0 14 q-10 -4 -14 2 z" fill="${C.or}"/>
    <circle cx="292" cy="88" r="3" fill="${C.ink}"/>
    <path d="M30 120 q-18 -4 -22 -24 q14 8 26 8" fill="${C.or}"/>
    ${[70, 110, 150, 190, 230].map((x) => `<circle cx="${x}" cy="102" r="9" fill="${C.ink}"/><path d="M${x - 6} 112 h12 v10 h-12 z" fill="${C.mand}"/><path d="M${x} 116 l-18 34" stroke="${C.brown}" stroke-width="4" stroke-linecap="round"/>`).join('')}
    <rect x="44" y="96" width="14" height="18" rx="7" fill="${C.or}"/>
    <path d="M0 170 q40 -10 80 0 t80 0 t80 0 t80 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>`,

  gateaulune: bg(C.night, dots('#fff')) + `
    <circle cx="80" cy="60" r="34" fill="${C.sky}"/>
    <circle cx="70" cy="52" r="6" fill="#f3cf8c"/><circle cx="92" cy="70" r="4" fill="#f3cf8c"/>
    <ellipse cx="190" cy="160" rx="100" ry="20" fill="#3b4570"/>
    <circle cx="190" cy="120" r="56" fill="${C.mand}"/>
    <circle cx="190" cy="120" r="46" fill="#f5a54a"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<circle cx="${190 + Math.cos(a) * 51}" cy="${120 + Math.sin(a) * 51}" r="7" fill="${C.mand}"/>` }).join('')}
    <text x="190" y="134" font-size="40" text-anchor="middle" fill="${C.brown}" font-family="serif" font-weight="bold">月</text>`,

  piment: bg(C.cream, dots(C.red)) + `
    ${[[90, 0], [150, 18], [210, -10]].map(([x, r]) => `<g transform="rotate(${r} ${x} 100)"><path d="M${x} 50 q30 10 22 70 q-6 40 -26 56 q-4 -40 -18 -70 q-10 -40 22 -56 z" fill="${C.red}"/><path d="M${x - 4} 60 q8 30 -2 60" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/><path d="M${x + 2} 52 q-2 -14 10 -22" stroke="${C.jade}" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="${x + 4}" cy="52" rx="12" ry="6" fill="${C.jade}"/></g>`).join('')}
    ${[[60, 160], [260, 150], [250, 50], [40, 60]].map(([x, y]) => `<g><circle cx="${x}" cy="${y}" r="6" fill="${C.brown}"/><circle cx="${x + 7}" cy="${y + 4}" r="5" fill="${C.brown}"/></g>`).join('')}`,

  canard: bg(C.cream) + `
    <ellipse cx="160" cy="160" rx="130" ry="22" fill="${C.white}" stroke="${C.grey}" stroke-width="3"/>
    <ellipse cx="160" cy="118" rx="88" ry="48" fill="${C.brown}"/>
    <ellipse cx="146" cy="104" rx="56" ry="22" fill="#c27a3a"/>
    <path d="M232 104 q30 -20 30 -50 q0 -16 -14 -16 q-14 0 -14 16 q0 24 -20 34" fill="${C.brown}"/>
    <path d="M248 40 l22 6 l-20 6 z" fill="${C.or}"/>
    <circle cx="254" cy="44" r="2.5" fill="${C.ink}"/>
    <path d="M90 150 q10 -10 30 -6" stroke="#fff" stroke-width="3" opacity=".4" fill="none"/>
    ${[50, 270].map((x) => `<g transform="translate(${x - 30} 150)"><ellipse cx="30" cy="20" rx="26" ry="8" fill="#f3e4c6"/><path d="M8 18 q22 -16 44 0" stroke="${C.jade}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`).join('')}`,

  theiere: bg('#e8f1e4', dots(C.jade)) + `
    <ellipse cx="150" cy="170" rx="120" ry="12" fill="#cfe0c7"/>
    <ellipse cx="140" cy="118" rx="62" ry="50" fill="${C.jade}"/>
    <path d="M200 110 q40 -6 48 -40 l8 4 q-6 48 -50 54 z" fill="${C.jade}"/>
    <path d="M82 96 q-34 4 -30 34 q4 24 34 20" stroke="${C.jade}" stroke-width="10" fill="none"/>
    <ellipse cx="140" cy="72" rx="40" ry="10" fill="#267a5e"/>
    <circle cx="140" cy="60" r="8" fill="${C.or}"/>
    <path d="M110 120 q30 20 60 0" stroke="${C.or}" stroke-width="4" fill="none"/>
    <path d="M250 60 q8 -16 0 -30 M262 58 q8 -14 0 -26" stroke="${C.grey}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M240 150 h44 l-6 22 h-32 z" fill="${C.white}" stroke="${C.jade}" stroke-width="3"/>
    <ellipse cx="262" cy="150" rx="22" ry="5" fill="#b5651d"/>`,

  baguettes: bg(C.red, dots(C.or)) + `
    <ellipse cx="160" cy="132" rx="96" ry="22" fill="${C.white}"/>
    <path d="M64 132 q96 100 192 0 z" fill="${C.white}"/>
    <path d="M78 150 q82 50 164 0" stroke="${C.blue}" stroke-width="5" fill="none"/>
    <ellipse cx="160" cy="128" rx="84" ry="16" fill="#fffaf0"/>
    ${Array.from({ length: 22 }, (_, i) => `<ellipse cx="${92 + (i * 31) % 140}" cy="${120 + (i * 7) % 16}" rx="6" ry="3" fill="#f1e6d2"/>`).join('')}
    <path d="M196 130 L292 30" stroke="${C.or}" stroke-width="8" stroke-linecap="round"/>
    <path d="M206 134 L306 46" stroke="${C.or}" stroke-width="8" stroke-linecap="round"/>`,

  baozi: bg(C.cream) + `
    <ellipse cx="160" cy="150" rx="130" ry="34" fill="#d9a066"/>
    <ellipse cx="160" cy="146" rx="120" ry="28" fill="#c98b4f"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${50 + i * 27} 130 v32" stroke="#b07a42" stroke-width="2"/>`).join('')}
    ${[[110, 112], [210, 112], [160, 96]].map(([x, y]) => `<path d="M${x - 40} ${y + 30} q0 -50 40 -50 q40 0 40 50 z" fill="${C.white}" stroke="${C.grey}" stroke-width="2"/>${[-16, -6, 4, 14].map((d) => `<path d="M${x} ${y - 16} q${d} 10 ${d * 1.6} 26" stroke="${C.grey}" stroke-width="2" fill="none"/>`).join('')}<circle cx="${x}" cy="${y - 18}" r="4" fill="${C.grey}"/>`).join('')}
    <path d="M60 60 q6 -16 0 -30 M80 56 q6 -14 0 -26 M240 60 q6 -16 0 -30 M260 56 q6 -14 0 -26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>`,

  cadeau: bg('#fde9e4', dots(C.red)) + `
    <rect x="100" y="80" width="120" height="96" rx="6" fill="${C.red}"/>
    <rect x="92" y="64" width="136" height="26" rx="6" fill="${C.red2}"/>
    <rect x="152" y="64" width="16" height="112" fill="${C.or}"/>
    <path d="M160 64 q-40 -40 -50 -10 q-4 16 50 10 q54 6 50 -10 q-10 -30 -50 10" fill="${C.or}"/>
    <text x="126" y="140" font-size="26" text-anchor="middle" fill="${C.or}" font-family="serif" font-weight="bold">礼</text>
    <circle cx="60" cy="150" r="20" fill="${C.mand}"/><path d="M60 130 q4 -10 12 -10" stroke="${C.jade}" stroke-width="4" fill="none"/>
    <circle cx="262" cy="150" r="20" fill="${C.mand}"/><path d="M262 130 q4 -10 12 -10" stroke="${C.jade}" stroke-width="4" fill="none"/>`,

  tampon: bg(C.cream) + `
    <rect x="40" y="40" width="150" height="130" fill="${C.white}" stroke="${C.grey}" stroke-width="2"/>
    ${[60, 90, 120].map((y) => `<path d="M60 ${y} h110" stroke="${C.grey}" stroke-width="5" stroke-linecap="round"/>`).join('')}
    <rect x="128" y="124" width="44" height="34" rx="4" fill="none" stroke="${C.red}" stroke-width="4"/>
    <text x="150" y="150" font-size="22" text-anchor="middle" fill="${C.red}" font-family="serif" font-weight="bold">王</text>
    <rect x="216" y="56" width="56" height="70" rx="8" fill="${C.jade}"/>
    <path d="M224 56 q20 -30 40 0" fill="${C.jade2}"/>
    <rect x="210" y="126" width="68" height="20" rx="4" fill="${C.red}"/>`,

  chiffres: bg(C.red, dots(C.or)) + `
    <text x="160" y="150" font-size="140" text-anchor="middle" fill="${C.or}" font-family="serif" font-weight="bold">八</text>
    <text x="58" y="80" font-size="42" text-anchor="middle" fill="${C.cream}" font-family="sans-serif" font-weight="bold">8</text>
    <text x="270" y="170" font-size="42" text-anchor="middle" fill="${C.cream}" font-family="sans-serif" font-weight="bold">520</text>
    <text x="262" y="70" font-size="34" text-anchor="middle" fill="${C.cream}" opacity=".5" font-family="sans-serif" font-weight="bold" text-decoration="line-through">4</text>`,

  os: bg('#efe2c9') + `
    <path d="M70 40 q90 -20 180 10 q20 60 -10 120 q-90 30 -170 -10 q-30 -60 0 -120 z" fill="#f7efdc" stroke="#cdb894" stroke-width="3"/>
    <path d="M110 70 l20 10 M200 60 l-10 30 M120 150 l30 -14 M230 140 l-20 -8" stroke="#cdb894" stroke-width="2"/>
    <g fill="none" stroke="${C.brown}" stroke-width="4" stroke-linecap="round">
      <circle cx="120" cy="110" r="18"/><path d="M110 110 h20"/>
      <path d="M170 96 a18 22 0 1 1 0 30 M168 104 h12 M168 116 h12"/>
      <path d="M210 126 l12 -30 l12 30 M222 96 v30"/>
    </g>
    <text x="160" y="186" font-size="14" text-anchor="middle" fill="${C.brown}" font-family="serif">日 · 月 · 山</text>`,

  pinceau: bg(C.cream) + `
    <rect x="30" y="30" width="170" height="150" fill="${C.white}" stroke="${C.grey}" stroke-width="2"/>
    <text x="115" y="140" font-size="110" text-anchor="middle" fill="${C.ink}" font-family="serif">永</text>
    <path d="M300 20 L222 150" stroke="${C.brown}" stroke-width="10" stroke-linecap="round"/>
    <path d="M230 138 q-14 30 -22 42 q20 -6 32 -34 z" fill="${C.ink}"/>
    <rect x="224" y="130" width="16" height="12" rx="3" transform="rotate(30 232 136)" fill="${C.or}"/>
    <rect x="236" y="160" width="60" height="26" rx="10" fill="#3a3a3a"/><ellipse cx="266" cy="166" rx="22" ry="6" fill="${C.ink}"/>`,

  grenouille: bg('#d8ebf5') + `
    <rect x="60" y="40" width="200" height="160" fill="#a5917a"/>
    ${[60, 92, 124, 156, 188].map((y, i) => `<path d="M60 ${y} h200" stroke="#8d7a64" stroke-width="2"/><path d="M${100 + (i % 2) * 40} ${y} v32 M${180 + (i % 2) * 40} ${y} v32" stroke="#8d7a64" stroke-width="2"/>`).join('')}
    <rect x="96" y="40" width="128" height="160" fill="#4b5d73"/>
    <ellipse cx="160" cy="40" rx="64" ry="10" fill="#cfe8f5"/>
    <ellipse cx="160" cy="176" rx="50" ry="10" fill="${C.blue}"/>
    <ellipse cx="160" cy="160" rx="30" ry="20" fill="${C.jade}"/>
    <circle cx="146" cy="140" r="9" fill="${C.jade}"/><circle cx="174" cy="140" r="9" fill="${C.jade}"/>
    <circle cx="146" cy="138" r="4" fill="#fff"/><circle cx="174" cy="138" r="4" fill="#fff"/>
    <circle cx="146" cy="138" r="2" fill="${C.ink}"/><circle cx="174" cy="138" r="2" fill="${C.ink}"/>
    <path d="M150 164 q10 6 20 0" stroke="${C.ink}" stroke-width="2" fill="none"/>`,

  cheval: bg(C.mand, dots(C.or)) + `
    <circle cx="160" cy="100" r="78" fill="${C.cream}"/>
    <path d="M118 150 q-6 -40 20 -66 q-6 -20 6 -34 q8 10 10 20 q30 -6 46 20 q10 16 6 28 q-10 4 -18 -6 q-12 -6 -18 6 q-6 16 6 32 z" fill="${C.red}"/>
    <path d="M144 52 q-16 20 -18 50 q-12 -26 6 -52" fill="${C.ink}"/>
    <circle cx="174" cy="88" r="3" fill="${C.ink}"/>
    <text x="160" y="196" font-size="0">马</text>`,

  dragon: bg(C.red, dots(C.or)) + `
    <path d="M20 150 q40 -70 90 -30 t90 -10 t70 -40" stroke="${C.or}" stroke-width="26" fill="none" stroke-linecap="round"/>
    <path d="M20 150 q40 -70 90 -30 t90 -10 t70 -40" stroke="${C.mand}" stroke-width="10" fill="none" stroke-dasharray="6 10" stroke-linecap="round"/>
    <path d="M262 74 q26 -26 44 -10 q8 10 -4 18 l-18 4 q6 10 -6 16 q-14 6 -22 -8 z" fill="${C.or}"/>
    <circle cx="288" cy="66" r="4" fill="${C.ink}"/>
    <path d="M270 62 q-8 -22 10 -30 M282 58 q2 -24 20 -24" stroke="${C.cream}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M300 84 q14 10 8 26" stroke="${C.cream}" stroke-width="2" fill="none"/>
    <circle cx="60" cy="50" r="16" fill="${C.cream}"/><circle cx="60" cy="50" r="8" fill="${C.or}"/>`,

  muraille: bg('#d6ecf7', `<circle cx="60" cy="44" r="20" fill="${C.or}"/>`) + `
    <path d="M0 140 l60 -50 l50 30 l60 -60 l70 50 l80 -40 v130 h-320 z" fill="${C.jade}"/>
    <path d="M0 170 l50 -30 l60 10 l60 -40 l70 30 l80 -20 v80 h-320 z" fill="#257356"/>
    <path d="M0 150 L60 110 L110 130 L170 86 L240 120 L320 96" stroke="#d8c3a0" stroke-width="14" fill="none" stroke-linejoin="round"/>
    <path d="M0 150 L60 110 L110 130 L170 86 L240 120 L320 96" stroke="#bfa77f" stroke-width="14" fill="none" stroke-dasharray="5 7" transform="translate(0 -9)"/>
    ${[[60, 110], [170, 86], [240, 120]].map(([x, y]) => `<rect x="${x - 13}" y="${y - 34}" width="26" height="30" fill="#cdb48a"/><rect x="${x - 13}" y="${y - 40}" width="6" height="7" fill="#cdb48a"/><rect x="${x - 3}" y="${y - 40}" width="6" height="7" fill="#cdb48a"/><rect x="${x + 7}" y="${y - 40}" width="6" height="7" fill="#cdb48a"/><rect x="${x - 4}" y="${y - 24}" width="8" height="12" fill="#7b6447"/>`).join('')}`,

  panda: bg('#dff0d8') + `
    ${[30, 60, 270, 295].map((x, i) => `<path d="M${x} 200 V${20 + i * 8}" stroke="${C.jade}" stroke-width="9"/><path d="M${x} ${60 + i * 10} h4 M${x} ${120 + i * 6} h4" stroke="#1f6b51" stroke-width="9"/><path d="M${x} ${70 + i * 10} q20 -10 30 -4 q-14 10 -30 4" fill="${C.jade2}"/>`).join('')}
    <ellipse cx="160" cy="160" rx="66" ry="44" fill="#fff"/>
    <circle cx="160" cy="92" r="48" fill="#fff"/>
    <circle cx="122" cy="54" r="16" fill="${C.ink}"/><circle cx="198" cy="54" r="16" fill="${C.ink}"/>
    <ellipse cx="142" cy="92" rx="13" ry="16" transform="rotate(-20 142 92)" fill="${C.ink}"/>
    <ellipse cx="178" cy="92" rx="13" ry="16" transform="rotate(20 178 92)" fill="${C.ink}"/>
    <circle cx="144" cy="90" r="4" fill="#fff"/><circle cx="176" cy="90" r="4" fill="#fff"/>
    <ellipse cx="160" cy="112" rx="8" ry="6" fill="${C.ink}"/>
    <path d="M152 122 q8 8 16 0" stroke="${C.ink}" stroke-width="2.5" fill="none"/>
    <ellipse cx="108" cy="160" rx="20" ry="30" fill="${C.ink}"/><ellipse cx="212" cy="160" rx="20" ry="30" fill="${C.ink}"/>
    <path d="M200 150 L232 96" stroke="${C.jade}" stroke-width="7" stroke-linecap="round"/>`,

  telephone: bg('#ffe8d6', dots(C.mand)) + `
    <rect x="110" y="20" width="100" height="170" rx="16" fill="${C.ink}"/>
    <rect x="118" y="36" width="84" height="134" rx="6" fill="#fff"/>
    <g fill="${C.ink}">
      <rect x="130" y="56" width="26" height="26"/><rect x="164" y="56" width="26" height="26"/><rect x="130" y="90" width="26" height="26"/>
      <rect x="136" y="62" width="14" height="14" fill="#fff"/><rect x="170" y="62" width="14" height="14" fill="#fff"/><rect x="136" y="96" width="14" height="14" fill="#fff"/>
      <rect x="140" y="66" width="6" height="6"/><rect x="174" y="66" width="6" height="6"/><rect x="140" y="100" width="6" height="6"/>
      <rect x="166" y="92" width="8" height="8"/><rect x="180" y="100" width="8" height="8"/><rect x="170" y="108" width="8" height="8"/>
    </g>
    <rect x="130" y="130" width="60" height="22" rx="11" fill="${C.jade}"/>
    <path d="M30 170 h60 M40 150 l10 20 M80 150 l-10 20" stroke="${C.jade}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="40" cy="176" r="12" fill="none" stroke="${C.ink}" stroke-width="5"/><circle cx="82" cy="176" r="12" fill="none" stroke="${C.ink}" stroke-width="5"/>
    <path d="M230 120 h70 l-6 50 h-58 z" fill="${C.red}"/><path d="M244 120 q20 -26 40 0" stroke="${C.red}" stroke-width="5" fill="none"/>`,
  montagnes: bg('#f6e3c4', `<circle cx="250" cy="46" r="22" fill="${C.mand}" opacity=".8"/>`) + `
    ${[[40, 70, 60], [95, 40, 50], [150, 64, 46], [205, 34, 54], [265, 58, 50], [310, 80, 40]].map(([x, top, w]) => `<path d="M${x - w / 2} 150 q0 -${150 - top} ${w / 2} -${150 - top} q${w / 2} 0 ${w / 2} ${150 - top} z" fill="#8fbf9f" opacity=".7"/>`).join('')}
    ${[[70, 90, 50], [130, 74, 44], [235, 84, 52], [290, 100, 40]].map(([x, top, w]) => `<path d="M${x - w / 2} 156 q0 -${156 - top} ${w / 2} -${156 - top} q${w / 2} 0 ${w / 2} ${156 - top} z" fill="${C.jade}"/>`).join('')}
    <path d="M0 150 q80 -8 160 4 t160 -4 v50 h-320 z" fill="${C.blue}"/>
    <path d="M20 168 q60 -6 120 2 M170 180 q60 -8 130 0" stroke="#fff" stroke-width="2" opacity=".5" fill="none"/>
    <path d="M140 170 h50 q-6 10 -20 10 h-12 q-14 0 -18 -10 z" fill="${C.brown}"/>
    <path d="M152 170 q14 -18 28 0" fill="${C.or}"/>
    <path d="M186 170 l20 -26" stroke="${C.ink}" stroke-width="2"/>
    <circle cx="160" cy="160" r="4" fill="${C.ink}"/><path d="M152 158 l16 -4 l-8 -6 z" fill="${C.or}"/>`,

  gratteciel: bg(C.night, dots('#fff')) + `
    <circle cx="60" cy="40" r="16" fill="${C.sky}"/>
    ${[[20, 90, 34], [58, 70, 28], [210, 60, 30], [244, 26, 26], [274, 80, 34]].map(([x, top, w]) => `<rect x="${x}" y="${top}" width="${w}" height="${170 - top}" fill="#4a5585"/>${Array.from({ length: Math.floor((160 - top) / 14) }, (_, j) => `<rect x="${x + 6}" y="${top + 8 + j * 14}" width="${w - 12}" height="4" fill="${C.or}" opacity="${0.3 + (j % 3) * 0.2}"/>`).join('')}`).join('')}
    <path d="M244 26 l13 -14 l13 14 z" fill="#4a5585"/>
    <path d="M150 170 V40" stroke="#c9cbe0" stroke-width="5"/>
    <path d="M128 170 l18 -60 M172 170 l-18 -60" stroke="#c9cbe0" stroke-width="5"/>
    <circle cx="150" cy="110" r="20" fill="${C.red2}"/><circle cx="150" cy="62" r="13" fill="${C.red2}"/><circle cx="150" cy="40" r="5" fill="${C.red2}"/>
    <path d="M150 40 V8" stroke="#c9cbe0" stroke-width="3"/>
    <path d="M0 170 h320 v30 h-320 z" fill="#1f2642"/>
    <path d="M10 182 h60 M120 188 h70 M230 182 h70" stroke="${C.or}" stroke-width="2" opacity=".5"/>`,

  motifs: bg(C.cream) + `
    ${[[0, C.red], [40, C.jade], [80, C.night], [120, C.mand], [160, C.blue]].map(([y, col], k) => `<rect x="0" y="${y}" width="320" height="40" fill="${col}"/>${Array.from({ length: 16 }, (_, i) => k % 2
      ? `<path d="M${i * 20} ${y + 20} l10 -12 l10 12 l-10 12 z" fill="${C.or}"/><circle cx="${i * 20 + 10}" cy="${y + 20}" r="3" fill="${col}"/>`
      : `<path d="M${i * 20} ${y + 32} l10 -24 l10 24" stroke="${k ? C.cream : C.or}" stroke-width="3" fill="none"/><circle cx="${i * 20 + 10}" cy="${y + 30}" r="2.5" fill="#fff"/>`).join('')}`).join('')}
    <rect x="0" y="38" width="320" height="4" fill="${C.ink}" opacity=".3"/><rect x="0" y="118" width="320" height="4" fill="${C.ink}" opacity=".3"/>`,

  bulles: bg('#e7f0f7', dots(C.blue)) + `
    ${[[24, 22, C.red, '你好', 'nǐ hǎo'], [170, 46, C.jade, '你好', 'néih hóu'], [60, 112, C.mand, '侬好', 'nóng hó']].map(([x, y, col, zh, py]) => `
      <rect x="${x}" y="${y}" width="128" height="62" rx="20" fill="${col}"/>
      <path d="M${x + 30} ${y + 60} l-6 18 l22 -18 z" fill="${col}"/>
      <text x="${x + 64}" y="${y + 34}" font-size="26" text-anchor="middle" fill="#fff" font-family="serif" font-weight="bold">${zh}</text>
      <text x="${x + 64}" y="${y + 52}" font-size="13" text-anchor="middle" fill="#fff" font-family="sans-serif" opacity=".9">${py}</text>`).join('')}`,
  palais: bg('#fbe3c0', `<circle cx="262" cy="46" r="20" fill="${C.mand}"/>`) + `
    <rect x="0" y="168" width="320" height="32" fill="#e8c9a0"/>
    <rect x="40" y="150" width="240" height="20" fill="${C.grey}"/>
    <rect x="70" y="100" width="180" height="52" fill="${C.red}"/>
    ${[90, 120, 150, 180, 210].map((x) => `<rect x="${x}" y="108" width="20" height="44" fill="#a32b22"/>`).join('')}
    <path d="M40 104 q120 -26 240 0 l-14 -18 q-106 -18 -212 0 z" fill="${C.or}"/>
    <path d="M30 108 q130 -16 260 0" stroke="#d99a2b" stroke-width="5" fill="none"/>
    <rect x="96" y="66" width="128" height="22" fill="${C.red}"/>
    <path d="M70 70 q90 -22 180 0 l-12 -16 q-78 -16 -156 0 z" fill="${C.or}"/>
    <path d="M62 72 q98 -12 196 0" stroke="#d99a2b" stroke-width="4" fill="none"/>
    <rect x="148" y="72" width="24" height="12" fill="${C.jade}"/>`,

  boussole: bg('#efe2c9', dots(C.brown)) + `
    <rect x="34" y="40" width="120" height="130" rx="4" fill="#fffaf0" transform="rotate(-8 94 105)"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${54 + i * 20} 56 v100" stroke="${C.grey}" stroke-width="1.5" transform="rotate(-8 94 105)"/>`).join('')}
    <text x="76" y="96" font-size="22" fill="${C.ink}" font-family="serif" transform="rotate(-8 94 105)">纸</text>
    <rect x="160" y="60" width="130" height="110" rx="8" fill="${C.brown}"/>
    <circle cx="225" cy="115" r="46" fill="#c98a4b"/>
    <circle cx="225" cy="115" r="34" fill="${C.cream}"/>
    <path d="M200 120 q10 -14 40 -10 q8 4 0 10 q-24 6 -40 0 z" fill="${C.ink}"/>
    <path d="M240 112 l18 -6" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/>
    <text x="225" y="88" font-size="12" text-anchor="middle" fill="${C.red}" font-family="serif" font-weight="bold">南</text>`,

  rouleau: bg(C.night, dots('#fff')) + `
    <circle cx="250" cy="52" r="26" fill="${C.sky}"/>
    <path d="M0 200 l70 -60 l50 30 l60 -50 l70 60 l70 -30 v50 z" fill="#3b4570"/>
    <rect x="46" y="40" width="130" height="140" fill="${C.cream}"/>
    <rect x="38" y="32" width="146" height="10" rx="5" fill="${C.brown}"/><rect x="38" y="178" width="146" height="10" rx="5" fill="${C.brown}"/>
    ${[...'春眠不觉晓'].map((c, j) => `<text x="${130}" y="${64 + j * 22}" font-size="18" text-anchor="middle" fill="${C.ink}" font-family="serif">${c}</text>`).join('')}
    ${[...'处处闻啼鸟'].map((c, j) => `<text x="${96}" y="${64 + j * 22}" font-size="18" text-anchor="middle" fill="${C.ink}" font-family="serif">${c}</text>`).join('')}
    <rect x="58" y="150" width="14" height="14" fill="${C.red}"/>`,

  yinyang: bg('#e6efe4', dots(C.jade)) + `
    <circle cx="160" cy="100" r="74" fill="${C.ink}"/>
    <path d="M160 26 a74 74 0 0 1 0 148 a37 37 0 0 1 0 -74 a37 37 0 0 0 0 -74 z" fill="#fff"/>
    <circle cx="160" cy="63" r="11" fill="#fff"/><circle cx="160" cy="137" r="11" fill="${C.ink}"/>
    <circle cx="160" cy="100" r="74" fill="none" stroke="${C.ink}" stroke-width="3"/>`,

  cinema: bg(C.red, dots(C.or)) + `
    <rect x="70" y="40" width="180" height="120" rx="10" fill="${C.ink}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${80 + i * 21}" y="46" width="12" height="9" rx="2" fill="${C.cream}"/><rect x="${80 + i * 21}" y="145" width="12" height="9" rx="2" fill="${C.cream}"/>`).join('')}
    <rect x="80" y="62" width="160" height="76" fill="${C.or}"/>
    <text x="160" y="118" font-size="46" text-anchor="middle" fill="${C.red}" font-family="serif" font-weight="bold">功夫</text>
    <path d="M20 180 l40 -30 M300 180 l-40 -30" stroke="${C.or}" stroke-width="5" stroke-linecap="round"/>`,

  mahjong: bg(C.jade, dots(C.jade2)) + `
    ${[['中', C.red], ['發', C.jade], ['', C.blue]].map(([t, col], i) => `<g transform="rotate(${-10 + i * 10} ${100 + i * 60} 100)">
      <rect x="${72 + i * 60}" y="58" width="56" height="78" rx="8" fill="#e9dcc3"/>
      <rect x="${72 + i * 60}" y="52" width="56" height="78" rx="8" fill="#fffaf0"/>
      ${i < 2 ? `<text x="${100 + i * 60}" y="104" font-size="38" text-anchor="middle" fill="${col}" font-family="serif" font-weight="bold">${t}</text>` : `<rect x="${84 + i * 60}" y="64" width="32" height="54" rx="3" fill="none" stroke="${col}" stroke-width="4"/>`}
    </g>`).join('')}
    <circle cx="40" cy="170" r="10" fill="${C.ink}"/><circle cx="62" cy="176" r="10" fill="#fff"/><circle cx="280" cy="168" r="10" fill="#fff"/><circle cx="296" cy="180" r="10" fill="${C.ink}"/>`,

  valise: bg('#d8ecf5', `<circle cx="266" cy="44" r="20" fill="${C.or}"/>`) + `
    <path d="M30 60 q30 -14 60 0 q30 -14 60 0" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M190 50 l50 -8 l10 -14 l6 2 l-6 14 l26 6 l-4 6 l-26 -2 l-18 18 l-6 -2 l10 -18 l-40 6 z" fill="#fff"/>
    <rect x="96" y="74" width="128" height="106" rx="14" fill="${C.red}"/>
    <rect x="136" y="56" width="48" height="22" rx="8" fill="none" stroke="${C.ink}" stroke-width="7"/>
    <path d="M128 74 v106 M192 74 v106" stroke="#a32b22" stroke-width="6"/>
    <circle cx="160" cy="118" r="20" fill="${C.or}"/><text x="160" y="126" font-size="20" text-anchor="middle" fill="${C.red}" font-family="serif" font-weight="bold">游</text>
    <rect x="102" y="150" width="20" height="14" rx="3" fill="${C.jade2}"/><rect x="198" y="88" width="20" height="16" rx="3" fill="${C.mand}"/>
    <circle cx="116" cy="186" r="6" fill="${C.ink}"/><circle cx="204" cy="186" r="6" fill="${C.ink}"/>`,
}

mkdirSync('public/culture', { recursive: true })
for (const [name, body] of Object.entries(ART)) {
  writeFileSync(`public/culture/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200">${body.replace(/\s*\n\s*/g, '')}</svg>\n`)
}
writeFileSync('public/culture/LICENCE.txt', 'Illustrations originales créées pour Mandarinette (scripts/make-culture-art.mjs). Dédiées au domaine public (CC0 1.0).\n')
console.log(Object.keys(ART).length, 'illustrations')
