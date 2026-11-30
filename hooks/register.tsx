import type {
  EngineInterface,
  Register,
  ThemeMessageRule,
  ThemeResult,
  ThemeSetArgs,
  ThemeSound,
  ThemeStyle,
} from 'claude-code'

import { makeColors } from './make-colors.js'

type Hex = `#${string}`

// ─────────────────────────────────────────────────────────────────────────────
// Retro Terminal: three 90s looks for the Claude app, same layout and controls.
//
//   dos (default)      blue-screen DOS: yellow and cyan, double-line boxes,
//                      hard drop shadows, a dithered desktop and a cursor.
//   classic            a late-90s desktop on a CRT: silver beveled windows
//                      with navy title bars, your messages in sunken input
//                      fields, tool calls as black command-prompt boxes, and
//                      a teal desktop with icons under faint scanlines.
//   amber              an amber-phosphor monitor.
//
// `/retro classic`, `/retro dos`, `/retro amber`, `/retro off`, or `/retro`
// to toggle. Sounds play only once you press the speaker in the title bar.
//
// TWEAK HERE. Every color is hex. Save the file and the look reloads when
// Claude's next turn ends (or just ask Claude to change it).
// ─────────────────────────────────────────────────────────────────────────────
const CLASSIC = {
  // App surfaces, darkest to lightest (light mode: the page is the darkest).
  page: '#C0C0C0',
  cards: '#CACAC6',
  panels: '#D4D4D0',
  text: '#0A0A0A',
  textDim: '#2C2C2C',
  textFaint: '#454545',

  // Navy for links, buttons and headings; the rest keep their meaning.
  accent: '#000080',
  danger: '#C00000',
  success: '#007F00',
  warning: '#9A5B00',
  pro: '#800080',

  // The 3D bevel: window face, its light and dark edges.
  face: '#C0C0C0',
  edgeLight: '#DFDFDF',
  edgeHighlight: '#FFFFFF',
  edgeShadow: '#808080',
  edgeDark: '#000000',
  titleStart: '#000080', // title bars fade from this...
  titleEnd: '#1084D0', // ...to this
  field: '#F4F4EE', // the sunken field your messages sit in
  prompt: '#000000', // command-prompt boxes for tool calls
  promptText: '#C0C0C0',

  // The desktop behind it all.
  desktop: '#0A7070',
} as const

const DOS = {
  background: '#0E1F5E',
  cards: '#13286D',
  panels: '#172E78',
  menus: '#18307C',
  text: '#ECECE4',
  textDim: '#C3CCE6',
  textFaint: '#A3B1DA',
  accent: '#F2D648',
  pro: '#55E0E0',
  danger: '#FF6E6E',
  success: '#5BE07F',
  successText: '#7BE896',
  warning: '#F0A33C',
  diffAdded: '#7BE896',
  diffRemoved: '#FF8A80',
  userWindow: '#114A5A',
  replyWindow: '#0E1F5E',
  frame: '#E8E8E0',
  replyFrame: '#5B6FB5',
  toolRow: '#0A1850',
  toolFrame: '#3B4F96',
  shadow: '#0000008C',
  ditherDot: '#13266C',
  cursor: '#C3CCE6',
} as const

const AMBER = {
  background: '#1F1D19',
  cards: '#25221D',
  panels: '#2A2620',
  menus: '#2D2922',
  text: '#EBD9B4',
  textDim: '#CDB88E',
  textFaint: '#AE9A74',
  accent: '#D9A441',
  pro: '#74C2C4',
  danger: '#E2715E',
  success: '#9CC872',
  successText: '#A6D785',
  warning: '#E58A3C',
  diffAdded: '#A6D785',
  diffRemoved: '#F08A78',
} as const

const TEXT_SIZE = 15 // 11 to 28
const LINE_HEIGHT = 24 // no less than TEXT_SIZE; points, not a multiple
// ─────────────────────────────────────────────────────────────────────────────

