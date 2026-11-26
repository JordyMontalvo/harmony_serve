// Configuración del footer (WhatsApp, redes sociales y materiales).
// Se guarda como un único documento en la colección DashboardConfig con id 'footer'.
import db from "./db"

const { DashboardConfig } = db

export const FOOTER_ID = "footer"

export const FOOTER_DEFAULTS = {
  whatsapp: { countryCode: "51", number: "977206522" },
  socials: { fb: "", is: "", yt: "", tk: "" },
  materials: {
    catalog: { pdf: "", icon: "" },
    presentation: { pdf: "", icon: "" },
  },
}

const str = (v) => (typeof v === "string" ? v.trim() : "")
const digits = (v) => String(v == null ? "" : v).replace(/\D/g, "")

function url(v) {
  const s = str(v)
  if (!s) return ""
  return /^https?:\/\//i.test(s) ? s : ""
}

// Normaliza y valida lo que llega del admin. Devuelve { config } o { error }
export function sanitizeFooter(input = {}) {
  const w = input.whatsapp || {}
  const countryCode = digits(w.countryCode)
  const number = digits(w.number)
  if (!countryCode || countryCode.length > 4) return { error: "Código de país inválido" }
  if (number.length < 6 || number.length > 15) return { error: "Número de WhatsApp inválido" }

  const s = input.socials || {}
  const socials = {}
  const names = { fb: "Facebook", is: "Instagram", yt: "YouTube", tk: "TikTok" }
  for (const k of ["fb", "is", "yt", "tk"]) {
    if (str(s[k]) && !url(s[k])) return { error: `El enlace de ${names[k]} debe empezar con http:// o https://` }
    socials[k] = url(s[k])
  }

  const m = input.materials || {}
  const materials = {}
  for (const k of ["catalog", "presentation"]) {
    const item = m[k] || {}
    materials[k] = { pdf: url(item.pdf), icon: url(item.icon) }
  }

  return { config: { whatsapp: { countryCode, number }, socials, materials } }
}

export async function getFooter() {
  const doc = await DashboardConfig.findOne({ id: FOOTER_ID, userId: { $exists: false } })
  const d = FOOTER_DEFAULTS
  if (!doc) return JSON.parse(JSON.stringify(d))
  return {
    whatsapp: { ...d.whatsapp, ...(doc.whatsapp || {}) },
    socials: { ...d.socials, ...(doc.socials || {}) },
    materials: {
      catalog: { ...d.materials.catalog, ...((doc.materials || {}).catalog || {}) },
      presentation: { ...d.materials.presentation, ...((doc.materials || {}).presentation || {}) },
    },
    updatedAt: doc.updatedAt || null,
  }
}

export async function saveFooter(config) {
  const existing = await DashboardConfig.findOne({ id: FOOTER_ID, userId: { $exists: false } })
  const data = { ...config, updatedAt: Date.now() }
  if (existing) await DashboardConfig.update({ _id: existing._id }, data)
  else await DashboardConfig.insert({ id: FOOTER_ID, ...data })
  return getFooter()
}
