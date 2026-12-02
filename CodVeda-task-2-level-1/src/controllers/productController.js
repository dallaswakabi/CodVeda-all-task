const Product = require("../models/Product");

// CREATE PRODUCT
exports.createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      stock,
      category,
    } = req.body;

    const product = await Product.create({
      name,
      description,
      price,
      stock,
      category,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

// GET ALL PRODUCTS
exports.getProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const { search, category } = req.query;

    const filter = {};

    // Normal users see their own products.
    // Admins can see all products.
    if (req.user.role !== "admin") {
      filter.createdBy = req.user._id;
    }

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.name = {
        $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Product.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve products",
    });
  }
};

// GET SINGLE PRODUCT
exports.getProductById = async (req, res) => {
  try {
    const filter = {
      _id: req.params.id,
    };

    if (req.user.role !== "admin") {
      filter.createdBy = req.user._id;
    }

    const product = await Product.findOne(filter)
      .populate("createdBy", "name email")
      .lean();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    res.status(500).json({
      message: "Failed to retrieve product",
    });
  }
};


exports.updateProduct = async (req, res) => {
  const { id } = req.params;

  const {
    name,
    category,
    description,
    price,
    stock,
  } = req.body;

  try {
    const product = await Product.findByIdAndUpdate(
      id,
      {
        $set: {
          name,
          category,
          description,
          price,
          stock,
        },
      },
      {
        returnDocument:'after',
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    if (
      error.name === "ValidationError" ||
      error.name === "CastError"
    ) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};


exports.deleteProduct = async (req, res) => {
  try {
    const filter = {
      _id: req.params.id,
    };
    console.log(filter)
    if (req.user.role !== "admin") {
      filter.createdBy = req.user._id;
    }

    const product = await Product.findOneAndDelete(filter);

    if (!product) {
      return res.status(404).json({
        message: "Product not found or access denied",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    res.status(500).json({
      message: "Failed to delete product",
    });
  }
};
