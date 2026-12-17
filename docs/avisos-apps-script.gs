/**
 * EDUCAbot · Avisos por correo (Google Apps Script)
 * Recibe las novedades de EDUCAbot y las envía solo a CORREO.
 * Guía de instalación: README.md, apartado «Avisos inmediatos por correo».
 */
const CORREO = "samuelcres@gmail.com";
const CLAVE = "PEGA_AQUI_LA_CLAVE"; // la misma que AVISOS_CLAVE en Render
const PANEL = "https://educabot-m8nx.onrender.com/admin";

/** Ejecútala una vez a mano: pide el permiso y envía un correo de prueba. */
function probar() {
  MailApp.sendEmail(CORREO, "EDUCAbot: prueba de avisos", "Los avisos por correo funcionan.\n\n" + PANEL);
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (CLAVE.length < 20 || d.clave !== CLAVE) return responder({ ok: false, error: "clave" });
    const novedades = Array.isArray(d.novedades) ? d.novedades.slice(0, 50) : [];
    if (!novedades.length) return responder({ ok: false, error: "vacio" });
    const total = Number(d.total) || novedades.length;

    const apartados = {};
    novedades.forEach(function (n) {
      const a = String(n.apartado);
      (apartados[a] = apartados[a] || []).push("• " + n.titulo + (n.texto ? "\n  " + n.texto : ""));
    });
    let cuerpo = Object.keys(apartados).map(function (a) {
      return a.toUpperCase() + "\n\n" + apartados[a].join("\n\n");
    }).join("\n\n\n");
    if (total > novedades.length) cuerpo += "\n\n\nY " + (total - novedades.length) + " más en el panel.";

    MailApp.sendEmail(CORREO, "EDUCAbot: novedades (" + total + ")", cuerpo + "\n\n\nPanel: " + PANEL, { name: "EDUCAbot" });
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: "envio" });
  }
}

function responder(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
