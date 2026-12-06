const nodemailer = require('nodemailer');
const env = require('../config/env');

const transporte = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

// Sin SMTP configurado, el correo se imprime en la consola (útil en desarrollo)
const enviarCorreo = async ({ para, asunto, texto }) => {
  if (!transporte) {
    console.log(`\n📧 [correo simulado]\nPara: ${para}\nAsunto: ${asunto}\n${texto}\n`);
    return;
  }
  await transporte.sendMail({ from: env.SMTP_FROM, to: para, subject: asunto, text: texto });
};

module.exports = { enviarCorreo };
