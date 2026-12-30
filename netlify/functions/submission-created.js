exports.handler = async (event) => {
  const { payload } = JSON.parse(event.body);
  if (payload.form_name !== "cita") return { statusCode: 200, body: "skip" };
  const d = payload.data || {};
  const text = (v) => ({ rich_text: v ? [{ text: { content: String(v).slice(0, 1900) } }] : [] });
  const day = d.fecha;
  const [h, m] = String(d.hora || "00:00").split(":");
  const start = `${day}T${String(h).padStart(2, "0")}:${m}:00-06:00`;
  const props = {
    "Clienta": { title: [{ text: { content: d.nombre || "Sin nombre" } }] },
    "Servicio": { select: { name: d.servicio } },
    "Fecha y hora": { date: { start, time_zone: "America/Mexico_City" } },
    "WhatsApp": { phone_number: d.whatsapp || null },
    "Estado de pago": { select: { name: "Por confirmar" } },
    "Acepto términos": { checkbox: !!d.acepto },
    "Notas": text(d.notas),
    "La cita es para otra persona": { checkbox: !!d.para_otra_persona },
    "Nombre de quien recibe el servicio": text(d.otra_nombre),
    "WhatsApp de quien recibe el servicio": { phone_number: d.otra_whatsapp || null },
  };
  if (d.nacimiento) props["Fecha de nacimiento"] = { date: { start: d.nacimiento } };
  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: JSON.stringify({ parent: { database_id: process.env.NOTION_DB_ID }, properties: props }),
  });
  return { statusCode: r.ok ? 200 : 500, body: await r.text() };
};
