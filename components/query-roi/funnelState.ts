// Funnel state machine for the Query / ROI wizard. Pure — no React imports —
// so the reducer stays easy to reason about and could be unit-tested.

import { classify, needsCheapPowerStep, type Lang, type Tier } from '@/lib/roiFunnel'
import type { Dispatch } from 'react'

export type StepId = 'language' | 'rate' | 'cheapPower' | 'details' | 'success'

export interface FunnelState {
  step: StepId
  language: Lang
  rate: number
  isHot: boolean
  canArrangePower: boolean | null
  tier: Tier | ''
  name: string
  phone: string
  submitting: boolean
}

export type Action =
  | { type: 'SELECT_LANGUAGE'; language: Lang }
  | { type: 'SET_RATE'; rate: number }
  | { type: 'ANSWER_CHEAP'; canArrange: boolean }
  | { type: 'SET_FIELD'; field: 'name' | 'phone'; value: string }
  | { type: 'SUBMITTING'; value: boolean }
  | { type: 'GO_SUCCESS' }
  | { type: 'BACK' }
  | { type: 'RESET' }

export interface StepProps {
  state: FunnelState
  dispatch: Dispatch<Action>
}

export const initialFunnelState: FunnelState = {
  step: 'language',
  language: 'en',
  rate: 0,
  isHot: false,
  canArrangePower: null,
  tier: '',
  name: '',
  phone: '',
  submitting: false,
}

export function funnelReducer(state: FunnelState, action: Action): FunnelState {
  switch (action.type) {
    case 'SELECT_LANGUAGE':
      return { ...state, language: action.language, step: 'rate' }

    case 'SET_RATE': {
      const rate = action.rate
      if (needsCheapPowerStep(rate)) {
        // Tier is decided after the cheap-power answer.
        return { ...state, rate, canArrangePower: null, step: 'cheapPower' }
      }
      const c = classify(rate, null)
      return { ...state, rate, tier: c.tier, isHot: c.isHot, step: 'details' }
    }

    case 'ANSWER_CHEAP': {
      const c = classify(state.rate, action.canArrange)
      return { ...state, canArrangePower: action.canArrange, tier: c.tier, isHot: c.isHot, step: 'details' }
    }

    case 'SET_FIELD':
      return { ...state, [action.field]: action.value }

    case 'SUBMITTING':
      return { ...state, submitting: action.value }

    case 'GO_SUCCESS':
      return { ...state, step: 'success' }

    case 'BACK':
      if (state.step === 'details') return { ...state, step: state.rate > 2 ? 'cheapPower' : 'rate' }
      if (state.step === 'cheapPower') return { ...state, step: 'rate' }
      return state

    case 'RESET':
      return { ...initialFunnelState }

    default:
      return state
  }
}

/** Progress indicator position (1..3) for a step; language step shows no bar. */
export function progressIndex(step: StepId): 1 | 2 | 3 {
  if (step === 'details') return 2
  if (step === 'success') return 3
  return 1
}
