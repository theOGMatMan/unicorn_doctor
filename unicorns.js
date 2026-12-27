/* =====================================================================
   Unicorn Doctor — Adorable Unicorn Patients, Stickers & SVG Builder
   ===================================================================== */

const UNICORN_ROSTER = [
  {
    id: 'sparkle',
    name: 'Sparkle',
    body: '#FFF8FD',
    bodyShade: '#F6E0F2',
    outline: '#7A4C8C',
    mane1: '#FF7EC7',
    mane2: '#C78BFF',
    mane3: '#73DBFF',
    hoof: '#FF9ECF',
    horn1: '#FFE066',
    horn2: '#FFB830',
    blush: '#FF9EC7',
    eye: '#4D2C66'
  },
  {
    id: 'starlight',
    name: 'Starlight',
    body: '#F2FAFF',
    bodyShade: '#D7ECFF',
    outline: '#515E9E',
    mane1: '#6AD1FF',
    mane2: '#A992FF',
    mane3: '#FFE066',
    hoof: '#8FC8FF',
    horn1: '#FFF08A',
    horn2: '#FFA8E2',
    blush: '#FFA8D6',
    eye: '#343D73'
  },
  {
    id: 'peaches',
    name: 'Peaches',
    body: '#FFF8F0',
    bodyShade: '#FFE3CC',
    outline: '#8C5362',
    mane1: '#FF8A80',
    mane2: '#FFCF6E',
    mane3: '#6CE5B1',
    hoof: '#FFAA99',
    horn1: '#FFE57F',
    horn2: '#FF8A65',
    blush: '#FF9AA2',
    eye: '#593342'
  },
  {
    id: 'luna',
    name: 'Luna',
    body: '#F7F1FF',
    bodyShade: '#E3D3FF',
    outline: '#5D4085',
    mane1: '#B388FF',
    mane2: '#FF79C6',
    mane3: '#64FFDA',
    hoof: '#C39BFF',
    horn1: '#E0F7FA',
    horn2: '#B388FF',
    blush: '#FF9BD5',
    eye: '#3C2361'
  },
  {
    id: 'sunny',
    name: 'Sunny',
    body: '#FFFDF0',
    bodyShade: '#FFF0BA',
    outline: '#8A5E3B',
    mane1: '#FF6FAE',
    mane2: '#FFBC42',
    mane3: '#5CE1E6',
    hoof: '#FFC966',
    horn1: '#FFF176',
    horn2: '#FF80AB',
    blush: '#FFA6B8',
    eye: '#543528'
  },
  {
    id: 'clover',
    name: 'Clover',
    body: '#F2FFF9',
    bodyShade: '#D4F7E7',
    outline: '#3D7A6E',
    mane1: '#5CE0B2',
    mane2: '#FF94C2',
    mane3: '#FFD666',
    hoof: '#7BE3C1',
    horn1: '#FFF176',
    horn2: '#4DD0E1',
    blush: '#FFA4C8',
    eye: '#26544D'
  }
];

const STICKERS = [
  { id: 's1', emoji: '🦄', name: 'Best Vet' },
  { id: 's2', emoji: '🌈', name: 'Rainbow Helper' },
  { id: 's3', emoji: '💖', name: 'Kind Heart' },
  { id: 's4', emoji: '⭐', name: 'Horn Shiner' },
  { id: 's5', emoji: '🫧', name: 'Bubble Pro' },
  { id: 's6', emoji: '🩹', name: 'Boo-Boo Hero' },
  { id: 's7', emoji: '🎀', name: 'Mane Stylist' },
  { id: 's8', emoji: '🧁', name: 'Sweet Treat' },
  { id: 's9', emoji: '🦋', name: 'Flutter Buddy' },
  { id: 's10', emoji: '👑', name: 'Royal Doc' },
  { id: 's11', emoji: '🍭', name: 'Sugar Sparkle' },
  { id: 's12', emoji: '🌟', name: 'Super Star' }
];

