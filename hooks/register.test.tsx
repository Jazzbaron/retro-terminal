import type { On, ThemeSetArgs } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

// Nothing sits beneath the mod: these hooks stand for the engine.
function engine(on: On) {
  const sets: ThemeSetArgs[] = []
  let clears = 0
  on('command.register', () => ({ value: { command: 'retro' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    sets.push(e)

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('theme.clear', () => {
    clears += 1

    return { value: { isDrawn: false, reason: 'cleared' } }
  })

  return { sets, clears: () => clears }
}

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

// What the engine stamps on a command the person typed at the prompt.
const TYPED = { origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const

test('the 90s DOS look is set when the session starts, whole', async ($, on) => {
  mock.store(on)
  const seen = engine(on)

  await $.session.start(START)

  expect(seen.sets.length).toBe(1)
  const look = seen.sets[0]
  expect(look?.colors?.label).toBe('Retro 90s DOS')
  expect(look?.style?.Text?.fontFamily).toEqual(['mono'])
  expect(look?.style?.UserMessage).toMatchObject({ fill: { vector: { slice: 8 } } })
  expect(look?.backdrop).toMatchObject({ scene: 'crt' })
  expect(look?.sound?.cues?.done).toBeDefined()
})

test('a look chosen earlier is kept: classic stays classic', async ($, on) => {
  mock.store(on, { look: 'classic' })
  const seen = engine(on)

  await $.session.start(START)

  expect(seen.sets[0]?.colors?.label).toBe('Retro Classic Desktop')
  expect(seen.sets[0]?.backdrop).toMatchObject({ scene: 'desk' })
})

test('a pick stored by an earlier version gives way to the DOS default', async ($, on) => {
  mock.store(on, { preset: 'classic', off: true })
  const seen = engine(on)

  await $.session.start(START)

  expect(seen.sets[0]?.colors?.label).toBe('Retro 90s DOS')
})

test('a build that refuses the sound still gets the rest of the look', async ($, on) => {
  mock.store(on)
  const sets: ThemeSetArgs[] = []
  on('command.register', () => ({ value: { command: 'retro' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    if (e.sound !== undefined) {
      throw new Error('theme.set: sound is not an attribute this build knows')
    }
    sets.push(e)

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })

  await $.session.start(START)

  expect(sets.length).toBe(1)
  expect(sets[0]?.style).toBeDefined()
  expect(sets[0]?.backdrop).toMatchObject({ scene: 'crt' })
})

test('/retro switches presets, turns off, stays off after a restart, and toggles back', async ($, on) => {
  mock.store(on)
  const seen = engine(on)
  await $.session.start(START)

  await $.command.run({ ...TYPED, command: 'retro', args: 'amber' })
  expect(seen.sets.at(-1)?.colors?.label).toBe('Retro Amber')
  expect(seen.sets.at(-1)?.backdrop).toBeUndefined()

  const off = await $.command.run({ ...TYPED, command: 'retro', args: 'off' })
  expect(seen.clears()).toBe(1)
  expect(JSON.stringify(off)).toContain('default theme')

  const before = seen.sets.length
  await $.session.start(START)
  expect(seen.sets.length).toBe(before)

  await $.command.run({ ...TYPED, command: 'retro', args: '' })
  expect(seen.sets.at(-1)?.colors?.label).toBe('Retro Amber')

  await $.command.run({ ...TYPED, command: 'retro', args: 'dos' })
  expect(seen.sets.at(-1)?.colors?.label).toBe('Retro 90s DOS')

  await $.command.run({ ...TYPED, command: 'retro', args: '98' })
  expect(seen.sets.at(-1)?.colors?.label).toBe('Retro Classic Desktop')
})

test('both CRT backdrops draw as an Svg on desktop and mobile', async $ => {
  for (const scene of ['desk', 'crt']) {
    for (const surface of ['desktop', 'mobile'] as const) {
      const ui = await $.ui.mount({
        plugin: 'retro-terminal',
        surface,
        component: 'Backdrop',
        props: { scene, plugin: 'retro-terminal', glass: { blur: 0, opacity: 0.9 } },
      })
      expect(await ui.find({ type: 'Svg' })).toBeDefined()
      await ui.unmount()
    }
  }
})
