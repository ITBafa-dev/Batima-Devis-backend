const express = require("express");
const router = express.Router();
const db = require("../../db/db");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ======================= STORAGE =======================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = "uploads/";
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + "-" + file.fieldname + ext);
  }
});

// ======================= MULTER FIX =======================
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowedFields = ["logoSignature", "logo"];

    if (!allowedFields.includes(file.fieldname)) {
      return cb(null, false);
    }

    cb(null, true);
  }
});


// ======================= PROFIL =======================
router.post(
  "/",
  upload.fields([
    { name: "logoSignature", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const { fullName, email, phone, newPassword, signature } = req.body;

      const logoSignature = req.files?.logoSignature?.[0]?.filename || null;

      const [rows] = await db.query("SELECT * FROM users WHERE id = 1");
      const user = rows[0];

      await db.query(
        `UPDATE users SET 
          fullName=?,
          phone=?,
          email=?,
          password=?,
          signature=?,
          logoSignature=?
        WHERE id=1`,
        [
          fullName,
          phone,
          email || user.email,
          newPassword || user.password,
          signature,
          logoSignature || user.logoSignature
        ]
      );

      res.json({ success: true, message: "Profil mis à jour ✅" });

    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);


// ======================= ENTREPRISE (PATCH FIX) =======================
router.post(
  "/entreprise",
  upload.fields([
    { name: "logo", maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const {
        companyName,
        companyEmail,
        companyPhone,
        address,
        website,
        certifications,
        ribName,
        iban,
        bic,
        fiscalNumber,
        apeCode
      } = req.body;

      const logo = req.files?.logo?.[0]?.filename || null;

      let parsedCerts = [];
      try {
        parsedCerts = certifications ? JSON.parse(certifications) : [];
      } catch (e) {
        parsedCerts = [];
      }

      const [rows] = await db.query("SELECT * FROM users WHERE id=1");
      const user = rows[0];

      await db.query(
        `UPDATE users SET
          company_name=?,
          company_email=?,
          company_phone=?,
          address=?,
          website=?,
          certifications=?,
          logo=?,
          rib_name=?,
          iban=?,
          bic=?,
          fiscal_number=?,
          ape_code=?
        WHERE id=1`,
        [
          // 🔥 PATCH LOGIC (champ vide = ancienne valeur)
          companyName || user.company_name,
          companyEmail || user.company_email,
          companyPhone || user.company_phone,
          address || user.address,
          website || user.website,

          // certifications inchangé si vide
          JSON.stringify(parsedCerts.length ? parsedCerts : user.certifications),

          // logo si nouveau sinon ancien
          logo || user.logo,

          ribName || user.rib_name,
          iban || user.iban,
          bic || user.bic,
          fiscalNumber || user.fiscal_number,
          apeCode || user.ape_code
        ]
      );

      res.json({ success: true, message: "Entreprise mise à jour (patch) ✅" });

    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);


// ======================= GET USER =======================
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE id=1");
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;