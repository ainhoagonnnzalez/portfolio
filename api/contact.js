// ========================================
// RUTA DEL FORMULARIO DE CONTACTO (Vercel Function)
// ========================================
// Vercel convierte cada archivo de la carpeta /api en una ruta del servidor:
// este archivo responde en https://ainhoagonnnzalez.com/api/contact
//
// Funciona como una ruta de Express (req, res), pero sin app.listen():
// Vercel se encarga de arrancarla cuando llega una petición.

const nodemailer = require("nodemailer");

// El "cartero": sabe con qué cuenta de Gmail enviar los emails.
// Los datos secretos vienen de las variables de entorno de Vercel.
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // contraseña de aplicación de Gmail
  },
});

module.exports = async function handler(req, res) {
  // Solo aceptamos POST (enviar datos). Cualquier otro método → 405
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Método no permitido" });
  }

  try {
    // Vercel ya convierte el JSON del body en un objeto
    const { nombre, email, motivo, mensaje } = req.body || {};

    // Validación: si falta algo obligatorio → 400
    if (!nombre || !email || !motivo || !mensaje) {
      return res.status(400).json({ message: "Faltan campos obligatorios" });
    }

    await transporter.sendMail({
      from: `"Portfolio Ainhoa González" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER, // a quién llega
      replyTo: email, // al pulsar "Responder" en Gmail, se responde a quien escribió
      subject: `Nuevo mensaje del portfolio: ${motivo} - ${nombre}`,
      text: `Nombre: ${nombre}
Email: ${email}
Motivo: ${motivo}

Mensaje:
${mensaje}`,
    });

    return res.status(200).json({ message: "Mensaje enviado correctamente" });
  } catch (error) {
    // El error real solo se ve en los logs de Vercel, no en el navegador
    console.error(error);
    return res.status(500).json({ message: "Error al enviar el mensaje" });
  }
};
