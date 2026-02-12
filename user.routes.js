const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const OTP = require("../models/OTP");
const authUser = require("../middleware/authUser");
const twilio = require("twilio");

const twilioClient = twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH
);

/* ===================== إرسال OTP ===================== */
router.post("/request-otp", async (req, res) => {
  try {
    const { name, phone, email, password, gym_code } = req.body;
    if (!name || !phone || !password) {
      return res.status(400).json({ ok: false, message: "الرجاء إدخال الاسم، الهاتف وكلمة المرور" });
    }

    const exists = await User.findOne({ phone });
    if (exists) {
      return res.status(400).json({ ok: false, message: "الرقم مسجل بالفعل" });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // حذف أي OTP قديم
    await OTP.deleteMany({ phone });

    // حفظ OTP جديد
    await OTP.create({
      phone,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000) // صلاحية 5 دقائق
    });

    // إرسال OTP على الموبايل الحقيقي
    await twilioClient.messages.create({
      body: `MK7 GYM - كود التحقق: ${code}`,
      from: process.env.TWILIO_PHONE,
      to: phone.startsWith("+") ? phone : `+2${phone}`
    });

    res.json({ ok: true, message: "تم إرسال الكود على الموبايل" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل إرسال الكود" });
  }
});

/* ===================== التحقق وإنشاء حساب ===================== */
router.post("/verify-otp", async (req, res) => {
  try {
    const { name, phone, email, password, gym_code, code } = req.body;
    if (!code) {
      return res.status(400).json({ ok: false, message: "كود التحقق مطلوب" });
    }

    const otp = await OTP.findOne({ phone, code });
    if (!otp || otp.expiresAt < new Date()) {
      return res.status(400).json({ ok: false, message: "الكود غير صحيح أو منتهي" });
    }

    const hashed = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      phone,
      email,
      password: hashed,
      gym_code
    });

    await OTP.deleteMany({ phone });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ ok: true, message: "تم إنشاء الحساب بنجاح", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل إنشاء الحساب" });
  }
});

/* ===================== تسجيل دخول المستخدم ===================== */
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone });
    if (!user) return res.status(400).json({ ok: false, message: "بيانات غير صحيحة" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ ok: false, message: "بيانات غير صحيحة" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ ok: true, message: "تم تسجيل الدخول", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل تسجيل الدخول" });
  }
});

/* ===================== استخدام اليوم المجاني ===================== */
router.post("/trial", authUser, async (req, res) => {
  try {
    const user = req.user;

    if (user.freeTrialUsed) {
      return res.status(400).json({ ok: false, message: "لقد استخدمت اليوم المجاني بالفعل" });
    }

    user.freeTrialUsed = true;
    user.freeTrialDate = new Date();
    await user.save();

    res.json({ ok: true, message: "تم تفعيل اليوم المجاني" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل تفعيل اليوم المجاني" });
  }
});

/* ===================== جلب بيانات المستخدم ===================== */
router.get("/me", authUser, async (req, res) => {
  try {
    const { _id, name, phone, email, gym_code, freeTrialUsed, freeTrialDate } = req.user;
    res.json({ ok: true, user: { _id, name, phone, email, gym_code, freeTrialUsed, freeTrialDate } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل جلب البيانات" });
  }
});
const User = require("../models/User"); // تأكد موجود فوق

router.get("/free-trials", authAdmin, async (req, res) => {
  try {
    const trials = await User.find({ freeTrialUsed: true })
      .select("name phone freeTrialUsed freeTrialDate")
      .lean();
    res.json(trials);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل جلب بيانات اليوم المجاني" });
  }
});
module.exports = router;
