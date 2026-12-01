function svgToDataUrl(svgContent: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent.trim())}`;
}

export const PRODUCT_ARTWORK: Record<string, string> = {
  // 1. WADFOW testeur circuit WTP416301
  circuit_tester: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Orange header bar -->
      <rect x="28" y="34" width="244" height="34" rx="4" fill="#ff6b00"/>
      <text x="40" y="57" font-family="Arial, sans-serif" font-weight="900" font-size="20" fill="#ffffff">DC 6-24V</text>
      <circle cx="242" cy="51" r="10" fill="#0c4a6e"/>
      <!-- Blister card & tool -->
      <rect x="195" y="76" width="60" height="145" rx="6" fill="#1e3a8a" opacity="0.12"/>
      <rect x="202" y="84" width="46" height="128" rx="4" fill="#1d4ed8"/>
      <text x="225" y="104" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="9" fill="#ffffff">WADFOW</text>
      <!-- Coiled wire & clip -->
      <path d="M90 120 Q45 95 65 78 Q88 64 115 95 T165 110" fill="none" stroke="#1e293b" stroke-width="4" stroke-linecap="round"/>
      <!-- Tester pen diagonal -->
      <g transform="translate(140, 155) rotate(-38)">
        <rect x="-75" y="-10" width="95" height="20" rx="8" fill="#2563eb" stroke="#1d4ed8" stroke-width="2"/>
        <rect x="-45" y="-6" width="42" height="12" rx="3" fill="#bae6fd"/>
        <rect x="-32" y="-3" width="18" height="6" rx="2" fill="#f97316"/>
        <rect x="20" y="-7" width="16" height="14" rx="2" fill="#f97316"/>
        <line x1="36" y1="0" x2="88" y2="0" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>
        <polygon points="88,-2 98,0 88,2" fill="#475569"/>
      </g>
      <!-- Spare fuse bulb -->
      <rect x="222" y="140" width="10" height="36" rx="4" fill="#e2e8f0" stroke="#64748b"/>
    </svg>
  `),

  // 2. Toile isolant noir ART03746
  black_tape: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <ellipse cx="150" cy="215" rx="52" ry="12" fill="#e2e8f0"/>
      <!-- 3D Black tape roll -->
      <g transform="translate(150, 145) rotate(-12)">
        <ellipse cx="12" cy="4" rx="48" ry="56" fill="#0f172a"/>
        <ellipse cx="0" cy="0" rx="48" ry="56" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <ellipse cx="0" cy="0" rx="26" ry="31" fill="#f8fafc" stroke="#cbd5e1" stroke-width="3"/>
        <ellipse cx="5" cy="0" rx="21" ry="27" fill="#ffffff"/>
        <path d="M-32 -38 Q-10 -50 18 -42" fill="none" stroke="#475569" stroke-width="3" opacity="0.6"/>
      </g>
    </svg>
  `),

  // 3. Colle Araldite ART25278
  araldite_glue: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <rect x="92" y="34" width="116" height="218" rx="6" fill="#dc2626"/>
      <rect x="92" y="34" width="116" height="48" rx="6" fill="#b91c1c"/>
      <text x="150" y="65" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-style="italic" font-size="24" fill="#ffffff">Araldite</text>
      <text x="188" y="48" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#fde047">5 min</text>
      <!-- Two tubes -->
      <rect x="108" y="96" width="34" height="125" rx="4" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <rect x="108" y="110" width="34" height="65" fill="#dc2626"/>
      <text x="125" y="152" text-anchor="middle" transform="rotate(-90 125 152)" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#ffffff">Araldite</text>
      <rect x="119" y="84" width="12" height="12" fill="#991b1b"/>

      <rect x="156" y="96" width="34" height="125" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="2"/>
      <rect x="156" y="110" width="34" height="65" fill="#cbd5e1"/>
      <text x="173" y="152" text-anchor="middle" transform="rotate(-90 173 152)" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#1e293b">Araldite</text>
      <rect x="167" y="84" width="12" height="12" fill="#475569"/>
    </svg>
  `),

  // 4. ENERGAZ Cartouche gaz 190gr ART00142
  gas_cartridge: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <ellipse cx="150" cy="222" rx="54" ry="14" fill="#e2e8f0"/>
      <!-- Dome top -->
      <path d="M104 112 Q150 72 196 112 Z" fill="#1d4ed8"/>
      <rect x="140" y="78" width="20" height="12" rx="3" fill="#94a3b8"/>
      <!-- Cylinder body -->
      <rect x="102" y="110" width="96" height="102" rx="8" fill="#2563eb"/>
      <rect x="112" y="122" width="76" height="58" rx="6" fill="#eff6ff"/>
      <text x="150" y="144" text-anchor="middle" font-family="Georgia, serif" font-weight="bold" font-size="14" fill="#1e3a8a">ENERGAZ</text>
      <text x="150" y="160" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#dc2626">BUTANE 190g</text>
      <path d="M102 198 Q150 212 198 198" fill="none" stroke="#93c5fd" stroke-width="4"/>
    </svg>
  `),

  // 5. WADFOW pistolet de peinture basse pression 500W WSG3551
  paint_sprayer_500w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Top orange banner -->
      <polygon points="25,35 125,35 110,60 25,60" fill="#ff6b00"/>
      <text x="40" y="53" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="#ffffff">500W</text>
      <line x1="115" y1="47" x2="270" y2="47" stroke="#ff6b00" stroke-width="5"/>
      <!-- Motor unit -->
      <rect x="112" y="88" width="78" height="72" rx="12" fill="#2563eb"/>
      <rect x="124" y="102" width="45" height="22" rx="4" fill="#ff6b00"/>
      <text x="146" y="117" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="9" fill="#ffffff">WADFOW</text>
      <!-- Black coiled hose -->
      <ellipse cx="222" cy="155" rx="34" ry="38" fill="none" stroke="#1e293b" stroke-width="12"/>
      <ellipse cx="222" cy="155" rx="24" ry="28" fill="none" stroke="#334155" stroke-width="4"/>
      <!-- Spray gun & stainless tank -->
      <rect x="58" y="145" width="54" height="64" rx="8" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
      <path d="M68 145 L68 105 L110 105 L100 145 Z" fill="#1d4ed8"/>
      <rect x="52" y="96" width="56" height="18" rx="4" fill="#2563eb"/>
      <circle cx="52" cy="105" r="9" fill="#ff6b00"/>
      <text x="85" y="226" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#0f172a">Stainless Tank</text>
    </svg>
  `),

  // 6. Scotch de masquage ART25476
  masking_tape: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <ellipse cx="150" cy="182" rx="70" ry="36" fill="#cbd5e1"/>
      <path d="M80 146 L80 174 A70 36 0 0 0 220 174 L220 146 Z" fill="#fde68a" stroke="#eab308" stroke-width="1.5"/>
      <ellipse cx="150" cy="146" rx="70" ry="36" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
      <ellipse cx="150" cy="146" rx="42" ry="21" fill="#d97706" opacity="0.35"/>
      <ellipse cx="150" cy="151" rx="38" ry="17" fill="#ffffff"/>
    </svg>
  `),

  // 7. AVERO Applique murale e27 ART0379
  wall_socket: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <ellipse cx="150" cy="180" rx="76" ry="38" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="150" cy="174" rx="68" ry="32" fill="#f8fafc"/>
      <g transform="translate(150, 138) rotate(16)">
        <rect x="-28" y="-36" width="56" height="64" rx="8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
        <ellipse cx="0" cy="-36" rx="28" ry="12" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2"/>
        <ellipse cx="0" cy="-36" rx="20" ry="8" fill="#64748b"/>
      </g>
      <circle cx="96" cy="176" r="4" fill="#94a3b8"/>
      <circle cx="204" cy="176" r="4" fill="#94a3b8"/>
    </svg>
  `),

  // 8. TOTAL pince serre joint 4" THT13342
  spring_clamp: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Clamp arms -->
      <path d="M135 60 L110 135 L85 225 L108 232 L138 145 L150 145 L150 60 Z" fill="#1e293b"/>
      <path d="M165 60 L190 135 L215 225 L192 232 L162 145 L150 145 L150 60 Z" fill="#334155"/>
      <!-- Teal grip inserts -->
      <path d="M106 165 L92 215 L104 220 L118 170 Z" fill="#0d9488"/>
      <path d="M194 165 L208 215 L196 220 L182 170 Z" fill="#0d9488"/>
      <!-- Orange jaw pads -->
      <rect x="124" y="52" width="18" height="14" rx="3" fill="#f97316"/>
      <rect x="158" y="52" width="18" height="14" rx="3" fill="#f97316"/>
      <circle cx="150" cy="132" r="14" fill="#475569" stroke="#0f172a" stroke-width="3"/>
      <text x="235" y="152" font-family="Arial, sans-serif" font-weight="900" font-size="28" fill="#1e293b">4"</text>
    </svg>
  `),

  // 9. Boite gaine thermo-rétractable 100 pcs ART04110
  heat_shrink: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <g transform="translate(150, 145) rotate(-32)">
        <rect x="-70" y="-48" width="140" height="8" rx="3" fill="#eab308"/>
        <rect x="-68" y="-36" width="140" height="8" rx="3" fill="#eab308"/>
        <rect x="-72" y="-24" width="140" height="8" rx="3" fill="#2563eb"/>
        <rect x="-66" y="-12" width="140" height="8" rx="3" fill="#16a34a"/>
        <rect x="-70" y="0" width="140" height="8" rx="3" fill="#dc2626"/>
        <rect x="-74" y="12" width="140" height="8" rx="3" fill="#1e293b"/>
        <rect x="-68" y="24" width="140" height="8" rx="3" fill="#2563eb"/>
        <rect x="-64" y="36" width="140" height="8" rx="3" fill="#eab308"/>
        <rect x="-70" y="48" width="140" height="8" rx="3" fill="#dc2626"/>
      </g>
    </svg>
  `),

  // 10. TOTAL jeu de 10 lames 18x100mm THT519112
  cutter_blades: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <text x="150" y="55" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="15" fill="#dc2626">10PCS/BOX <tspan fill="#334155">18X100mm</tspan></text>
      <!-- Blade strip -->
      <polygon points="65,85 225,85 242,125 48,125" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      <line x1="95" y1="85" x2="80" y2="125" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="125" y1="85" x2="110" y2="125" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="155" y1="85" x2="140" y2="125" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="185" y1="85" x2="170" y2="125" stroke="#94a3b8" stroke-width="1.5"/>
      <line x1="215" y1="85" x2="200" y2="125" stroke="#94a3b8" stroke-width="1.5"/>
      <circle cx="222" cy="105" r="5" fill="#ffffff" stroke="#64748b" stroke-width="1.5"/>
      <!-- Teal plastic dispenser case -->
      <rect x="48" y="148" width="204" height="58" rx="6" fill="#0d9488"/>
      <rect x="64" y="158" width="172" height="38" rx="3" fill="#ffffff"/>
      <text x="108" y="182" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="#0d9488">TOTAL</text>
      <text x="188" y="180" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#475569">10x 18mm</text>
    </svg>
  `),

  // 11. AVEL Lampe de mouvement ART01904
  motion_lamp: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Blue box -->
      <rect x="62" y="54" width="90" height="162" rx="4" fill="#1d4ed8"/>
      <rect x="70" y="64" width="74" height="32" rx="3" fill="#eff6ff"/>
      <text x="107" y="85" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="15" fill="#1e3a8a">AVEL</text>
      <circle cx="107" cy="145" r="24" fill="#60a5fa" opacity="0.5"/>
      <!-- LED Bulb + Sensor -->
      <rect x="172" y="62" width="32" height="22" rx="4" fill="#16a34a"/>
      <rect x="166" y="84" width="44" height="28" rx="4" fill="#cbd5e1"/>
      <path d="M150 112 L226 112 L212 175 L164 175 Z" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2"/>
      <ellipse cx="188" cy="192" rx="28" ry="22" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    </svg>
  `),

  // 12. JORTAN projecteur led solaire 400w ART04501
  solar_400w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Sun icon -->
      <circle cx="242" cy="56" r="14" fill="#facc15"/>
      <!-- Solar panel tilted -->
      <polygon points="48,54 138,44 152,195 62,205" fill="#1e293b" stroke="#cbd5e1" stroke-width="4"/>
      <line x1="93" y1="49" x2="107" y2="200" stroke="#38bdf8" stroke-width="1.5" opacity="0.6"/>
      <line x1="52" y1="100" x2="142" y2="90" stroke="#38bdf8" stroke-width="1.5" opacity="0.6"/>
      <line x1="56" y1="150" x2="146" y2="140" stroke="#38bdf8" stroke-width="1.5" opacity="0.6"/>
      <!-- LED Floodlight -->
      <rect x="134" y="128" width="112" height="86" rx="8" fill="#0f172a" stroke="#475569" stroke-width="3"/>
      <rect x="144" y="138" width="92" height="62" rx="4" fill="#e2e8f0"/>
      <!-- LED array dots -->
      <rect x="150" y="144" width="80" height="46" rx="2" fill="#bae6fd"/>
      <text x="190" y="209" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="9" fill="#facc15">400W IP67</text>
      <!-- Remote -->
      <rect x="198" y="64" width="26" height="50" rx="4" fill="#1e3a8a"/>
      <circle cx="211" cy="76" r="4" fill="#ef4444"/>
      <circle cx="211" cy="90" r="4" fill="#38bdf8"/>
    </svg>
  `),

  // 13. JORTAN projecteur led solaire 200w ART04502
  solar_200w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Solar panel behind -->
      <polygon points="155,48 242,40 242,185 155,192" fill="#0f172a" stroke="#cbd5e1" stroke-width="4"/>
      <line x1="198" y1="44" x2="198" y2="188" stroke="#64748b" stroke-width="1.5"/>
      <!-- Grey metallic floodlight front -->
      <rect x="46" y="102" width="128" height="96" rx="10" fill="#64748b" stroke="#334155" stroke-width="3"/>
      <rect x="58" y="114" width="104" height="68" rx="6" fill="#f1f5f9"/>
      <rect x="66" y="122" width="88" height="48" rx="3" fill="#dbeafe"/>
      <text x="110" y="192" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#ffffff">JORTAN 200W</text>
      <!-- Remote bottom -->
      <rect x="148" y="208" width="52" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8"/>
    </svg>
  `),

  // 14. JORTAN projecteur led solaire 800w ART04508
  solar_800w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Tall PV panel -->
      <polygon points="148,36 238,48 232,216 142,206" fill="#0f172a" stroke="#cbd5e1" stroke-width="4"/>
      <line x1="190" y1="42" x2="185" y2="211" stroke="#38bdf8" stroke-width="1.5" opacity="0.5"/>
      <line x1="146" y1="95" x2="236" y2="107" stroke="#38bdf8" stroke-width="1.5" opacity="0.5"/>
      <line x1="144" y1="150" x2="234" y2="162" stroke="#38bdf8" stroke-width="1.5" opacity="0.5"/>
      <!-- 800W Lamp -->
      <rect x="48" y="138" width="104" height="82" rx="8" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
      <rect x="58" y="148" width="84" height="58" rx="4" fill="#e0f2fe"/>
      <text x="100" y="215" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="9" fill="#facc15">800W SOLAR</text>
    </svg>
  `),

  // 15. WADFOW Pulvérisateur airless 1200w WAPS450
  airless_1200w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <polygon points="22,30 198,30 184,54 22,54" fill="#ff6b00"/>
      <text x="32" y="47" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#ffffff">1200W  1.6L/min</text>
      <!-- Chrome stand legs -->
      <path d="M90 210 L110 140 L170 140 L190 210" fill="none" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
      <!-- Blue motor body -->
      <rect x="102" y="88" width="76" height="64" rx="10" fill="#2563eb"/>
      <rect x="114" y="102" width="52" height="20" rx="4" fill="#ff6b00"/>
      <text x="140" y="116" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="10" fill="#ffffff">WADFOW</text>
      <!-- Coiled high-pressure hose -->
      <ellipse cx="145" cy="188" rx="68" ry="26" fill="none" stroke="#1e293b" stroke-width="6"/>
      <ellipse cx="145" cy="194" rx="62" ry="22" fill="none" stroke="#334155" stroke-width="4"/>
    </svg>
  `),

  // 16. WADFOW Pack lavage professionnel WPW8180
  wash_pack: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <rect x="20" y="24" width="260" height="220" rx="10" fill="#eff6ff" stroke="#bfdbfe" stroke-width="2"/>
      <rect x="28" y="30" width="185" height="26" rx="4" fill="#ea580c"/>
      <text x="120" y="48" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#ffffff">OFFRE SPÉCIALE LIMITÉE</text>
      <!-- 30L Stainless Vacuum -->
      <rect x="56" y="86" width="68" height="102" rx="8" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
      <rect x="62" y="68" width="56" height="22" rx="6" fill="#1d4ed8"/>
      <text x="48" y="82" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#ea580c">30 L</text>
      <!-- 1800W Pressure Washer -->
      <rect x="158" y="78" width="62" height="110" rx="10" fill="#2563eb"/>
      <rect x="168" y="96" width="42" height="52" rx="4" fill="#ff6b00"/>
      <circle cx="160" cy="176" r="14" fill="#0f172a"/>
      <circle cx="218" cy="176" r="14" fill="#0f172a"/>
      <!-- Bottom banner -->
      <rect x="36" y="198" width="228" height="34" rx="6" fill="#1e3a8a"/>
      <text x="150" y="220" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="15" fill="#ffffff">Pack <tspan fill="#fb923c">Nettoyage Pro</tspan></text>
    </svg>
  `),

  // 17. JORTAN Projecteur led solaire 600w ART04506
  solar_600w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <polygon points="52,48 158,36 144,192 38,202" fill="#1e293b" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="136" y="128" width="114" height="84" rx="8" fill="#0f172a" stroke="#334155" stroke-width="3"/>
      <rect x="146" y="138" width="94" height="58" rx="4" fill="#fef08a" opacity="0.85"/>
      <circle cx="222" cy="70" r="16" fill="#facc15"/>
      <text x="193" y="206" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="9" fill="#ffffff">600W PRO</text>
    </svg>
  `),

  // 18. TOTAL compresseur d'air 50 litre TL225081E
  compressor_50l: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <circle cx="62" cy="68" r="18" fill="#16a34a"/>
      <text x="62" y="73" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="11" fill="#ffffff">TOTAL</text>
      <text x="235" y="64" text-anchor="end" font-family="Arial, sans-serif" font-weight="900" font-size="18" fill="#dc2626">50L</text>
      <text x="235" y="82" text-anchor="end" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#0f172a">1.5KW (2HP)</text>
      <!-- Motor head -->
      <rect x="105" y="78" width="66" height="48" rx="6" fill="#334155"/>
      <circle cx="176" cy="96" r="10" fill="#f8fafc" stroke="#dc2626" stroke-width="3"/>
      <!-- Teal 50L tank -->
      <rect x="64" y="122" width="168" height="68" rx="32" fill="#0d9488"/>
      <text x="148" y="162" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="20" fill="#ffffff">TOTAL</text>
      <!-- Wheel & leg -->
      <circle cx="96" cy="198" r="22" fill="#1e293b"/>
      <circle cx="96" cy="198" r="10" fill="#cbd5e1"/>
      <line x1="202" y1="188" x2="208" y2="216" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    </svg>
  `),

  // 19. WADFOW Générateur inverter 2200w WGA2R22i
  generator_2200w: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <polygon points="24,28 164,28 152,50 24,50" fill="#ff6b00"/>
      <text x="32" y="44" font-family="Arial, sans-serif" font-weight="900" font-size="13" fill="#ffffff">MAX 2200W</text>
      <!-- Generator casing -->
      <rect x="78" y="72" width="154" height="128" rx="18" fill="#ff6b00" stroke="#ea580c" stroke-width="3"/>
      <path d="M112 72 L198 72 L198 92 L112 92 Z" fill="#1e293b"/>
      <!-- Control panel & blue side cover -->
      <rect x="92" y="102" width="48" height="78" rx="6" fill="#1e293b"/>
      <circle cx="116" cy="126" r="10" fill="#334155" stroke="#94a3b8" stroke-width="2"/>
      <rect x="150" y="102" width="68" height="78" rx="10" fill="#1d4ed8"/>
      <text x="184" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="11" fill="#ffffff">WADFOW</text>
      <text x="184" y="154" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="9" fill="#fde047">INVERTER</text>
    </svg>
  `),

  // 20. TOTAL Kit outillages 3en1 20v TCKLI2006
  combo_kit_20v: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <rect x="28" y="28" width="244" height="210" rx="8" fill="#f0fdfa" stroke="#99f6e4" stroke-width="2"/>
      <text x="42" y="54" font-family="Arial, sans-serif" font-weight="900" font-size="18" fill="#0d9488">3 in 1 <tspan fill="#dc2626">20V</tspan></text>
      <!-- Tool 1: Drill -->
      <path d="M55 82 L105 82 L105 106 L86 106 L82 142 L64 142 L68 106 L55 106 Z" fill="#0d9488"/>
      <rect x="60" y="142" width="28" height="14" rx="3" fill="#1e293b"/>
      <!-- Tool 2: Rotary Hammer -->
      <path d="M135 78 L215 78 L215 110 L185 110 L180 144 L160 144 L164 110 L135 110 Z" fill="#0d9488"/>
      <line x1="215" y1="92" x2="252" y2="92" stroke="#64748b" stroke-width="5"/>
      <!-- Tool 3: Grinder -->
      <rect x="115" y="166" width="88" height="24" rx="6" fill="#0d9488"/>
      <circle cx="212" cy="178" r="22" fill="#475569" stroke="#cbd5e1" stroke-width="3"/>
      <!-- Bag & batteries -->
      <rect x="44" y="168" width="52" height="42" rx="4" fill="#0d9488"/>
      <text x="70" y="194" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="10" fill="#ffffff">TOTAL</text>
    </svg>
  `),

  // 21. EMTOP Enrouleur électrique 25m EEXR2541
  cable_reel: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <path d="M105 225 L125 160 L175 160 L195 225" fill="none" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/>
      <circle cx="150" cy="138" r="64" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
      <circle cx="150" cy="138" r="44" fill="#dc2626"/>
      <!-- 4 sockets -->
      <circle cx="136" cy="124" r="10" fill="#1e293b"/>
      <circle cx="164" cy="124" r="10" fill="#1e293b"/>
      <circle cx="136" cy="152" r="10" fill="#1e293b"/>
      <circle cx="164" cy="152" r="10" fill="#1e293b"/>
      <rect x="132" y="62" width="36" height="12" rx="4" fill="#dc2626"/>
    </svg>
  `),

  // 22. TOTAL Pack 3en1 Laser & Perceuse 20V TCKLI2019
  laser_drill_pack: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Tripod + Laser -->
      <path d="M195 140 L170 225 M195 140 L195 228 M195 140 L220 225" stroke="#94a3b8" stroke-width="4"/>
      <rect x="178" y="102" width="34" height="38" rx="6" fill="#0d9488"/>
      <line x1="160" y1="118" x2="235" y2="118" stroke="#22c55e" stroke-width="2.5"/>
      <!-- Cordless Drill -->
      <path d="M68 88 L134 88 L134 118 L108 118 L102 162 L82 162 L88 118 L68 118 Z" fill="#0d9488"/>
      <rect x="76" y="162" width="34" height="18" rx="4" fill="#1e293b"/>
      <!-- Carry bag -->
      <rect x="52" y="186" width="84" height="44" rx="6" fill="#0f766e"/>
      <text x="94" y="212" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#ffffff">TOTAL 20V</text>
    </svg>
  `),

  // 23. Terreau universel enrichi 20L Jardinage ART08912
  soil_bag: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <path d="M88 58 L212 58 L224 228 L76 228 Z" fill="#581c87" stroke="#3b0764" stroke-width="2"/>
      <path d="M84 95 L216 95 L218 148 L82 148 Z" fill="#16a34a"/>
      <text x="150" y="120" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="#ffffff">TERREAU</text>
      <text x="150" y="138" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="12" fill="#fde047">UNIVERSEL 20L</text>
      <circle cx="150" cy="186" r="24" fill="#a855f7" opacity="0.4"/>
    </svg>
  `),

  // 24. TOTAL Nettoyeur haute pression 1400W TGT11316
  pressure_washer: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <!-- Spray lance -->
      <line x1="78" y1="68" x2="112" y2="215" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
      <!-- Washer body -->
      <rect x="132" y="76" width="78" height="132" rx="14" fill="#0d9488" stroke="#1e293b" stroke-width="4"/>
      <rect x="148" y="54" width="46" height="24" rx="4" fill="#1e293b"/>
      <rect x="146" y="108" width="50" height="58" rx="6" fill="#1e293b"/>
      <text x="171" y="142" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#ffffff">TOTAL</text>
      <circle cx="134" cy="196" r="18" fill="#0f172a"/>
      <circle cx="208" cy="196" r="18" fill="#0f172a"/>
    </svg>
  `),

  // 25. INGCO Pulvérisateur de peinture 800W SPG8008
  ingco_sprayer: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <circle cx="88" cy="70" r="18" fill="#ea580c"/>
      <text x="88" y="75" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="11" fill="#ffffff">500W</text>
      <!-- Sprayer gun -->
      <rect x="82" y="148" width="62" height="68" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <path d="M92 148 L98 98 L152 98 L136 148 Z" fill="#0d9488"/>
      <rect x="158" y="114" width="68" height="64" rx="12" fill="#0d9488"/>
      <text x="192" y="150" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="12" fill="#facc15">INGCO</text>
    </svg>
  `),

  // Preset: Perceuse Sans Fil 20V
  preset_drill: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <g transform="translate(15, 10)">
        <path d="M75 72 L175 72 C188 72 195 82 195 96 L195 118 C195 128 185 132 170 132 L146 132 L134 196 L98 196 L110 132 L75 132 Z" fill="#dc2626"/>
        <polygon points="52,92 75,82 75,122 52,112" fill="#334155"/>
        <line x1="28" y1="102" x2="52" y2="102" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>
        <rect x="84" y="194" width="66" height="32" rx="6" fill="#1e293b"/>
        <rect x="92" y="202" width="48" height="14" rx="3" fill="#ef4444"/>
        <text x="140" y="108" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#ffffff">EMTOP 20V</text>
      </g>
    </svg>
  `),

  // Preset: Meuleuse d'angle Pro
  preset_grinder: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
      <rect width="300" height="300" fill="#ffffff"/>
      <circle cx="96" cy="148" r="54" fill="#64748b" stroke="#cbd5e1" stroke-width="4"/>
      <circle cx="96" cy="148" r="18" fill="#1e293b"/>
      <rect x="108" y="126" width="136" height="44" rx="10" fill="#0d9488"/>
      <rect x="224" y="132" width="34" height="32" rx="6" fill="#1e293b"/>
      <line x1="126" y1="126" x2="112" y2="78" stroke="#1e293b" stroke-width="12" stroke-linecap="round"/>
      <text x="176" y="153" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="15" fill="#ffffff">TOTAL 115mm</text>
    </svg>
  `),
};

