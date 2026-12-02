
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { GraphQLError } = require("graphql");

const User = require("../models/User");
const Product = require("../models/Product");

const userFields = "_id name email role createdAt";

const signToken = (user) =>
  jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// Authentication
function requireAuth(user) {
  if (!user) {
    throw new GraphQLError("Authentication required", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }
}

// Admin authorization
function requireAdmin(user) {
  requireAuth(user);

  if (user.role !== "admin") {
    throw new GraphQLError("Administrator access required", {
      extensions: { code: "FORBIDDEN" },
    });
  }
}

// Format user response
function safeUser(user) {
  return {
    ...user,
    id: user._id.toString(),
  };
}

// Authentication cookie
function setAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

const resolvers = {

  // USER FIELD RESOLVERS
  User: {
    id: (parent) => parent._id?.toString() || parent.id,
  },

  // PRODUCT FIELD RESOLVERS
  Product: {
    id: (parent) => parent._id?.toString() || parent.id,

    createdBy: async (product, _, { loaders }) => {
      if (
        product.createdBy &&
        typeof product.createdBy === "object" &&
        product.createdBy.name
      ) {
        return product.createdBy;
      }

      if (!product.createdBy) return null;

      return loaders.userById.load(
        product.createdBy.toString()
      );
    },
  },

  // QUERIES
  Query: {
    me: (_, __, { user }) => user,

    users: async (_, { page = 1, limit = 10 }, { user }) => {
      requireAdmin(user);

      const safeLimit = Math.min(Math.max(limit, 1), 50);
      const safePage = Math.max(page, 1);

      return User.find()
        .select(userFields)
        .sort({ createdAt: -1 })
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit)
        .lean();
    },

    products: async (_, { search, page = 1, limit = 10 }) => {
      const safeLimit = Math.min(Math.max(limit, 1), 50);
      const safePage = Math.max(page, 1);

      const filter = search
        ? { $text: { $search: search } }
        : {};

      const [items, total] = await Promise.all([
        Product.find(filter)
          .select(
            "name description price stock createdBy createdAt updatedAt"
          )
          .populate({
            path: "createdBy",
            select: userFields,
          })
          .sort({ createdAt: -1 })
          .skip((safePage - 1) * safeLimit)
          .limit(safeLimit)
          .lean(),

        Product.countDocuments(filter),
      ]);

      return {
        items,
        total,
        page: safePage,
        pages: Math.ceil(total / safeLimit),
      };
    },

    product: async (_, { id }) => {
      return Product.findById(id)
        .select(
          "name description price stock createdBy createdAt updatedAt"
        )
        .populate({
          path: "createdBy",
          select: userFields,
        })
        .lean();
    },
  },

  // MUTATIONS
  Mutation: {
    register: async (_, { input }, { res }) => {
      const email = input.email.trim().toLowerCase();

      if (input.password.length < 8) {
        throw new GraphQLError(
          "Password must contain at least 8 characters",
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      }

      if (await User.exists({ email })) {
        throw new GraphQLError(
          "Email is already registered",
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      }

      const password = await bcrypt.hash(input.password, 12);

      const user = await User.create({
        name: input.name,
        email,
        password,
      });

      setAuthCookie(res, signToken(user));

      return {
        user: safeUser(user.toObject()),
        message: "Registration successful",
      };
    },

    login: async (_, { input }, { res }) => {
      const user = await User.findOne({
        email: input.email.trim().toLowerCase(),
      }).select("+password");

      const valid =
        user &&
        (await bcrypt.compare(input.password, user.password));

      if (!valid) {
        throw new GraphQLError(
          "Invalid email or password",
          { extensions: { code: "UNAUTHENTICATED" } }
        );
      }

      setAuthCookie(res, signToken(user));

      return {
        user: safeUser(user.toObject()),
        message: "Login successful",
      };
    },

    logout: (_, __, { res }) => {
      res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      });

      return true;
    },

    createProduct: async (_, { input }, { user }) => {
      requireAuth(user);

      if (input.price < 0 || input.stock < 0) {
        throw new GraphQLError(
          "Price and stock cannot be negative",
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      }

      return Product.create({
        ...input,
        createdBy: user._id,
      });
    },

    updateProduct: async (_, { id, input }, { user }) => {
      requireAuth(user);

      const product = await Product.findById(id);

      if (!product) {
        throw new GraphQLError("Product not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      if (
        user.role !== "admin" &&
        String(product.createdBy) !== String(user._id)
      ) {
        throw new GraphQLError(
          "You cannot update this product",
          { extensions: { code: "FORBIDDEN" } }
        );
      }

      Object.assign(product, input);
      await product.save();

      return product;
    },

    deleteProduct: async (_, { id }, { user }) => {
      requireAuth(user);

      const product = await Product.findById(id);

      if (!product) return false;

      if (
        user.role !== "admin" &&
        String(product.createdBy) !== String(user._id)
      ) {
        throw new GraphQLError(
          "You cannot delete this product",
          { extensions: { code: "FORBIDDEN" } }
        );
      }

      await product.deleteOne();

      return true;
    },

    updateUser: async (
      _,
      { id, name, email, role },
      { user }
    ) => {
      requireAuth(user);

      const isSelf = String(user._id) === id;

      if (!isSelf) {
        requireAdmin(user);
      }

      if (role !== undefined && user.role !== "admin") {
        throw new GraphQLError(
          "Only administrators can change roles",
          { extensions: { code: "FORBIDDEN" } }
        );
      }

      const updates = {};

      if (name !== undefined) updates.name = name;
      if (email !== undefined) {
        updates.email = email.trim().toLowerCase();
      }
      if (role !== undefined) updates.role = role;

      const updated = await User.findByIdAndUpdate(
        id,
        updates,
        {
          new: true,
          runValidators: true,
        }
      ).select(userFields);

      if (!updated) {
        throw new GraphQLError("User not found", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      return updated;
    },

    deleteUser: async (_, { id }, { user }) => {
      requireAdmin(user);

      if (String(user._id) === id) {
        throw new GraphQLError(
          "You cannot delete your own administrator account",
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      }

      const deleted = await User.findByIdAndDelete(id);

      return Boolean(deleted);
    },
  },
};

module.exports = { resolvers };
