const express = require("express");
const router = express.Router();
const User = require("../models/User");
const OTP = require("../models/OTP");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const twilio = require("twilio");

const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// 🟢 إرسال كود OTP
router.post("/send-otp", async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) return res.status(400).json({ message: "رقم الهاتف مطلوب" });

    // إنشاء كود عشوائي 6 أرقام
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // حفظ الكود في الـ DB لمدة 5 دقائق
    const otp = new OTP({
      phone,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });
    await otp.save();

    // إرسال SMS
    await client.messages.create({
      body: `كود التأكيد الخاص بك هو: ${code}`,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: phone,
    });

    res.json({ message: "تم إرسال كود التحقق على هاتفك" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "حدث خطأ أثناء إرسال الكود" });
  }
});

// 🟢 تأكيد OTP وإنشاء الحساب
router.post("/verify-otp", async (req, res) => {
  try {
    const { phone, code, name, password, email } = req.body;

    if (!phone || !code || !name || !password) {
      return res.status(400).json({ message: "جميع البيانات مطلوبة" });
    }

    const otpRecord = await OTP.findOne({ phone, code });
    if (!otpRecord) return res.status(400).json({ message: "الكود غير صحيح" });
    if (otpRecord.expiresAt < new Date()) return res.status(400).json({ message: "انتهت صلاحية الكود" });

    // تشفير الباسورد
    const hashedPassword = await bcrypt.hash(password, 10);

    // إنشاء المستخدم
    const user = new User({
      name,
      phone,
      email: email || null,
      password: hashedPassword,
      freeTrialUsed: false,
    });
    await user.save();

    // حذف الـ OTP بعد الاستخدام
    await OTP.deleteOne({ _id: otpRecord._id });

    // إنشاء JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ message: "تم إنشاء الحساب بنجاح", token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "حدث خطأ أثناء إنشاء الحساب" });
  }
});

module.exports = router;