export const AVERO_LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_phnqhephnqhephnq_08103c63.jpg';

export const PLUMBING_IMAGES = {
  compressionCoupling: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.59.08_PM_5e9c4e3c.jpeg',
  singleLeverMixerTap: '/assets/aistudio/233333_7a2d5cb2.jpeg',
  pressFitMultilayer: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.59.07_PM_79077ca1.jpeg',
  greyPvcPipe100mm: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.59.06_PM_a0dad585.jpeg',
  twinHandleSwanNeckTap: '/assets/aistudio/WhatsApp_Image_2026-11-19_at_7.59.05_PM_136dadc6.jpeg',
};

export interface QuickImagePreset {
  id: string;
  label: string;
  defaultName: string;
  defaultBrand:
    | 'AVERO'
    | 'AVERO PRO'
    | 'AVERO SANITAIRE'
    | 'AVERO PVC'
    | 'EMTOP'
    | 'TOTAL'
    | 'WADFOW'
    | 'JORTAN'
    | 'INGCO';
  defaultSku: string;
  defaultPrice: number;
  defaultOldPrice: number;
  defaultCategory:
    | 'Plomberie & Sanitaire'
    | 'Outillage'
    | 'Bricolage'
    | 'Jardinage'
    | 'Solaire';
  image: string;
}