type Preset = 'classic' | 'dos' | 'amber'
const PRESETS: readonly Preset[] = ['classic', 'dos', 'amber']
const ALIASES: Record<string, Preset> = { '98': 'classic' }
const NAMES: Record<Preset, string> = { classic: 'classic desktop', dos: '90s DOS', amber: 'amber' }
const DEFAULT_PRESET: Preset = 'dos'

// ── Colors ───────────────────────────────────────────────────────────────────

// Darker text and fill shades, so colored words hold up on mid-gray surfaces.
const deep = (seed: Hex, text: Hex) => ({ seed, fillShade: 700, stops: { 600: text } })

const classicColors = makeColors({
  label: 'Retro Classic Desktop',
  only: 'light',
  roles: {
    accent: deep(CLASSIC.accent, '#00007A'),
    danger: deep(CLASSIC.danger, '#8E0000'),
    success: deep(CLASSIC.success, '#005400'),
    warning: deep(CLASSIC.warning, '#6B3F00'),
    pro: deep(CLASSIC.pro, '#6A006A'),
  },
  light: {
    gray: {
      anchors: {
        'surface-0': CLASSIC.page,
        'surface-1': CLASSIC.cards,
        'surface-2': CLASSIC.panels,
        'surface-3': CLASSIC.panels,
        'text-primary': CLASSIC.text,
        'text-secondary': CLASSIC.textDim,
        'text-muted': CLASSIC.textFaint,
      },
    },
    git: {
      added: '#005A00',
      removed: '#9A0000',
      modified: '#6B4500',
      merged: '#5B1F8A',
      closed: '#9A0000',
      conflicting: '#7A3F00',
      draft: '#404040',
    },
  },
})

const dosColors = makeColors({
  label: 'Retro 90s DOS',
  only: 'dark',
  roles: {
    accent: { seed: DOS.accent, fillShade: 400 },
    danger: { seed: DOS.danger, fillShade: 400 },
    success: { seed: DOS.success, fillShade: 400, stops: { 400: DOS.successText } },
    warning: DOS.warning,
    pro: { seed: DOS.pro, fillShade: 400 },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': DOS.background,
        'surface-1': DOS.cards,
        'surface-2': DOS.panels,
        'surface-3': DOS.menus,
        'text-primary': DOS.text,
        'text-secondary': DOS.textDim,
        'text-muted': DOS.textFaint,
      },
    },
    git: { added: DOS.diffAdded, removed: DOS.diffRemoved },
  },
})

const amberColors = makeColors({
  label: 'Retro Amber',
  only: 'dark',
  roles: {
    accent: AMBER.accent,
    danger: AMBER.danger,
    success: { seed: AMBER.success, stops: { 400: AMBER.successText } },
    warning: AMBER.warning,
    pro: AMBER.pro,
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': AMBER.background,
        'surface-1': AMBER.cards,
        'surface-2': AMBER.panels,
        'surface-3': AMBER.menus,
        'text-primary': AMBER.text,
        'text-secondary': AMBER.textDim,
        'text-muted': AMBER.textFaint,
      },
    },
    git: { added: AMBER.diffAdded, removed: AMBER.diffRemoved },
  },
})

// ── Drawn boxes ──────────────────────────────────────────────────────────────

type Fill = ThemeMessageRule['fill']
type Path = { d: string; color: Hex; strokeWidth?: number }

const rect = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0}H${x1}V${y1}H${x0}Z`

function mix(a: Hex, b: Hex, t: number): Hex {
  const channel = (hex: Hex, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  const parts = [0, 1, 2].map(i => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t))

  return `#${parts.map(v => v.toString(16).padStart(2, '0')).join('')}`
}

// A raised 3D edge: light on the top and left, dark on the bottom and right.
function raised(w: number, h: number, x = 0, y = 0, face: Hex = CLASSIC.face): Path[] {
  return [
    { d: rect(x, y, x + w, y + h), color: CLASSIC.edgeDark },
    { d: rect(x, y, x + w - 1, y + h - 1), color: CLASSIC.edgeLight },
    { d: rect(x + 1, y + 1, x + w - 1, y + h - 1), color: CLASSIC.edgeShadow },
    { d: rect(x + 1, y + 1, x + w - 2, y + h - 2), color: CLASSIC.edgeHighlight },
    { d: rect(x + 2, y + 2, x + w - 2, y + h - 2), color: face },
  ]
}

