/* eslint-disable import/no-extraneous-dependencies */
import '@testing-library/jest-dom'
import { configure, act, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import 'jest-canvas-mock'
import { queryCache } from 'react-query'

import './__mocks__/i18next'
import './__mocks__/matchMediaMock'
import './__mocks__/react-i18next'

if (typeof window !== 'undefined' && !window.MutationObserver) {
  window.MutationObserver = class MutationObserver {
    constructor(callback) {
      this.callback = callback
    }

    disconnect() {}

    observe() {}

    takeRecords() {
      return []
    }
  }
  global.MutationObserver = window.MutationObserver
}

// Fix JSDOM textarea typing bug where character-by-character events scramble cursor positions
const originalType = userEvent.type
userEvent.type = (element, text, options) => {
  if (element && element.tagName === 'TEXTAREA') {
    fireEvent.focus(element)
    const currentVal = element.value || ''
    const nextVal = currentVal + text
    fireEvent.change(element, { target: { value: nextVal } })
    return Promise.resolve()
  }
  return originalType(element, text, options)
}

// speeds up *ByRole queries a bit, but will need to specify { hidden: false } in some cases
configure({ defaultHidden: true })

jest.setTimeout(10000)

afterEach(() => {
  queryCache.clear()
})

afterEach(() => {
  // eslint-disable-next-line no-underscore-dangle
  if (setTimeout._isMockFunction) {
    act(() => jest.runOnlyPendingTimers())
    jest.useRealTimers()
  }
})
