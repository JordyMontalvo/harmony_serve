import lib from "../../../components/lib"
import { getFooter } from "../../../components/footer-config"

const { midd, success } = lib

// Público (sin sesión): también lo usan las pantallas de login y registro
export default async (req, res) => {
  await midd(req, res)
  try {
    return res.json(success({ footer: await getFooter() }))
  } catch (e) {
    console.error("[API App Footer] Error:", e)
    return res.status(500).json({ error: true, msg: "internal error" })
  }
}