// A small title-bar button: a raised square with its glyph.
function titleButton(x: number, glyph: 'min' | 'max' | 'close'): Path[] {
  const y = 6
  const box: Path[] = [
    { d: rect(x, y, x + 14, y + 12), color: CLASSIC.edgeDark },
    { d: rect(x, y, x + 13, y + 11), color: CLASSIC.edgeHighlight },
    { d: rect(x + 1, y + 1, x + 13, y + 11), color: CLASSIC.edgeShadow },
    { d: rect(x + 1, y + 1, x + 12, y + 10), color: CLASSIC.face },
  ]
  const marks: Record<typeof glyph, Path> = {
    min: { d: rect(x + 3, y + 7, x + 9, y + 9), color: CLASSIC.edgeDark },
    max: {
      d: `${rect(x + 3, y + 2, x + 11, y + 10)}${rect(x + 4, y + 4, x + 10, y + 9)}`,
      color: CLASSIC.edgeDark,
    },
    close: {
      d: `M${x + 4} ${y + 3}L${x + 10} ${y + 9}M${x + 10} ${y + 3}L${x + 4} ${y + 9}`,
      strokeWidth: 1.5,
      color: CLASSIC.edgeDark,
    },
  }

  return [...box, marks[glyph]]
}

// A classic window: beveled silver frame, a navy title bar that fades to blue
// at its right end, and minimize, maximize and close buttons.
function classicWindow(): Fill {
  const w = 96
  const h = 64
  const bands = 5
  const fade: Path[] = Array.from({ length: bands }, (_, i) => ({
    d: rect(48 + i * 9, 3, i === bands - 1 ? w - 3 : 57 + i * 9, 21),
    color: mix(CLASSIC.titleStart, CLASSIC.titleEnd, (i + 1) / bands),
  }))

  return {
    vector: {
      viewBox: [w, h],
      slice: [24, 48, 6, 6],
      paths: [
        ...raised(w, h),
        { d: rect(3, 3, w - 3, 21), color: CLASSIC.titleStart },
        ...fade,
        ...titleButton(48, 'min'),
        ...titleButton(62, 'max'),
        ...titleButton(78, 'close'),
      ],
    },
  }
}

// A sunken field: dark on the top and left, light on the bottom and right.
function sunkenField(face: Hex): Fill {
  return {
    vector: {
      viewBox: 16,
      slice: 4,
      paths: [
        { d: rect(0, 0, 16, 16), color: CLASSIC.edgeHighlight },
        { d: rect(0, 0, 15, 15), color: CLASSIC.edgeShadow },
        { d: rect(1, 1, 15, 15), color: CLASSIC.edgeLight },
        { d: rect(1, 1, 14, 14), color: CLASSIC.edgeDark },
        { d: rect(2, 2, 14, 14), color: face },
      ],
    },
  }
}

// A command-prompt box: a raised silver rim around a black screen.
function promptBox(): Fill {
  return {
    vector: {
      viewBox: 16,
      slice: 5,
      paths: [...raised(16, 16), { d: rect(3, 3, 13, 13), color: CLASSIC.prompt }],
    },
  }
}

// A DOS box-drawing frame (╔══╗) that stretches to fit any message.
function doubleFrame(fill: Hex, line: Hex): Fill {
  return {
    vector: {
      viewBox: 24,
      slice: 8,
      paths: [
        { d: rect(0, 0, 24, 24), color: fill },
        { d: 'M2.5 2.5H21.5V21.5H2.5Z', strokeWidth: 1, color: line },
        { d: 'M5.5 5.5H18.5V18.5H5.5Z', strokeWidth: 1, color: line },
      ],
    },
  }
}

// ── Message styles ───────────────────────────────────────────────────────────

