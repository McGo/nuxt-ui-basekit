import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { mount } from '@vue/test-utils'
import { motionAt } from '../app/utils/motion'
import BaseKitCard from '../app/components/BaseKitCard.vue'

const css = readFileSync('app/assets/css/basekit.css', 'utf8')
afterEach(() => { vi.unstubAllGlobals(); document.head.innerHTML = ''; document.body.innerHTML = '' })

describe('motion levels', () => {
  it('defines every level in the stylesheet', () => {
    for (const level of ['none', 'light', 'enhanced', 'max']) {
      expect(css).toContain(`[data-basekit-motion='${level}']`)
      expect(css).toContain(`--basekit-level: ${level};`)
    }
  })

  it('falls back to the default, and to light when less motion is asked for', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    expect(motionAt()).toEqual({ level: 'enhanced', travel: 1, pace: 1, fade: 1 })
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(motionAt()).toEqual({ level: 'light', travel: 0, pace: 0, fade: 1 })
  })

  it('puts the prop on the element and leaves it out otherwise', () => {
    expect(mount(BaseKitCard, { props: { motion: 'max' } }).attributes('data-basekit-motion')).toBe('max')
    expect(mount(BaseKitCard).attributes('data-basekit-motion')).toBeUndefined()
  })

  // A plain time in a transition would move at every level
  it('ties every duration in the components to a level', () => {
    const offences: string[] = []
    for (const file of readdirSync('app/components', { recursive: true }).map(String).filter(f => f.endsWith('.vue'))) {
      const style = readFileSync(`app/components/${file}`, 'utf8').split(/<style[^>]*>/).slice(1).join('\n').replace(/\/\*[\s\S]*?\*\//g, '')
      for (const [, name, value] of style.matchAll(/\b((?:transition|animation)(?:-duration)?):([^;]+);/g)) {
        const bare = value!.replace(/calc\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/g, m => /--basekit-(pace|fade)/.test(m) ? '' : m)
        if (/\b(?!0m?s)\d*\.?\d+m?s\b|--basekit-motion\b/.test(bare)) offences.push(`${file}: ${name}:${value}`)
      }
    }
    expect(offences).toEqual([])
  })
})
