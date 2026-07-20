export type ShipmentType = 'parts' | 'whole-machine'

export const MINER_MODELS = [
  'Antminer S19 Series',
  'Antminer S21 Series',
  'Antminer L7',
  'Other ASIC',
]

export const PART_TYPES = [
  { value: 'hashboard', label: 'Hashboard(s)' },
  { value: 'control-board', label: 'Control Board' },
  { value: 'psu', label: 'Power Supply' },
]

export const PACKAGE_DEFAULTS: Record<ShipmentType, { weightKg: string; lengthCm: string; breadthCm: string; heightCm: string }> = {
  parts: { weightKg: '2', lengthCm: '10', breadthCm: '10', heightCm: '10' },
  'whole-machine': { weightKg: '15', lengthCm: '40', breadthCm: '30', heightCm: '20' },
}

export type RepairFormState = {
  name: string; phone: string; email: string;
  line1: string; line2: string; city: string; state: string; pincode: string;
  shipmentType: ShipmentType;
  minerModel: string; partType: string; serialNumber: string; issue: string;
  weightKg: string; lengthCm: string; breadthCm: string; heightCm: string;
  website: string; // honeypot — must stay empty
}

export const emptyRepairForm = (): RepairFormState => ({
  name: '', phone: '', email: '',
  line1: '', line2: '', city: '', state: '', pincode: '',
  shipmentType: 'parts',
  minerModel: MINER_MODELS[0], partType: PART_TYPES[0].value, serialNumber: '', issue: '',
  ...PACKAGE_DEFAULTS.parts,
  website: '',
})

const numIn = (v: string, min: number, max: number): boolean => {
  const n = Number(v)
  return v.trim() !== '' && Number.isFinite(n) && n >= min && n <= max
}

export function validateRepairForm(f: RepairFormState): Partial<Record<keyof RepairFormState, string>> {
  const errors: Partial<Record<keyof RepairFormState, string>> = {}
  if (!f.name.trim()) errors.name = 'Your name is required'
  if (!/^\d{10}$/.test(f.phone.trim())) errors.phone = 'Enter a 10-digit phone number'
  if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) errors.email = 'Enter a valid email or leave it empty'
  if (!f.line1.trim()) errors.line1 = 'Address line 1 is required'
  if (!f.city.trim()) errors.city = 'City is required'
  if (!f.state.trim()) errors.state = 'State is required'
  if (!/^\d{6}$/.test(f.pincode.trim())) errors.pincode = 'Enter a 6-digit pincode'
  if (!f.minerModel) errors.minerModel = 'Pick your miner model'
  if (f.shipmentType === 'parts' && !f.partType) errors.partType = 'Pick the part you are sending'
  if (!f.issue.trim()) errors.issue = 'Describe the issue'
  if (!numIn(f.weightKg, 0.1, 100)) errors.weightKg = 'Weight must be 0.1–100 kg'
  if (!numIn(f.lengthCm, 1, 150)) errors.lengthCm = 'Length must be 1–150 cm'
  if (!numIn(f.breadthCm, 1, 150)) errors.breadthCm = 'Breadth must be 1–150 cm'
  if (!numIn(f.heightCm, 1, 150)) errors.heightCm = 'Height must be 1–150 cm'
  return errors
}

export function buildRepairPayload(f: RepairFormState): object {
  return {
    contact: {
      name: f.name.trim(),
      phone: f.phone.trim(),
      email: f.email.trim() || undefined,
    },
    pickupAddress: {
      line1: f.line1.trim(),
      line2: f.line2.trim() || undefined,
      city: f.city.trim(),
      state: f.state.trim(),
      pincode: f.pincode.trim(),
    },
    device: {
      shipmentType: f.shipmentType,
      minerModel: f.minerModel,
      partType: f.shipmentType === 'parts' ? f.partType : undefined,
      serialNumber: f.serialNumber.trim() || undefined,
      issue: f.issue.trim(),
    },
    package: {
      weightKg: Number(f.weightKg),
      lengthCm: Number(f.lengthCm),
      breadthCm: Number(f.breadthCm),
      heightCm: Number(f.heightCm),
    },
    website: f.website,
  }
}

export const RECENT_REFS_KEY = 'cmm_repair_refs'

export function readRecentRefs(storage: Pick<Storage, 'getItem'>): string[] {
  try {
    const raw = storage.getItem(RECENT_REFS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function appendRecentRef(storage: Pick<Storage, 'getItem' | 'setItem'>, ref: string): string[] {
  const next = [ref, ...readRecentRefs(storage).filter((r) => r !== ref)].slice(0, 10)
  try { storage.setItem(RECENT_REFS_KEY, JSON.stringify(next)) } catch { /* storage full/blocked — non-fatal */ }
  return next
}
