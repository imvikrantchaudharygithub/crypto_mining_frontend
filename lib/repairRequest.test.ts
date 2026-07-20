import { describe, it, expect } from 'vitest'
import {
  emptyRepairForm,
  validateRepairForm,
  buildRepairPayload,
  appendRecentRef,
  readRecentRefs,
  PACKAGE_DEFAULTS,
  RECENT_REFS_KEY,
  type RepairFormState,
} from './repairRequest'

const validForm = (): RepairFormState => ({
  ...emptyRepairForm(),
  name: 'Rahul Menon',
  phone: '9812345670',
  line1: 'B-14, Sector 63',
  city: 'Noida',
  state: 'Uttar Pradesh',
  pincode: '201301',
  shipmentType: 'parts',
  minerModel: 'Antminer S19 Series',
  partType: 'hashboard',
  issue: '0 hashrate on board 2',
  weightKg: '2',
  lengthCm: '10',
  breadthCm: '10',
  heightCm: '10',
})

describe('validateRepairForm', () => {
  it('accepts a valid parts form', () => {
    expect(validateRepairForm(validForm())).toEqual({})
  })
  it('rejects a bad phone', () => {
    expect(validateRepairForm({ ...validForm(), phone: '12345' }).phone).toMatch(/10-digit/)
  })
  it('rejects a bad pincode', () => {
    expect(validateRepairForm({ ...validForm(), pincode: '2013' }).pincode).toMatch(/6-digit/)
  })
  it('rejects a bad optional email but accepts empty email', () => {
    expect(validateRepairForm({ ...validForm(), email: 'nope' }).email).toBeTruthy()
    expect(validateRepairForm({ ...validForm(), email: '' })).toEqual({})
  })
  it('requires partType only for parts shipments', () => {
    expect(validateRepairForm({ ...validForm(), partType: '' }).partType).toBeTruthy()
    expect(validateRepairForm({ ...validForm(), shipmentType: 'whole-machine', partType: '' })).toEqual({})
  })
  it('bounds weight and dimensions', () => {
    expect(validateRepairForm({ ...validForm(), weightKg: '0' }).weightKg).toBeTruthy()
    expect(validateRepairForm({ ...validForm(), weightKg: '101' }).weightKg).toBeTruthy()
    expect(validateRepairForm({ ...validForm(), lengthCm: '200' }).lengthCm).toBeTruthy()
    expect(validateRepairForm({ ...validForm(), heightCm: 'abc' }).heightCm).toBeTruthy()
  })
})

describe('buildRepairPayload', () => {
  it('nests the payload and parses numbers', () => {
    const p = buildRepairPayload(validForm()) as any
    expect(p.contact).toEqual({ name: 'Rahul Menon', phone: '9812345670', email: undefined })
    expect(p.pickupAddress.pincode).toBe('201301')
    expect(p.device).toEqual({
      shipmentType: 'parts',
      minerModel: 'Antminer S19 Series',
      partType: 'hashboard',
      serialNumber: undefined,
      issue: '0 hashrate on board 2',
    })
    expect(p.package).toEqual({ weightKg: 2, lengthCm: 10, breadthCm: 10, heightCm: 10 })
  })
  it('omits partType for whole-machine and keeps serialNumber', () => {
    const p = buildRepairPayload({ ...validForm(), shipmentType: 'whole-machine', partType: 'hashboard', serialNumber: 'XP-1' }) as any
    expect(p.device.partType).toBeUndefined()
    expect(p.device.serialNumber).toBe('XP-1')
  })
})

describe('PACKAGE_DEFAULTS', () => {
  it('matches the spec defaults', () => {
    expect(PACKAGE_DEFAULTS.parts).toEqual({ weightKg: '2', lengthCm: '10', breadthCm: '10', heightCm: '10' })
    expect(PACKAGE_DEFAULTS['whole-machine']).toEqual({ weightKg: '15', lengthCm: '40', breadthCm: '30', heightCm: '20' })
  })
})

describe('recent refs storage', () => {
  const fakeStorage = () => {
    const map = new Map<string, string>()
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => { map.set(k, v) },
    }
  }
  it('appends most-recent-first and dedupes', () => {
    const s = fakeStorage()
    appendRecentRef(s, 'RPR-00001')
    appendRecentRef(s, 'RPR-00002')
    appendRecentRef(s, 'RPR-00001')
    expect(readRecentRefs(s)).toEqual(['RPR-00001', 'RPR-00002'])
  })
  it('caps at 10 entries', () => {
    const s = fakeStorage()
    for (let i = 1; i <= 12; i++) appendRecentRef(s, `RPR-${String(i).padStart(5, '0')}`)
    const refs = readRecentRefs(s)
    expect(refs).toHaveLength(10)
    expect(refs[0]).toBe('RPR-00012')
  })
  it('survives corrupt storage', () => {
    expect(readRecentRefs({ getItem: () => '{not json' })).toEqual([])
  })
  it('uses the namespaced key', () => {
    expect(RECENT_REFS_KEY).toBe('cmm_repair_refs')
  })
})
