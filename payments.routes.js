const express = require("express");
const router = express.Router();
const Payment = require("../models/Payment");
const upload = require("../middlewares/uploadReceipt");
const authUser = require("../middlewares/authUser"); // عندك بالفعل

// إنشاء طلب دفع
router.post(
  "/create",
  authUser,
  upload.single("receipt"),
  async (req, res) => {
    try {
      const { planName, amount, paymentMethod } = req.body;

      if (!req.file) {
        return res.status(400).json({ message: "Receipt image required" });
      }

      const payment = await Payment.create({
        user: req.user._id,
        planName,
        amount,
        paymentMethod,
        receiptImage: `/uploads/receipts/${req.file.filename}`
      });

      res.json({
        ok: true,
        message: "Payment submitted and pending review",
        paymentId: payment._id
      });
    } catch (err) {
      res.status(500).json({ message: "Payment failed" });
    }
  }
);

module.exports = router;
router.post("/create", authUser, upload.single("receipt"), async (req, res) => {
  try {
    console.log("=== NEW PAYMENT REQUEST ===");
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const { planName, amount, paymentMethod } = req.body;

    if (!req.file) return res.status(400).json({ message: "Receipt image required" });

    const payment = await Payment.create({
      user: req.user._id,
      plan: planName || "غير محدد",
      amount: Number(amount) || 0,
      method: paymentMethod || "غير محدد",
      receiptUrl: `/uploads/receipts/${req.file.filename}`,
      name: req.user.name,
      phone: req.user.phone
    });

    console.log("PAYMENT CREATED:", payment);

    res.json({ ok: true, paymentId: payment._id });
  } catch (err) {
    console.error("PAYMENT ERROR:", err);
    res.status(500).json({ message: "Payment failed" });
  }
});
