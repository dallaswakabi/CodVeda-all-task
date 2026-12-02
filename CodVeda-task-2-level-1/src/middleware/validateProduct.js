
const Joi = require("joi");

const productSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required(),

  description: Joi.string().trim().max(1000).required(),

  price: Joi.number().min(0).required(),

  stock: Joi.number().integer().min(0).required(),

  category: Joi.string().trim().min(2).max(50).required(),
});

const validateProduct = (req, res, next) => {
  const { error, value } = productSchema.validate(
    req.body,
    {
      abortEarly: false,
      stripUnknown: true,
    }
  );

  if (error) {
    return res.status(400).json({
      success: false,
      errors: error.details.map(
        (detail) => detail.message
      ),
    });
  }

  req.body = value;

  next();
};

module.exports = validateProduct;
