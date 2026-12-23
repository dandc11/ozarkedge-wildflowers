import React from 'react'
import { render, screen } from '@testing-library/react'

import PlantName from './PlantName'

describe('PlantName', () => {
  it('leads with the first name and lists the others on an "also" line', () => {
    render(
      <PlantName
        plantName={{
          commonName: ['Trout lily', 'dogtooth violet'],
          botanicalName: ['Penstemon tubaeflorus', 'Penstemon tubiflorus'],
        }}
      />,
    )

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Trout lily')
    expect(screen.getByText('also Dogtooth violet')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Penstemon tubaeflorus')
    expect(screen.getByText('also Penstemon tubiflorus')).toBeInTheDocument()
  })

  it('has no "also" line for a plant with one name', () => {
    render(<PlantName plantName={{ commonName: 'Bloodroot', botanicalName: 'Sanguinaria' }} />)

    expect(screen.queryByText(/^also /)).not.toBeInTheDocument()
  })
})