export const ADMIN_IMAGE_PRESETS: QuickImagePreset[] = [
  {
    id: 'raccord_compression',
    label: 'Raccord Laiton Ø20',
    defaultName: 'Raccord Droit à Compression Laiton Nickelé Ø20',
    defaultBrand: 'AVERO PRO',
    defaultSku: 'PLB-1042',
    defaultPrice: 6.8,
    defaultOldPrice: 8.5,
    defaultCategory: 'Plomberie & Sanitaire',
    image: PLUMBING_IMAGES.compressionCoupling,
  },
  {
    id: 'mitigeur_evier',
    label: 'Mitigeur Cuisine',
    defaultName: 'Mitigeur Évier Cuisine Chromé Bec Haut Pivotant',
    defaultBrand: 'AVERO SANITAIRE',
    defaultSku: 'SAN-2085',
    defaultPrice: 74.9,
    defaultOldPrice: 92.0,
    defaultCategory: 'Plomberie & Sanitaire',
    image: PLUMBING_IMAGES.singleLeverMixerTap,
  },
  {
    id: 'raccord_multicouche',
    label: 'Raccord Multicouche',
    defaultName: 'Raccord à Sertir Multicouche Écrou Libre Ø16x1/2"',
    defaultBrand: 'AVERO PRO',
    defaultSku: 'PLB-1098',
    defaultPrice: 5.4,
    defaultOldPrice: 6.9,
    defaultCategory: 'Plomberie & Sanitaire',
    image: PLUMBING_IMAGES.pressFitMultilayer,
  },
  {
    id: 'tube_pvc_100',
    label: 'Tube PVC Ø100mm',
    defaultName: 'Tube PVC Évacuation Gris Haute Résistance Ø100mm (Barre 4m)',
    defaultBrand: 'AVERO PVC',
    defaultSku: 'PVC-1004',
    defaultPrice: 24.5,
    defaultOldPrice: 29.0,
    defaultCategory: 'Plomberie & Sanitaire',
    image: PLUMBING_IMAGES.greyPvcPipe100mm,
  },
  {
    id: 'melangeur_cygne',
    label: 'Mélangeur Col Cygne',
    defaultName: 'Mélangeur Évier Col de Cygne Chromé Double Commande',
    defaultBrand: 'AVERO SANITAIRE',
    defaultSku: 'SAN-2110',
    defaultPrice: 58.0,
    defaultOldPrice: 69.5,
    defaultCategory: 'Plomberie & Sanitaire',
    image: PLUMBING_IMAGES.twinHandleSwanNeckTap,
  },
  {
    id: 'perceuse',
    label: 'Perceuse',
    defaultName: 'EMTOP Perceuse visseuse sans fil 20V + 2 batteries ECDL2052',
    defaultBrand: 'EMTOP',
    defaultSku: 'ECDL2052',
    defaultPrice: 245.0,
    defaultOldPrice: 288.0,
    defaultCategory: 'Outillage',
    image: PRODUCT_ARTWORK.preset_drill,
  },
  {
    id: 'projecteur_solaire',
    label: 'Projecteur Solaire',
    defaultName: 'JORTAN Projecteur LED Solaire 400W IP67 Télécommande ART04501',
    defaultBrand: 'JORTAN',
    defaultSku: 'ART04501',
    defaultPrice: 164.0,
    defaultOldPrice: 192.94,
    defaultCategory: 'Solaire',
    image: PRODUCT_ARTWORK.solar_400w,
  },
  {
    id: 'compresseur',
    label: 'Compresseur',
    defaultName: "TOTAL Compresseur d'air 50 Litres 2HP TL225081E",
    defaultBrand: 'TOTAL',
    defaultSku: 'TL225081E',
    defaultPrice: 890.32,
    defaultOldPrice: 1047.435,
    defaultCategory: 'Outillage',
    image: PRODUCT_ARTWORK.compressor_50l,
  },
  {
    id: 'meuleuse',
    label: 'Meuleuse',
    defaultName: "TOTAL Meuleuse d'angle 850W 115mm TG1081156",
    defaultBrand: 'TOTAL',
    defaultSku: 'TG1081156',
    defaultPrice: 118.5,
    defaultOldPrice: 139.0,
    defaultCategory: 'Outillage',
    image: PRODUCT_ARTWORK.preset_grinder,
  },
  {
    id: 'pack_outils',
    label: 'Pack Outils',
    defaultName: 'TOTAL Kit outillages 3en1 20V Lithium-Ion TCKLI2006',
    defaultBrand: 'TOTAL',
    defaultSku: 'TCKLI2006',
    defaultPrice: 639.2,
    defaultOldPrice: 752.0,
    defaultCategory: 'Outillage',
    image: PRODUCT_ARTWORK.combo_kit_20v,
  },
  {
    id: 'generateur',
    label: 'Générateur',
    defaultName: 'WADFOW Générateur Inverter Silencieux 2200W WGA2R22i',
    defaultBrand: 'WADFOW',
    defaultSku: 'WGA2R22i',
    defaultPrice: 2483.1,
    defaultOldPrice: 2921.295,
    defaultCategory: 'Outillage',
    image: PRODUCT_ARTWORK.generator_2200w,
  },
];