const CLASSIC_STYLE: ThemeStyle = {
  Text: { fontFamily: ['mono'], fontSize: TEXT_SIZE, lineHeight: LINE_HEIGHT },
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', color: 'text-accent' },
  UserMessage: {
    color: CLASSIC.text,
    backgroundColor: CLASSIC.field,
    fill: sunkenField(CLASSIC.field),
    padding: 12,
  },
  AssistantMessage: {
    color: CLASSIC.text,
    backgroundColor: CLASSIC.face,
    fill: classicWindow(),
    paddingTop: 32,
    paddingX: 14,
    paddingBottom: 14,
  },
  ToolUse: {
    fontFamily: ['mono'],
    color: CLASSIC.promptText,
    backgroundColor: CLASSIC.prompt,
    fill: promptBox(),
    paddingX: 10,
    paddingY: 6,
  },
}

const HARD_SHADOW = { x: 6, y: 6, blur: 0, color: DOS.shadow } as const

const DOS_STYLE: ThemeStyle = {
  Text: { fontFamily: ['mono'], fontSize: TEXT_SIZE, lineHeight: LINE_HEIGHT },
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', color: 'text-accent', letterSpacing: 1 },
  UserMessage: {
    color: 'text-primary',
    backgroundColor: DOS.userWindow,
    fill: doubleFrame(DOS.userWindow, DOS.frame),
    padding: 16,
    shadow: HARD_SHADOW,
  },
  AssistantMessage: {
    backgroundColor: DOS.replyWindow,
    borderColor: DOS.replyFrame,
    borderWidth: 1,
    radius: 0,
    padding: 14,
    shadow: HARD_SHADOW,
  },
  ToolUse: {
    fontFamily: ['mono'],
    color: 'text-secondary',
    backgroundColor: DOS.toolRow,
    borderColor: DOS.toolFrame,
    borderWidth: 1,
    radius: 0,
    paddingX: 8,
  },
}

const AMBER_STYLE: ThemeStyle = {
  Text: { fontFamily: ['code'], fontSize: TEXT_SIZE, lineHeight: LINE_HEIGHT },
  Heading: { fontFamily: ['code'], fontWeight: 'bold', color: 'text-accent', letterSpacing: 0.5 },
  UserMessage: {
    color: 'text-primary',
    backgroundColor: 'surface-2',
    borderColor: 'border-accent',
    borderWidth: 1,
    radius: 3,
  },
  ToolUse: { fontFamily: ['code'], radius: 3 },
}

// ── Sound: PC-speaker beeps, a faint fan hum and the odd disk tick ───────────

const beep = (notes: string[], step: number, release = 0.06) => ({
  layers: [
    {
      wave: 'square' as const,
      notes,
      step,
      gain: 0.12,
      attack: 0.002,
      release,
      filter: { type: 'lowpass' as const, hz: 2800 },
    },
  ],
})

const PC_SOUND: ThemeSound = {
  ambience: {
    layers: [
      { wave: 'brown', drone: true, gain: 0.1, filter: { type: 'lowpass', hz: 380 } },
      {
        wave: 'crackle',
        scatter: 0.25,
        gain: 0.05,
        release: 0.04,
        filter: { type: 'bandpass', hz: 1800 },
      },
    ],
  },
  cues: {
    send: beep(['A5'], 0),
    tool: {
      layers: [
        { wave: 'white', gain: 0.06, attack: 0.002, release: 0.02, filter: { type: 'bandpass', hz: 2000 } },
      ],
    },
    done: beep(['C6', 'E6', 'G6'], 0.06),
    ask: beep(['G5', 'G5'], 0.15),
    error: beep(['E4', 'C4'], 0.12, 0.12),
    compact: beep(['G6', 'E6', 'C6'], 0.05),
    click: { layers: [{ wave: 'square', notes: ['C5', 'E5', 'G5', 'C6'], gain: 0.1, release: 0.04 }] },
  },
}

// ── Backdrops: a CRT screen with scanlines, a slow refresh band and curved
// glass at the edges. Held still, the band rests off screen. ────────────────

