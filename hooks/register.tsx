import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// A dark blue winter night, like Antigravity's dark theme.
const { theme, problems } = makeColors({
  label: 'Snow day',
  only: 'dark',
  roles: { accent: '#4c8dff', danger: '#e0565b', success: '#3fb37a', warning: '#e0a43a', pro: '#9b7bff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b1326',
        'surface-1': '#101a31',
        'surface-2': '#15203a',
        'surface-3': '#1a2642',
        'text-primary': '#eaf0fd',
        'text-secondary': '#bccae6',
        'text-muted': '#97a7c8',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'snow', glass: { blur: 0, tint: '#0b1326', opacity: 0.3 } },
}

// The usage ribbon's warm browns, swapped for the snow night's blues.
const RIBBON_BLUES: Record<string, string> = {
  '#24221c': '#0f1a33',
  '#36332b': '#1f2c4a',
  '#4a463b': '#34446b',
  '#8d8775': '#93a3c4',
  '#e8e2d2': '#eaf0fd',
  '#1c1a16': '#0a1226',
}
const BROWN = new RegExp(Object.keys(RIBBON_BLUES).join('|'), 'gi')

function toBlue(value: unknown): unknown {
  if (typeof value === 'string') {
    return value.replace(BROWN, hex => RIBBON_BLUES[hex.toLowerCase()] ?? hex)
  }
  if (Array.isArray(value)) {
    return value.map(toBlue)
  }
  if (value !== null && typeof value === 'object') {
    const copy: Record<string, unknown> = {}
    for (const [key, inner] of Object.entries(value)) {
      copy[key] = toBlue(inner)
    }
    return copy
  }
  return value
}

export const register: Register = on => {
  // Recolor the usage ribbon's row to match the snow night.
  on('ui.render', { component: 'AbovePrompt', plugin: 'ribbon' }, async ($, e, next) => {
    const tree = await next(e)
    return toBlue(tree) as typeof tree
  })

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)
    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Snow falling on a dark blue night and piling up on the ground, with a snowman next to Biscuit in a green and red beanie" />
  })
}
