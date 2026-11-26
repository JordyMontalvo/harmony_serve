import lib from "../../../components/lib"
import { getFooter, saveFooter, sanitizeFooter } from "../../../components/footer-config"

const { midd, success, error } = lib

export default async (req, res) => {
  await midd(req, res)

  try {
    if (req.method === "GET") {
      return res.json(success({ footer: await getFooter() }))
    }

    if (req.method === "POST") {
      const { config, error: err } = sanitizeFooter(req.body || {})
      if (err) return res.json(error(err))
      return res.json(success({ footer: await saveFooter(config) }))
    }
  } catch (e) {
    console.error("[API Admin Footer] Error:", e)
    return res.status(500).json({ error: true, msg: "internal error" })
  }
}