function crtScene(ground: string, extras: string, scan: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<defs>
<pattern id="scan" width="8" height="4" patternUnits="userSpaceOnUse">
<rect width="8" height="2" fill="#000000" fill-opacity="${scan}"/>
</pattern>
<linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>
<stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.045"/>
<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
</linearGradient>
<radialGradient id="curve" cx="0.5" cy="0.5" r="0.75">
<stop offset="0.55" stop-color="#000000" stop-opacity="0"/>
<stop offset="1" stop-color="#000000" stop-opacity="0.45"/>
</radialGradient>
</defs>
<style>
.band { animation: roll 12s linear infinite; }
@keyframes roll { from { transform: translateY(0px); } to { transform: translateY(1300px); } }
.cursor { animation: blink 1.2s steps(1) infinite; }
@keyframes blink { 50% { opacity: 0; } }
</style>
${ground}
<rect class="band" y="-300" width="1600" height="300" fill="url(#band)"/>
<rect width="1600" height="1000" fill="url(#scan)"/>
<rect width="1600" height="1000" fill="url(#curve)"/>
${extras}
</svg>`
}

// Three desktop icons down the right edge: a computer, a folder, a bin.
const DESKTOP_ICONS = `<!-- desktop icons, pinned to the top right -->
<svg width="1600" height="1000" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMin meet">
<g transform="translate(1516 120) scale(1.5)" stroke="#2A2A2A" stroke-width="1">
<rect x="2" y="2" width="28" height="20" fill="#D8D4CC"/>
<rect x="5" y="5" width="22" height="14" fill="#0B2F5E" stroke="none"/>
<rect x="6" y="6" width="8" height="3" fill="#3F7FC0" stroke="none"/>
<rect x="12" y="22" width="8" height="3" fill="#A9A59D"/>
<rect x="6" y="25" width="20" height="4" fill="#D8D4CC"/>
</g>
<g transform="translate(1516 210) scale(1.5)" stroke="#6E5512" stroke-width="1">
<path d="M2 8H12L15 5H30V27H2Z" fill="#D9B43C"/>
<rect x="2" y="11" width="28" height="16" fill="#F2D466"/>
</g>
<g transform="translate(1516 300) scale(1.5)" stroke="#2A2A2A" stroke-width="1">
<rect x="13" y="2" width="6" height="3" fill="#C8C8C8"/>
<rect x="7" y="5" width="18" height="3" fill="#C8C8C8"/>
<path d="M8 8H24L22 29H10Z" fill="#E4E4E4"/>
<path d="M13 11V26M16 11V26M19 11V26" fill="none" stroke="#7A7A7A"/>
</g>
</svg>`

const DOS_DESKTOP = `<defs>
<pattern id="dither" width="4" height="4" patternUnits="userSpaceOnUse">
<rect width="4" height="4" fill="${DOS.background}"/>
<rect width="2" height="2" fill="${DOS.ditherDot}"/>
<rect x="2" y="2" width="2" height="2" fill="${DOS.ditherDot}"/>
</pattern>
</defs>
<rect width="1600" height="1000" fill="url(#dither)"/>`

const DOS_CURSOR = `<!-- the prompt and cursor, pinned to the bottom right corner -->
<svg width="1600" height="1000" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMax meet">
<g fill="${DOS.cursor}" fill-opacity="0.55">
<rect x="1500" y="930" width="4" height="4"/>
<rect x="1504" y="934" width="4" height="4"/>
<rect x="1508" y="938" width="4" height="4"/>
<rect x="1504" y="942" width="4" height="4"/>
<rect x="1500" y="946" width="4" height="4"/>
<rect class="cursor" x="1520" y="946" width="16" height="4"/>
</g>
</svg>`

const SCENES: Record<string, { svg: string; alt: string }> = {
  desk: {
    svg: crtScene(`<rect width="1600" height="1000" fill="${CLASSIC.desktop}"/>`, DESKTOP_ICONS, 0.1),
    alt: 'A late-90s desktop on a CRT: teal, with a computer, a folder and a bin, under faint scanlines',
  },
  crt: {
    svg: crtScene(DOS_DESKTOP, DOS_CURSOR, 0.16),
    alt: 'A 90s CRT screen: a dithered blue desktop, faint scanlines and a blinking cursor',
  },
}

// ── Whole looks, each followed by simpler ones for a build that refuses a part

const LOOKS: Record<Preset, readonly ThemeSetArgs[]> = {
  classic: [
    {
      colors: classicColors.theme,
      style: CLASSIC_STYLE,
      sound: PC_SOUND,
      backdrop: { scene: 'desk', glass: { blur: 0, tint: CLASSIC.face, opacity: 0.94 } },
    },
    {
      colors: classicColors.theme,
      style: CLASSIC_STYLE,
      backdrop: { scene: 'desk', glass: { blur: 0, tint: CLASSIC.face, opacity: 0.94 } },
    },
    { colors: classicColors.theme },
  ],
  dos: [
    {
      colors: dosColors.theme,
      style: DOS_STYLE,
      sound: PC_SOUND,
      backdrop: { scene: 'crt', glass: { blur: 0, tint: DOS.background, opacity: 0.9 } },
    },
    {
      colors: dosColors.theme,
      style: DOS_STYLE,
      backdrop: { scene: 'crt', glass: { blur: 0, tint: DOS.background, opacity: 0.9 } },
    },
    { colors: dosColors.theme },
  ],
  amber: [{ colors: amberColors.theme, style: AMBER_STYLE }, { colors: amberColors.theme }],
}

const PROBLEMS: Record<Preset, string[]> = {
  classic: classicColors.problems,
  dos: dosColors.problems,
  amber: amberColors.problems,
}

// Remembered across reloads and restarts. (Fresh key names, so a look picked
// while trying out earlier versions gives way to the DOS default.)
const OFF_KEY = 'hidden'
const PRESET_KEY = 'look'

async function presetOf($: EngineInterface): Promise<Preset> {
  const stored = await $.store.get(PRESET_KEY)

  return PRESETS.includes(stored as Preset) ? (stored as Preset) : DEFAULT_PRESET
}

async function apply($: EngineInterface, preset: Preset): Promise<ThemeResult> {
  const unpainted = PROBLEMS[preset].find(line => line.startsWith("Desktop won't paint"))

  if (unpainted !== undefined) {
    $.ui.toast(`Retro Terminal: ${unpainted}`)
  }
  let lastError: unknown

  for (const look of LOOKS[preset]) {
    try {
      const set = await $.theme.set(look)

      if (!set.isDrawn) {
        $.ui.status(`Retro Terminal: ${set.reason}`)
      }

      return set
    } catch (error) {
      lastError = error
      $.ui.log(`Retro Terminal: ${String(error)}`)
    }
  }
  throw lastError
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'retro',
      description: 'Retro theme: classic, dos, amber, off, or toggle',
      argumentHint: '[classic|dos|amber|off]',
    })

    if ((await $.store.get(OFF_KEY)) !== true) {
      await apply($, await presetOf($))
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const scene = SCENES[e.props.scene]

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || scene === undefined) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={scene.svg} alt={scene.alt} isInteractive />
  })

  on('command.run', { command: 'retro' }, async ($, e) => {
    const arg = (e.args ?? '').trim().toLowerCase()
    const isOff = (await $.store.get(OFF_KEY)) === true
    const named = ALIASES[arg] ?? PRESETS.find(one => one === arg)

    if (named !== undefined || arg === 'on' || (arg === '' && isOff)) {
      const preset = named ?? (await presetOf($))
      await $.store.set(OFF_KEY, false)
      await $.store.set(PRESET_KEY, preset)
      const set = await apply($, preset)

      return {
        text: set.isDrawn
          ? `Retro ${NAMES[preset]} look is on. \`/retro off\` goes back to the default theme.`
          : `Retro ${NAMES[preset]} look is on, but nothing draws it here: ${set.reason}`,
      }
    }

    if (arg === 'off' || arg === '') {
      await $.store.set(OFF_KEY, true)
      await $.theme.clear()

      return { text: 'Back to the default theme. `/retro` brings the retro look back.' }
    }

    return {
      text: 'Usage: `/retro classic`, `/retro dos`, `/retro amber`, `/retro off`, or `/retro` to toggle.',
    }
  })
}
