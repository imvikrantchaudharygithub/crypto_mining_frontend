// Bilingual copy for the Query / ROI wizard. `{rate}` and `{name}` are
// interpolation tokens replaced at render time. `en` and `hi` MUST keep an
// identical key set (enforced by roiFunnelCopy.test.ts).

import type { Lang } from './roiFunnel'

export const COPY = {
  en: {
    tagline: '2026 Price List Available',
    h1: 'Maximize Your Mining',
    h2b: 'ROI with Top Hardware',
    sub: "To ensure we recommend the right machine, let's verify your profitability.",
    selectLang: 'Select Language',
    hiEg: 'e.g. "Aapka rate kya hai?"',
    s1title: 'What is your electricity rate?',
    s1desc: "Mining profitability depends on power costs. Let's check your setup.",
    s1label: 'Current Rate (₹ per Unit)',
    s1help: "What's this?",
    s1helpText: 'The per-unit cost of electricity. E.g. in Delhi the normal rate is ~₹8.50/unit.',
    s1placeholder: 'e.g. 1.50',
    s1btn: 'Check Profitability',
    s15title: 'High Rate Detected!',
    s15desc: 'At ₹{rate}/unit, ROI is lower. Do you have access to agricultural land or solar for cheaper electricity?',
    s15yes: 'Yes, I can arrange cheap/free electricity',
    s15no: 'No, I only have this rate',
    s2title: 'Where should we send the price list?',
    s2name: 'Full Name',
    s2namePh: 'Write your full name',
    s2phone: 'WhatsApp Number',
    s2phonePh: '10-digit number',
    s2btn: 'Unlock Price List',
    back: 'Back',
    s3title: 'Success!',
    s3btn: 'Get Price List on WhatsApp',
    s3fine: 'Opens WhatsApp with your details pre-filled.',
    restart: 'Run again',
    hotTitle: 'High Profitability Potential!',
    hotDesc: 'Your power setup puts you in our VIP tier. Enter your details for the price list.',
    coldTitle: 'High Operational Cost Detected',
    coldDesc: 'At ₹{rate}/unit, standard mining is less profitable. We have specific energy-efficient models — get the list below.',
    hotSub: 'Hi {name}, your setup is perfect. Tap below to message us on WhatsApp and get your price list instantly.',
    coldSub: "Thanks {name}. Tap below to message us on WhatsApp and we'll send machines suited to your power rate.",
  },
  hi: {
    tagline: '2026 Price List Available Hai',
    h1: 'Top Hardware ke saath',
    h2b: 'apna Mining ROI Maximize Karein',
    sub: 'Sahi recommendation ke liye, chaliye pehle aapki mining profitability check karte hain.',
    selectLang: 'Bhasha Chunein',
    hiEg: 'e.g. "Aapka rate kya hai?"',
    s1title: 'Aapka electricity rate kya hai?',
    s1desc: 'Mining ka profit aapke electricity cost par depend karta hai.',
    s1label: 'Current Rate (₹ per Unit)',
    s1help: 'Iska kya matlab hai?',
    s1helpText: 'Yeh aapke area ki bijli ka per-unit charge hai. Example: Delhi mein normal rate lagbhag ₹8.50/unit hai.',
    s1placeholder: 'e.g. 1.50',
    s1btn: 'Profitability Check Karein',
    s15title: 'High Rate Detected!',
    s15desc: '₹{rate}/unit thoda mehenga hai. Kya aapke paas agriculture land ya solar jaisa sasti electricity ka jugaad hai?',
    s15yes: 'Haan, main sasti/free electricity ka jugaad kar sakta hu',
    s15no: 'Nahi, mere paas yahi rate hai',
    s2title: 'Hum price list kahan bhejein?',
    s2name: 'Pura Naam',
    s2namePh: 'Aapka pura naam',
    s2phone: 'WhatsApp Number',
    s2phonePh: '10-digit number',
    s2btn: 'Price List Unlock Karein',
    back: 'Peeche',
    s3title: 'Success!',
    s3btn: 'WhatsApp Par Price List Lein',
    s3fine: 'WhatsApp khulega, details pehle se bhari hui.',
    restart: 'Dobara chalayein',
    hotTitle: 'Bohot Badhiya Profitability Potential!',
    hotDesc: 'Aapke power setup ke hisaab se aap VIP tier mein aate hain. Price list ke liye details dalein.',
    coldTitle: 'High Operational Cost Detect hui hai',
    coldDesc: '₹{rate}/unit par, standard mining thoda kam profitable hai. Par hamare paas energy-efficient models hain. List dekhein.',
    hotSub: 'Hi {name}, aapka setup perfect hai. Niche click karein aur WhatsApp par apna price list turant paayein.',
    coldSub: 'Thanks {name}. Niche click karein aur hum WhatsApp par aapke rate ke hisaab se machines batayenge.',
  },
}

export type Copy = typeof COPY['en']

export function getCopy(lang: Lang): Copy {
  return COPY[lang]
}

/** Replace {rate} / {name} tokens in a copy string. */
export function interpolate(s: string, vars: { rate?: number | string; name?: string }): string {
  return s
    .replace(/\{rate\}/g, String(vars.rate ?? ''))
    .replace(/\{name\}/g, vars.name ?? '')
}
