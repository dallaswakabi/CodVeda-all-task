
const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");
const validateProduct = require("../middleware/validateProduct");


const router = express.Router();

// All product routes require authentication

router.post("/create",protect,validateProduct, createProduct);
router.get("/getAll",protect,validateProduct,getProducts);
router.put("/update/:id",protect,validateProduct, updateProduct);
router.delete("/delete/:id",protect,deleteProduct);

module.exports = router;
