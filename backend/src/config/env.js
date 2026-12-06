require('dotenv').config();

const entero = (valor, defecto) => Number.parseInt(valor, 10) || defecto;

module.exports = {
  PORT: entero(process.env.PORT, 4000),
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET || 'secreto_de_desarrollo',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  DIAS_ENTRE_ENTREGAS: entero(process.env.DIAS_ENTRE_ENTREGAS, 15),
  DIAS_ALERTA_VENCIMIENTO: entero(process.env.DIAS_ALERTA_VENCIMIENTO, 7),
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_PORT: entero(process.env.SMTP_PORT, 587),
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS,
  SMTP_FROM: process.env.SMTP_FROM || 'Alimenta y Comparte <no-responder@alimentaycomparte.org>',
};
