const express = require("express");
const router = express.Router();

const {
    getProducts,
    addProduct,
    getMyProducts
} = require("../controllers/productController");

const upload = require("../middleware/upload");

const {
    protect,
    sellerOnly
} = require("../middleware/authMiddleware");

// Public route: anyone can view approved products
router.get("/", getProducts);

// Protected route: only logged-in sellers can upload products
router.post(
    "/",
    protect,
    sellerOnly,
    upload.single("image"),
    addProduct
);

// Protected route: only logged-in sellers can view their own products
router.get(
    "/my-products",
    protect,
    sellerOnly,
    getMyProducts
);

module.exports = router;