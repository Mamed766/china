const nodemailer = require("nodemailer");

function buildTransport({ host, port, secure, user, pass }) {
  return nodemailer.createTransport({
    host,
    port,
    secure, // 465/25025: true, 2525/587: false
    auth: { user, pass },
    connectionTimeout: 15000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    tls: { servername: host },
    logger: true,
    debug: true,
  });
}

async function trySend(cfg, mail) {
  console.log("[SMTP TRY]", cfg);
  const t = buildTransport(cfg);
  await t.verify(); // burada ilişərsə şəbəkə problemidir
  const info = await t.sendMail(mail);
  console.log("✅ Email sent:", info.messageId);
  return true;
}

module.exports = async function sendMail(to, text, options = {}) {
  const subject = options.subject || "Notification";
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const fromAddress = process.env.SMTP_FROM || user;

  // display name-i ayrıca verək (header düzgün getsin)
  const from = { name: "Global China", address: fromAddress };

  const attempts = [
    {
      host,
      port: Number(process.env.SMTP_PORT || 2525),
      secure: false,
      user,
      pass,
    }, // 2525
    { host, port: 587, secure: false, user, pass }, // STARTTLS
    { host, port: 465, secure: true, user, pass }, // SSL
    { host, port: 25025, secure: true, user, pass }, // TurboSMTP SSL alternativi
  ];

  for (const cfg of attempts) {
    try {
      return await trySend(cfg, { from, to, subject, text });
    } catch (e) {
      console.error(`❌ sendMail ${cfg.port} error:`, e.message);
    }
  }
  return false;
};
