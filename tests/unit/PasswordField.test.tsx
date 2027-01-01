/// <reference types="@testing-library/jest-dom" />
import React from 'react'
import { render, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import PasswordField from '../../src/components/PasswordField'

describe('PasswordField', () => {
  it('calls onChange', () => {
    let val = ''
    const { getByPlaceholderText } = render(
      <PasswordField value="" onChange={(v) => (val = v)} />,
    )
    fireEvent.change(
      getByPlaceholderText(
        '请输入访问密码（可选）...',
      ),
      {
        target: { value: 'a' },
      },
    )
    expect(val).toBe('a')
  })
})

it('shows the required label and invalid styling', () => {
  const { getByText, getByPlaceholderText } = render(
    <PasswordField value="wrong" onChange={() => {}} isRequired isInvalid />,
  )
  expect(getByText('密码')).toHaveClass('text-red-500')
  expect(getByPlaceholderText(/请输入访问密码/)).toHaveClass('border-red-500')
})
