/** @jest-environment jsdom */

import React from 'react'

// eslint-disable-next-line import/order
import { render, screen } from '../utils/test-utils'

// Mock ResponsiveImage to avoid next/image complexity in integration scope
jest.mock('../../components/ResponsiveImage', () => ({
  __esModule: true,
  default: ({ alt }) => <div data-testid="responsive-image">IMAGE:{alt}</div>,
}))

import PlantImageCard from '../../components/PlantImageCard'

describe('PlantImageCard Integration', () => {
  it('renders plant name, months, and habitat', () => {
    render(
      <PlantImageCard
        plantName={{
          commonName: ['Wild Bergamot', 'Bee balm'],
          botanicalName: ['Monarda fistulosa'],
        }}
        image={{
          _type: 'image',
          asset: { _ref: 'image-mock-ref-123', _type: 'reference' },
          alt: 'Wild Bergamot',
        }}
        floweringMonths={[5, 6, 12]}
        habitatType={['Grassland/Prairie', 'Savanna']}
      />,
    )

    expect(screen.getByText('Wild Bergamot')).toBeInTheDocument()
    expect(screen.getByText('Monarda fistulosa')).toBeInTheDocument()
    expect(screen.getByText('also Bee balm')).toBeInTheDocument()
    expect(screen.getByText('May–Jun, Dec')).toBeInTheDocument()
    expect(screen.getByText('Prairie · Savanna')).toBeInTheDocument()
    // The card's names are its text, so the photo is decorative
    expect(screen.getByTestId('responsive-image')).toHaveTextContent(/^IMAGE:$/)
  })

  it('keeps the image column when there is no photo', () => {
    const { container } = render(<PlantImageCard plantName={{ commonName: ['Blue star'] }} />)

    expect(screen.queryByTestId('responsive-image')).not.toBeInTheDocument()
    expect(container.querySelector('.img-card-img')).toBeInTheDocument()
  })
})
