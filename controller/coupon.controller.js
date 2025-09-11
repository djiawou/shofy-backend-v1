const Coupon = require('../model/Coupon');
const dayjs = require('dayjs');
const utc = require('dayjs/plugin/utc');
const mongoose = require('mongoose');
dayjs.extend(utc);

// --- Ajout d'un coupon ---
const addCoupon = async (req, res, next) => {
  try {
    const newCoupon = new Coupon(req.body);
    if (!newCoupon.startTime) {
      newCoupon.startTime = new Date();
    }
    await newCoupon.save();
    res.status(201).json({ success: true, message: 'Coupon added successfully!' });
  } catch (error) {
    next(error);
  }
};

// --- Ajout de plusieurs coupons (remplace tous les existants) ---
const addAllCoupon = async (req, res, next) => {
  try {
    await Coupon.deleteMany();
    await Coupon.insertMany(req.body);
    res.status(200).json({ success: true, message: 'All coupons added successfully!' });
  } catch (error) {
    next(error);
  }
};

// --- Récupérer tous les coupons ---
const getAllCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({}).sort({ _id: -1 });
    res.status(200).json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

// --- Récupérer un coupon par ID (ou tous si id = "all") ---
const getCouponById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === "all") {
      const coupons = await Coupon.find({}).sort({ _id: -1 });
      return res.status(200).json({ success: true, data: coupons });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon ID" });
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    res.status(200).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

// --- Mettre à jour un coupon ---
const updateCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon ID" });
    }

    const coupon = await Coupon.findById(id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    coupon.title = req.body.title ?? coupon.title;
    coupon.couponCode = req.body.couponCode ?? coupon.couponCode;
    coupon.endTime = req.body.endTime ? dayjs(req.body.endTime).utc().toDate() : coupon.endTime;
    coupon.discountPercentage = req.body.discountPercentage ?? coupon.discountPercentage;
    coupon.minimumAmount = req.body.minimumAmount ?? coupon.minimumAmount;
    coupon.productType = req.body.productType ?? coupon.productType;
    coupon.logo = req.body.logo ?? coupon.logo;

    await coupon.save();
    res.status(200).json({ success: true, message: 'Coupon updated successfully!' });
  } catch (error) {
    next(error);
  }
};

// --- Supprimer un coupon ---
const deleteCoupon = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid coupon ID" });
    }

    const coupon = await Coupon.findByIdAndDelete(id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: "Coupon not found" });
    }

    res.status(200).json({ success: true, message: 'Coupon deleted successfully!' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addCoupon,
  addAllCoupon,
  getAllCoupons,
  getCouponById,
  updateCoupon,
  deleteCoupon,
};
