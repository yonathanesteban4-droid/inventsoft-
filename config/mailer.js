// Envío de correo (Nodemailer). Si no hay SMTP configurado se avisa por consola.
require('dotenv').config();
const nodemailer = require('nodemailer');

const configurado = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

const transporte = configurado
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: Number(process.env.SMTP_PORT || 465) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    })
  : null;

async function enviar({ para, asunto, html }) {
  if (!transporte) throw new Error('SMTP no configurado');
  return transporte.sendMail({ from: `InventSoft <${process.env.SMTP_USER}>`, to: para, subject: asunto, html });
}

module.exports = { enviar, configurado };
