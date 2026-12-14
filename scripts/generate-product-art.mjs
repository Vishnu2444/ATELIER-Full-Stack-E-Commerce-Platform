import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve(process.cwd(), 'client/public/products');
fs.mkdirSync(outDir, { recursive: true });

function wrapSvg(bgA, bgB, accent, inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bgA}"/>
      <stop offset="100%" stop-color="${bgB}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#141413" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="800" height="600" fill="url(#bg)"/>
  <circle cx="400" cy="270" r="240" fill="url(#glow)"/>
  <ellipse cx="400" cy="485" rx="180" ry="22" fill="#141413" opacity="0.1"/>
  <g filter="url(#shadow)">
    ${inner}
  </g>
  <rect x="44" y="44" width="12" height="12" rx="3" fill="${accent}" opacity="0.8"/>
</svg>`;
}

const items = {
  'headphones.svg': wrapSvg('#F2EFE9', '#E2DDD2', '#C25934', `
    <path d="M250 315 C250 175, 550 175, 550 315" fill="none" stroke="#1E1D1B" stroke-width="26" stroke-linecap="round"/>
    <path d="M270 305 C270 198, 530 198, 530 305" fill="none" stroke="#3D3A36" stroke-width="8" stroke-linecap="round"/>
    <rect x="216" y="290" width="66" height="132" rx="30" fill="#232220"/>
    <rect x="262" y="302" width="26" height="108" rx="13" fill="#4B4843"/>
    <rect x="518" y="290" width="66" height="132" rx="30" fill="#232220"/>
    <rect x="512" y="302" width="26" height="108" rx="13" fill="#4B4843"/>
    <circle cx="249" cy="356" r="14" fill="#C25934"/>
    <circle cx="551" cy="356" r="14" fill="#C25934"/>
  `),
  'keyboard.svg': wrapSvg('#ECEAE4', '#DCD7CD', '#C25934', `
    <rect x="145" y="210" width="510" height="200" rx="18" fill="#252422"/>
    <rect x="163" y="228" width="474" height="164" rx="10" fill="#161614"/>
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${175 + i * 41}" y="242" width="33" height="28" rx="5" fill="${i === 0 ? '#C25934' : '#EAE6DD'}"/>`).join('')}
    ${Array.from({ length: 11 }, (_, i) => `<rect x="${175 + i * 41}" y="278" width="33" height="28" rx="5" fill="#EAE6DD"/>`).join('')}
    ${Array.from({ length: 10 }, (_, i) => `<rect x="${192 + i * 41}" y="314" width="33" height="28" rx="5" fill="${i === 9 ? '#C25934' : '#DDD8CE'}"/>`).join('')}
    <rect x="175" y="350" width="60" height="28" rx="5" fill="#DDD8CE"/>
    <rect x="245" y="350" width="230" height="28" rx="5" fill="#EAE6DD"/>
    <rect x="485" y="350" width="60" height="28" rx="5" fill="#DDD8CE"/>
    <rect x="555" y="350" width="68" height="28" rx="5" fill="#C25934"/>
  `),
  'kettle.svg': wrapSvg('#F5F1EA', '#E6DFD3', '#C25934', `
    <path d="M300 440 L330 230 L470 230 L500 440 Z" fill="#1E1D1B"/>
    <ellipse cx="400" cy="230" rx="70" ry="12" fill="#353330"/>
    <circle cx="400" cy="208" r="16" fill="#C25934"/>
    <path d="M475 265 C555 255, 560 400, 488 410" fill="none" stroke="#1E1D1B" stroke-width="22" stroke-linecap="round"/>
    <path d="M312 395 C230 390, 225 265, 195 235" fill="none" stroke="#2D2B28" stroke-width="16" stroke-linecap="round"/>
    <rect x="292" y="440" width="216" height="20" rx="8" fill="#33312E"/>
  `),
  'lamp.svg': wrapSvg('#EEF0EE', '#DDE1DD', '#246A49', `
    <rect x="310" y="438" width="180" height="20" rx="10" fill="#1E1D1B"/>
    <path d="M400 438 L340 285 L445 170" fill="none" stroke="#2D2C29" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="340" cy="285" r="14" fill="#C25934"/>
    <path d="M420 155 L525 225 L485 265 L395 190 Z" fill="#1E1D1B"/>
    <polygon points="485,265 525,225 585,430 415,430" fill="#FFF3C4" opacity="0.35"/>
  `),
  'watch.svg': wrapSvg('#EFECE6', '#DED9CF', '#C25934', `
    <rect x="355" y="105" width="90" height="120" rx="14" fill="#4A382B"/>
    <rect x="355" y="375" width="90" height="120" rx="14" fill="#4A382B"/>
    <circle cx="400" cy="300" r="108" fill="#232220"/>
    <circle cx="400" cy="300" r="94" fill="#FAF8F3"/>
    <circle cx="400" cy="300" r="7" fill="#C25934"/>
    <line x1="400" y1="300" x2="400" y2="232" stroke="#141413" stroke-width="6" stroke-linecap="round"/>
    <line x1="400" y1="300" x2="452" y2="324" stroke="#141413" stroke-width="5" stroke-linecap="round"/>
    <line x1="400" y1="312" x2="400" y2="220" stroke="#C25934" stroke-width="2.5" stroke-linecap="round"/>
  `),
  'grinder.svg': wrapSvg('#F0ECE5', '#DFD8CC', '#C25934', `
    <rect x="315" y="130" width="170" height="75" rx="10" fill="#2D2B28"/>
    <polygon points="340,205 460,205 435,255 365,255" fill="#44413C"/>
    <rect x="330" y="255" width="140" height="185" rx="14" fill="#1E1D1B"/>
    <rect x="352" y="320" width="96" height="96" rx="10" fill="#32302C"/>
    <circle cx="400" cy="285" r="14" fill="#C25934"/>
    <rect x="295" y="440" width="210" height="22" rx="8" fill="#2D2B28"/>
  `),
  'folio.svg': wrapSvg('#F3EDE6', '#E5DACD', '#8C4A27', `
    <rect x="220" y="155" width="360" height="295" rx="18" fill="#7D492D"/>
    <rect x="236" y="170" width="328" height="265" rx="12" fill="none" stroke="#A66B4A" stroke-width="3" stroke-dasharray="8 6"/>
    <path d="M220 270 L580 270" stroke="#5E351F" stroke-width="4"/>
    <rect x="360" y="250" width="80" height="40" rx="8" fill="#C25934"/>
    <circle cx="400" cy="270" r="8" fill="#F8F7F4"/>
  `),
  'speaker.svg': wrapSvg('#ECEEEB', '#D9DDD8', '#C25934', `
    <rect x="285" y="145" width="230" height="310" rx="34" fill="#232220"/>
    <circle cx="400" cy="245" r="46" fill="#141413" stroke="#42403C" stroke-width="6"/>
    <circle cx="400" cy="245" r="16" fill="#C25934"/>
    <circle cx="400" cy="368" r="62" fill="#141413" stroke="#42403C" stroke-width="8"/>
    <circle cx="400" cy="368" r="24" fill="#2E2C29"/>
  `),
  'skillet.svg': wrapSvg('#F1EEE9', '#E0DAD0', '#C25934', `
    <ellipse cx="365" cy="310" rx="165" ry="125" fill="#1C1B1A"/>
    <ellipse cx="365" cy="300" rx="142" ry="102" fill="#2D2B29"/>
    <rect x="515" y="290" width="160" height="30" rx="15" fill="#1C1B1A"/>
    <circle cx="652" cy="305" r="8" fill="#E0DAD0"/>
  `),
  'lightbar.svg': wrapSvg('#EEF1F4', '#DCE2E8', '#2563EB', `
    <rect x="140" y="230" width="520" height="28" rx="14" fill="#1E1D1B"/>
    <rect x="355" y="210" width="90" height="34" rx="8" fill="#3D3B37"/>
    <polygon points="160,258 640,258 700,450 100,450" fill="#FEF3C7" opacity="0.45"/>
    <circle cx="620" cy="244" r="7" fill="#C25934"/>
  `),
  'tote.svg': wrapSvg('#F5F2EC', '#E7E1D5', '#246A49', `
    <path d="M315 215 C315 125, 485 125, 485 215" fill="none" stroke="#8C7B65" stroke-width="18" stroke-linecap="round"/>
    <polygon points="245,215 555,215 525,455 275,455" fill="#D7CCB8"/>
    <rect x="245" y="215" width="310" height="36" fill="#C4B69E"/>
    <rect x="345" y="305" width="110" height="80" rx="6" fill="#E6DFD2" stroke="#B6A88F" stroke-width="2"/>
  `),
  'pen.svg': wrapSvg('#EFECE7', '#DFDBD3', '#C25934', `
    <g transform="rotate(-30 400 300)">
      <rect x="190" y="282" width="380" height="34" rx="17" fill="#2A2927"/>
      <polygon points="570,282 622,299 570,316" fill="#B8B2A6"/>
      <rect x="230" y="274" width="120" height="9" rx="4" fill="#C25934"/>
      <rect x="460" y="282" width="16" height="34" fill="#C25934"/>
    </g>
  `),
};

for (const [filename, svg] of Object.entries(items)) {
  fs.writeFileSync(path.join(outDir, filename), svg.trim() + '\n', 'utf8');
}
console.log(`Generated ${Object.keys(items).length} SVG product images in ${outDir}`);
