// One region's own map page (T5.9). Kimia's words stay out of the test.

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { narrationSlot } from '../content/narration.js'
import RegionMapPage from './RegionMapPage.jsx'

afterEach(cleanup)

describe('a region map page (T5.9)', () => {
  it('is titled with the region’s name and leads back to the Map', () => {
    const onBack = vi.fn()
    const { container } = render(<RegionMapPage region={12} onBack={onBack} />)
    expect(screen.getByRole('heading').textContent).toBe(
      narrationSlot('mapRegions.region13') ?? '',
    )
    expect(container.querySelector('.region-map.world-canvas')).not.toBeNull()
    fireEvent.click(screen.getByRole('button'))
    expect(onBack).toHaveBeenCalled()
  })
})
