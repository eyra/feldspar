import React, { JSX } from 'react'

// Inline icons paint with currentColor, so a Prism Role class sets their color in light and dark.
// Prism's icon-only buttons set no text color, so each icon carries its Role.

export const BackIcon = (): JSX.Element => (
  <svg width='8' height='13' viewBox='0 0 8 13' fill='none' aria-hidden='true' className='text-primary'>
    <path d='M7.41 11.09L2.83 6.5L7.41 1.91L6 0.5L0 6.5L6 12.5L7.41 11.09Z' fill='currentColor' />
  </svg>
)

export const ForwardIcon = (): JSX.Element => (
  <svg width='8' height='13' viewBox='0 0 8 13' fill='none' aria-hidden='true' className='text-primary'>
    <path d='M0.190186 11.34L4.77019 6.75L0.190186 2.16L1.60019 0.75L7.60019 6.75L1.60019 12.75L0.190186 11.34Z' fill='currentColor' />
  </svg>
)

export const UndoIcon = (): JSX.Element => (
  <svg width='24' height='24' viewBox='0 0 24 24' fill='none' aria-hidden='true' className='text-primary'>
    <path d='M4 21H14.087C17.7826 21 21 18.375 21 14C21 9.625 17.7826 7 14.087 7H7.69565' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
    <path d='M10 3L6 7L10 11' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
  </svg>
)

// The lid and its handle were inside strokes drawn through SVG masks; as filled shapes they need
// no element ids, which would repeat once per table row.
export const DeleteIcon = (): JSX.Element => (
  <svg width='24' height='24' viewBox='0 0 24 24' fill='none' aria-hidden='true' className='text-error'>
    <path d='M5.5 7L6.5 21H17.5L18.5 7' stroke='currentColor' strokeWidth='2' />
    <path d='M3 3H21A1 1 0 0 1 22 4V7A1 1 0 0 1 21 8H3A1 1 0 0 1 2 7V4A1 1 0 0 1 3 3ZM4 5V6H20V5Z' fillRule='evenodd' fill='currentColor' />
    <path d='M9 2C9 1.44772 9.44772 1 10 1H14C14.5523 1 15 1.44772 15 2V4H9V2Z' fill='currentColor' />
  </svg>
)
