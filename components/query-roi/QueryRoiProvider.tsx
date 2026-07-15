'use client'

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import QueryRoiModal from './QueryRoiModal'

type QueryRoiContextValue = { isOpen: boolean; open: () => void; close: () => void }

const QueryRoiContext = createContext<QueryRoiContextValue | null>(null)

const MODAL_HASHES = ['#query', '#roi']
const isModalHash = () =>
  typeof window !== 'undefined' && MODAL_HASHES.includes(window.location.hash)

function lockScroll(lock: boolean) {
  if (typeof document !== 'undefined') document.body.style.overflow = lock ? 'hidden' : ''
}

export function QueryRoiProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const open = useCallback(() => {
    setIsOpen(true)
    lockScroll(true)
    if (typeof window !== 'undefined' && !isModalHash()) {
      try {
        window.history.pushState(null, '', '#query')
      } catch {
        /* history blocked (iframe/blob) — ignore */
      }
    }
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    lockScroll(false)
    if (typeof window !== 'undefined' && isModalHash()) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      } catch {
        window.location.hash = ''
      }
    }
  }, [])

  useEffect(() => {
    // Auto-open when the page loads on a #query / #roi deep link.
    if (isModalHash()) {
      setIsOpen(true)
      lockScroll(true)
    }

    // Keep modal state in sync with the URL hash (covers the Back button).
    const onHashChange = () => {
      if (isModalHash()) {
        setIsOpen(true)
        lockScroll(true)
      } else {
        setIsOpen(false)
        lockScroll(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }

    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('keydown', onKeyDown)
      lockScroll(false)
    }
  }, [close])

  return (
    <QueryRoiContext.Provider value={{ isOpen, open, close }}>
      {children}
      <QueryRoiModal />
    </QueryRoiContext.Provider>
  )
}

export function useQueryRoi(): QueryRoiContextValue {
  const ctx = useContext(QueryRoiContext)
  if (!ctx) throw new Error('useQueryRoi must be used within <QueryRoiProvider>')
  return ctx
}
