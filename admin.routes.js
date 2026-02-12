/**************************************************
 * MK7 GYM - Admin Routes
 * Tech: Node.js + Express + MongoDB
 **************************************************/

const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Admin = require("../models/Admin");
const authAdmin = require("../middleware/authAdmin"); // تأكد إن المسار صحيح
const { Parser } = require("json2csv");

/* ===================== تسجيل دخول الأدمن ===================== */
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ ok: false, message: "الرجاء إدخال اسم المستخدم وكلمة المرور" });
    }

    const admin = await Admin.findOne({ username });
    if (!admin) return res.status(400).json({ ok: false, message: "بيانات الأدمن غلط" });

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(400).json({ ok: false, message: "بيانات الأدمن غلط" });

    const token = jwt.sign({ id: admin._id, role: "admin" }, process.env.JWT_SECRET, { expiresIn: "7d" });

res.cookie("admin_token", token, {
  httpOnly: true,
  sameSite: "lax",
  secure: false // خليها false على localhost
});

res.json({
  ok: true,
  message: "تم تسجيل الدخول",
  redirectTo: "/admin.html"
});
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل تسجيل الدخول" });
  }
});

/* ===================== عرض جميع المستخدمين ===================== */
router.get("/users", authAdmin, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    res.json({ ok: true, users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل جلب المستخدمين" });
  }
});

/* ===================== إحصائيات لوحة التحكم ===================== */
router.get("/stats", authAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayUsers = await User.countDocuments({ createdAt: { $gte: today } });
    const lastUser = await User.findOne().sort({ createdAt: -1 }).lean();

    res.json({ ok: true, totalUsers, todayUsers, lastUser });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل جلب الإحصائيات" });
  }
});

/* ===================== تصدير CSV ===================== */
router.get("/export", authAdmin, async (req, res) => {
  try {
    const users = await User.find().lean();
    if (!users.length) return res.status(400).json({ ok: false, message: "لا يوجد بيانات للتصدير" });

    const fields = ["name", "phone", "email", "gym_code", "createdAt"];
    const parser = new Parser({ fields });
    const csv = parser.parse(users);

    res.header("Content-Type", "text/csv");
    res.attachment("MK7_users.csv");
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل تصدير CSV" });
  }
});

/* ===================== التحويلات ===================== */
const Payment = require("../models/Payment");

router.get("/payments", authAdmin, async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("user", "name phone email")
      .sort({ createdAt: -1 });
    res.json({ ok: true, payments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل جلب التحويلات" });
  }
});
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
    res.json({ ok: true, trials });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "فشل جلب بيانات اليوم المجاني" });
  }
});
module.exports = router;