const ISSUE_DEFS = {
  wash: {
    tool: 'wash',
    icon: '🫧',
    label: 'Wash Mud',
    prompt: 'has muddy spots! Rub with the Sponge.'
  },
  brush: {
    tool: 'brush',
    icon: '🪮',
    label: 'Brush Mane',
    prompt: 'has twigs in the mane! Brush it smooth.'
  },
  heal: {
    tool: 'heal',
    icon: '🩹',
    label: 'Band-Aid',
    prompt: 'has a little boo-boo! Add a Band-Aid.'
  },
  polish: {
    tool: 'polish',
    icon: '✨',
    label: 'Polish Horn',
    prompt: 'has a dull horn! Rub to make it shine.'
  },
  checkup: {
    tool: 'checkup',
    icon: '🩺',
    label: 'Heartbeat',
    prompt: 'needs a heart checkup! Hold the Stethoscope.'
  },
  potion: {
    tool: 'potion',
    icon: '🧪',
    label: 'Fever Potion',
    prompt: 'has a warm tummy! Give Rainbow Potion.'
  }
};

function buildUnicornSVG(u, state = {}) {
  const {
    mood = 'happy',
    mudOpacity = 0,
    tangleOpacity = 0,
    booBooVisible = false,
    bandaidPlaced = false,
    hornShine = 1,
    feverActive = false,
    checkupActive = false,
    checkupPct = 0,
    allBetter = false
  } = state;

  const idSuffix = u.id;
  const mouthPath = allBetter || mood === 'happy'
    ? 'M252 157 Q259 166 266 157'
    : mood === 'worried'
      ? 'M253 162 Q259 156 265 162'
      : 'M254 159 Q259 162 264 159';

  const eyesMarkup = allBetter
    ? `
      <!-- Sparkling happy heart eyes -->
      <path d="M233 135 C233 128 242 128 242 135 C242 141 233 145 233 145 C233 145 224 141 224 135 C224 128 233 128 233 135 Z" fill="#FF4FA3" />
      <circle cx="229" cy="132" r="2.2" fill="#FFFFFF" />
    `
    : `
      <g class="uni-eye-blink">
        <ellipse cx="235" cy="135" rx="10.5" ry="12" fill="${u.eye}" />
        <ellipse cx="238" cy="131" rx="4.2" ry="4.8" fill="#FFFFFF" />
        <circle cx="231" cy="140" r="2.1" fill="#FFFFFF" opacity="0.9" />
        <!-- Cute lashes -->
        <path d="M225 129 L219 124" stroke="${u.outline}" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M229 125 L226 119" stroke="${u.outline}" stroke-width="2.5" stroke-linecap="round"/>
      </g>
    `;

  const hornFill = hornShine >= 0.85
    ? `url(#hornGrad-${idSuffix})`
    : '#C8B8C7';

  return `
  <svg viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${u.name} the unicorn">
    <defs>
      <linearGradient id="hornGrad-${idSuffix}" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${u.horn2}" />
        <stop offset="55%" stop-color="${u.horn1}" />
        <stop offset="100%" stop-color="#FFFFFF" />
      </linearGradient>
      <linearGradient id="maneGrad-${idSuffix}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${u.mane1}" />
        <stop offset="50%" stop-color="${u.mane2}" />
        <stop offset="100%" stop-color="${u.mane3}" />
      </linearGradient>
      <radialGradient id="hornGlow-${idSuffix}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#FFF59D" stop-opacity="${Math.max(0, (hornShine - 0.5) * 1.1)}" />
        <stop offset="100%" stop-color="#FFF59D" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Soft ground shadow -->
    <ellipse cx="176" cy="279" rx="88" ry="15" fill="rgba(141, 78, 168, 0.14)" />

    <!-- Flowing Rainbow Tail -->
    <g class="uni-tail-sway" data-zone="brush">
      <path d="M114 198 C72 178 44 205 42 246 C58 242 74 236 86 244 C94 230 105 224 118 220 Z" fill="${u.mane3}" stroke="${u.outline}" stroke-width="4" stroke-linejoin="round" />
      <path d="M114 194 C66 184 48 214 58 250 C70 242 84 238 96 242 C102 226 110 218 118 212 Z" fill="${u.mane2}" stroke="${u.outline}" stroke-width="3.5" stroke-linejoin="round" />
      <path d="M114 192 C78 190 66 218 76 244 C86 234 98 228 112 224 Z" fill="${u.mane1}" opacity="0.92" />
    </g>

    <!-- Back Legs -->
    <g>
      <rect x="122" y="218" width="26" height="58" rx="13" fill="${u.bodyShade}" stroke="${u.outline}" stroke-width="4" />
      <rect x="122" y="258" width="26" height="18" rx="9" fill="${u.hoof}" stroke="${u.outline}" stroke-width="4" />

      <rect x="190" y="218" width="26" height="58" rx="13" fill="${u.bodyShade}" stroke="${u.outline}" stroke-width="4" />
      <rect x="190" y="258" width="26" height="18" rx="9" fill="${u.hoof}" stroke="${u.outline}" stroke-width="4" />
    </g>

    <!-- Breathing Body & Neck -->
    <g class="uni-breathe">
      <!-- Body -->
      <ellipse cx="166" cy="206" rx="68" ry="48" fill="${u.body}" stroke="${u.outline}" stroke-width="4.5" />
      <!-- Cute belly highlight -->
      <ellipse cx="168" cy="214" rx="44" ry="26" fill="#FFFFFF" opacity="0.65" />

      <!-- Cutie mark / flank star -->
      <path d="M140 194 L144 203 L154 204 L146 210 L149 220 L140 214 L131 220 L134 210 L126 204 L136 203 Z"
            fill="${u.mane2}" opacity="0.82" />
      <circle cx="155" cy="188" r="3.5" fill="${u.mane1}" opacity="0.85" />
      <circle cx="127" cy="190" r="2.5" fill="${u.mane3}" opacity="0.9" />

      <!-- Front Legs -->
      <rect x="142" y="220" width="27" height="60" rx="13.5" fill="${u.body}" stroke="${u.outline}" stroke-width="4.2" />
      <rect x="142" y="261" width="27" height="19" rx="9.5" fill="${u.hoof}" stroke="${u.outline}" stroke-width="4.2" />

      <rect x="206" y="220" width="27" height="60" rx="13.5" fill="${u.body}" stroke="${u.outline}" stroke-width="4.2" />
      <rect x="206" y="261" width="27" height="19" rx="9.5" fill="${u.hoof}" stroke="${u.outline}" stroke-width="4.2" />

      <!-- Neck -->
      <path d="M188 182 C196 154 200 134 206 118 L244 134 C242 158 232 184 222 204 Z" fill="${u.body}" stroke="${u.outline}" stroke-width="4.5" stroke-linejoin="round" />
      <!-- Hide neck-body seam -->
      <ellipse cx="192" cy="192" rx="28" ry="20" fill="${u.body}" />

      <!-- Flowing Back Mane -->
      <g data-zone="brush">
        <path d="M214 96 C178 98 164 132 170 162 C180 156 190 158 198 168 C206 154 218 148 228 142 Z"
              fill="url(#maneGrad-${idSuffix})" stroke="${u.outline}" stroke-width="4" stroke-linejoin="round" />
        <path d="M208 112 C182 118 176 142 182 158" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.45" fill="none" />
      </g>

      <!-- Back Ear -->
      <path d="M206 106 L202 72 L226 94 Z" fill="${u.bodyShade}" stroke="${u.outline}" stroke-width="4" stroke-linejoin="round" />

      <!-- Magic Horn + Glow -->
      <g data-zone="polish">
        <circle cx="256" cy="68" r="36" fill="url(#hornGlow-${idSuffix})" />
        <path d="M236 102 L265 44 L256 108 Z" fill="${hornFill}" stroke="${u.outline}" stroke-width="4" stroke-linejoin="round" />
        <!-- Horn spiral lines -->
        <path d="M242 93 L258 88" stroke="${u.outline}" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
        <path d="M248 79 L261 75" stroke="${u.outline}" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
        <path d="M255 64 L263 61" stroke="${u.outline}" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
        ${hornShine >= 0.85 ? `
          <text x="268" y="54" font-size="18" class="uni-sparkle-pulse">✨</text>
          <text x="234" y="64" font-size="14" class="uni-sparkle-pulse" style="animation-delay:0.5s">✦</text>
        ` : `
          <circle cx="256" cy="68" r="18" fill="none" stroke="#FF85C2" stroke-width="3" stroke-dasharray="5 5" class="hotspot-pulse" />
        `}
      </g>

      <!-- Head -->
      <ellipse cx="238" cy="134" rx="46" ry="40" fill="${u.body}" stroke="${u.outline}" stroke-width="4.5" />
      <!-- Muzzle / Nose area -->
      <ellipse cx="266" cy="148" rx="22" ry="18" fill="${u.body}" stroke="${u.outline}" stroke-width="4" />
      <ellipse cx="258" cy="144" rx="18" ry="15" fill="${u.body}" />

      <!-- Forelock Mane Tuft -->
      <g data-zone="brush">
        <path d="M236 94 C216 90 198 106 202 126 C214 118 228 118 242 124 C238 110 242 100 236 94 Z"
              fill="${u.mane1}" stroke="${u.outline}" stroke-width="4" stroke-linejoin="round" />
        <path d="M222 100 C212 104 208 112 208 118" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.5" fill="none" />
      </g>

      <!-- Front Ear -->
      <g class="uni-ear-wiggle">
        <path d="M214 106 L218 68 L238 98 Z" fill="${u.body}" stroke="${u.outline}" stroke-width="4" stroke-linejoin="round" />
        <path d="M218 100 L220 79 L232 96 Z" fill="${u.mane1}" opacity="0.65" />
      </g>

      <!-- Eyes -->
      ${eyesMarkup}

      <!-- Cute Blush (extra rosy when fever!) -->
      <ellipse cx="246" cy="154" rx="${feverActive ? 14 : 10}" ry="${feverActive ? 9 : 6.5}"
               fill="${feverActive ? '#FF5E7E' : u.blush}" opacity="${feverActive ? 0.78 : 0.58}" />

      <!-- Nostril & Smile -->
      <circle cx="272" cy="144" r="2.6" fill="${u.outline}" opacity="0.7" />
      <path d="${mouthPath}" stroke="${u.outline}" stroke-width="3.2" fill="none" stroke-linecap="round" />

      <!-- ===============================================================
           Interactive Care Overlays
           =============================================================== -->

      <!-- Mud Spots (Wash tool) -->
      ${mudOpacity > 0.02 ? `
        <g opacity="${mudOpacity.toFixed(2)}" data-zone="wash">
          <ellipse cx="170" cy="212" rx="22" ry="13" fill="#9E7358" />
          <circle cx="154" cy="204" r="8" fill="#8A6147" />
          <circle cx="186" cy="222" r="9" fill="#8A6147" />
          <ellipse cx="182" cy="186" rx="14" ry="9" fill="#A67C5E" />
          <circle cx="218" cy="240" r="8" fill="#9E7358" />
          <ellipse cx="148" cy="236" rx="11" ry="7" fill="#8A6147" />
          <!-- Target hint ring -->
          <circle cx="170" cy="210" r="28" fill="none" stroke="#5CC4FF" stroke-width="3" stroke-dasharray="6 6" class="hotspot-pulse" />
        </g>
      ` : ''}

      <!-- Leaves / Twigs / Tangles in Mane & Tail (Brush tool) -->
      ${tangleOpacity > 0.02 ? `
        <g opacity="${tangleOpacity.toFixed(2)}" data-zone="brush">
          <text x="172" y="138" font-size="22">🍂</text>
          <text x="198" y="114" font-size="18">🍃</text>
          <text x="58" y="218" font-size="20">🍂</text>
          <circle cx="192" cy="128" r="28" fill="none" stroke="#B892FF" stroke-width="3" stroke-dasharray="6 6" class="hotspot-pulse" />
        </g>
      ` : ''}

      <!-- Little Boo-Boo Scrape (Heal / Band-Aid tool) -->
      ${booBooVisible && !bandaidPlaced ? `
        <g data-zone="heal">
          <circle cx="219" cy="244" r="10" fill="#FF6B8A" opacity="0.88" />
          <circle cx="219" cy="244" r="6" fill="#FF9EB5" />
          <circle cx="219" cy="244" r="20" fill="none" stroke="#FF4FA3" stroke-width="3.2" stroke-dasharray="5 5" class="hotspot-pulse" />
          <text x="209" y="232" font-size="14">💦</text>
        </g>
      ` : ''}

      <!-- Cute Star Band-Aid placed! -->
      ${bandaidPlaced ? `
        <g transform="translate(202, 234) rotate(-14)">
          <rect x="0" y="0" width="34" height="16" rx="8" fill="#FFE066" stroke="#D99B00" stroke-width="2.2" />
          <rect x="11" y="2" width="12" height="12" rx="3" fill="#FFF8D6" />
          <text x="12" y="12" font-size="9">💖</text>
        </g>
      ` : ''}

      <!-- Heart Checkup Ring on Chest (Stethoscope tool) -->
      ${checkupActive ? `
        <g data-zone="checkup">
          <circle cx="194" cy="196" r="24" fill="rgba(255, 110, 180, 0.12)" stroke="#FF6EB4" stroke-width="3.5" stroke-dasharray="6 5" class="hotspot-pulse" />
          <text x="182" y="204" font-size="22">💓</text>
          ${checkupPct > 0 ? `
            <circle cx="194" cy="196" r="24" fill="none" stroke="#5BE0B5" stroke-width="5"
                    stroke-dasharray="${(checkupPct * 150.8).toFixed(1)} 150.8"
                    transform="rotate(-90 194 196)" stroke-linecap="round" />
          ` : ''}
        </g>
      ` : ''}

      <!-- Warm Fever Visual (Rainbow Potion tool) -->
      ${feverActive ? `
        <g data-zone="potion">
          <text x="272" y="120" font-size="22" class="float-zzz">🌡️</text>
          <path d="M242 104 Q246 96 242 88" stroke="#FF6B8A" stroke-width="3" fill="none" stroke-linecap="round" class="float-zzz" />
          <path d="M254 100 Q258 92 254 84" stroke="#FF9B71" stroke-width="3" fill="none" stroke-linecap="round" class="float-zzz" style="animation-delay:0.5s" />
          <circle cx="256" cy="144" r="24" fill="none" stroke="#64D8CB" stroke-width="3" stroke-dasharray="5 5" class="hotspot-pulse" />
        </g>
      ` : ''}

      <!-- Joyful celebration sparkles when all better -->
      ${allBetter ? `
        <g>
          <text x="84" y="138" font-size="22" class="uni-sparkle-pulse">💖</text>
          <text x="278" y="88" font-size="24" class="uni-sparkle-pulse" style="animation-delay:0.3s">✨</text>
          <text x="122" y="110" font-size="20" class="uni-sparkle-pulse" style="animation-delay:0.6s">⭐</text>
          <text x="292" y="176" font-size="20" class="uni-sparkle-pulse" style="animation-delay:0.9s">🌈</text>
        </g>
      ` : ''}
    </g>
  </svg>`;
}
