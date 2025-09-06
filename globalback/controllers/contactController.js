// controllers/contactController.js
const ContactMessage = require("../models/ContactMessage");
const sendMail = require("../utils/sendMail");

// Basit fallback email kontrolü (utils yoksa kullanılır)
function basicIsEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || "").toLowerCase());
}

// POST /api/v1/contact
// Public: iletişim formu oluştur
exports.createContactMessage = async (req, res) => {
  try {
    const {
      fullName = "",
      email = "",
      phone = "",
      subject = "",
      message = "",
    } = req.body || {};

    // trim + uzunluk/format kontrolleri
    const payload = {
      fullName: String(fullName).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || "").trim(),
      subject: String(subject).trim(),
      message: String(message).trim(),
    };

    if (!payload.fullName || payload.fullName.length < 2)
      return res
        .status(400)
        .json({ success: false, message: "Ad Soyad zorunludur." });

    const emailOk = basicIsEmail(payload.email);
    if (!emailOk)
      return res
        .status(400)
        .json({ success: false, message: "Geçerli bir e-posta girin." });

    if (!payload.subject || payload.subject.length < 2)
      return res
        .status(400)
        .json({ success: false, message: "Konu zorunludur." });

    if (!payload.message || payload.message.length < 5)
      return res
        .status(400)
        .json({ success: false, message: "Mesaj en az 5 karakter olmalı." });

    // Basit max uzunluklar (kötüye kullanıma karşı)
    if (payload.fullName.length > 120)
      payload.fullName = payload.fullName.slice(0, 120);
    if (payload.subject.length > 160)
      payload.subject = payload.subject.slice(0, 160);
    if (payload.message.length > 4000)
      payload.message = payload.message.slice(0, 4000);
    if (payload.phone.length > 40) payload.phone = payload.phone.slice(0, 40);

    const saved = await ContactMessage.create(payload);

    // --- Bildirim Maili (best-effort) ---
    // .env:
    // CONTACT_NOTIFY_TO="destek@site.com, admin@site.com"
    // SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS / SMTP_FROM da util içinde kullanılıyor
    try {
      const notifyTo =
        process.env.CONTACT_NOTIFY_TO ||
        process.env.SMTP_FROM ||
        process.env.SMTP_USER;

      if (notifyTo) {
        const adminSubject = `[Contact] ${payload.subject} — ${payload.fullName}`;
        const adminText = [
          "Yeni bir Əlaqə mesajı göndərildi:",
          "",
          `Ad Soyad : ${payload.fullName}`,
          `Email  : ${payload.email}`,
          `Telefon  : ${payload.phone || "-"}`,
          `Mövzu     : ${payload.subject}`,
          "",
          "Mesaj:",
          payload.message,
          "",
          `ID : ${saved._id}`,
          `Tarix    : ${new Date(saved.createdAt || Date.now()).toISOString()}`,
        ].join("\n");

        const ok = await sendMail(notifyTo, adminText, {
          subject: adminSubject,
        });
        if (!ok) {
          console.warn(
            "contactController: notify email gönderilemedi (sendMail=false)."
          );
        }
      } else {
        console.warn(
          "contactController: CONTACT_NOTIFY_TO / SMTP_FROM / SMTP_USER tanımlı değil, mail gönderilmedi."
        );
      }
    } catch (mailErr) {
      console.error("contactController: notify email hata:", mailErr);
      // Mail hata verirse bile, form kaydı başarılı olduğundan 201 döndürmeye devam ediyoruz.
    }
    // --- /Bildirim Maili ---

    return res.status(201).json({
      success: true,
      message: "Mesajınız gönderildi.",
      data: { id: saved._id },
    });
  } catch (err) {
    console.error("createContactMessage error:", err);
    return res.status(500).json({
      success: false,
      message: "Sunucu hatası. Daha sonra tekrar deneyin.",
    });
  }
};

// GET /api/v1/contact
// Admin: mesaj listesi (şimdilik public; admin tarafında auth ekleriz)
exports.getContactMessages = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "" } = req.query || {};

    const p = Math.max(parseInt(page, 10) || 1, 1);
    const l = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 100);

    const q = {};
    if (search) {
      const s = String(search).trim();
      q.$or = [
        { fullName: { $regex: s, $options: "i" } },
        { email: { $regex: s, $options: "i" } },
        { phone: { $regex: s, $options: "i" } },
        { subject: { $regex: s, $options: "i" } },
        { message: { $regex: s, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      ContactMessage.find(q)
        .sort({ createdAt: -1 })
        .skip((p - 1) * l)
        .limit(l)
        .lean(),
      ContactMessage.countDocuments(q),
    ]);

    return res.json({
      success: true,
      data: items,
      pagination: {
        page: p,
        limit: l,
        total,
        pages: Math.ceil(total / l),
      },
    });
  } catch (err) {
    console.error("getContactMessages error:", err);
    return res.status(500).json({ success: false, message: "Sunucu hatası." });
  }
};

// GET /api/v1/contact/:id
// Admin: tek mesaj
exports.getContactMessageById = async (req, res) => {
  try {
    const { id } = req.params || {};
    if (!id)
      return res.status(400).json({ success: false, message: "ID gerekli." });

    const doc = await ContactMessage.findById(id).lean();
    if (!doc)
      return res.status(404).json({ success: false, message: "Bulunamadı." });

    return res.json({ success: true, data: doc });
  } catch (err) {
    console.error("getContactMessageById error:", err);
    return res.status(500).json({ success: false, message: "Sunucu hatası." });
  }
};
