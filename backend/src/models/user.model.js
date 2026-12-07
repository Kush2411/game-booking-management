const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { ENUM_ROLES, ENUM_GENDERS } = require("../utils");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: false,
    },
    lastName: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: false,
    },
    password: {
      type: String,
      required: false,
    },
    role: {
      type: String,
      enum: ENUM_ROLES,
    },
    gender: {
      type: String,
      enum: ENUM_GENDERS,
    },
    phone: {
      type: String,
      required: false,
    },
    country: {
      type: String,
      required: false,
    },
    points: {
      type: String,
      required: false,
    },
    comments: {
      type: String,
      required: false,
    },
    active: {
      type: Boolean,
      default: true,
    },
    isadmin: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
  next();
});

// Hash password before update
userSchema.pre("findOneAndUpdate", async function (next) {
  if (this._update.password) {
    const salt = await bcrypt.genSalt(10);
    this._update.password = await bcrypt.hash(this._update.password, salt);
  }
  next();
});

module.exports = mongoose.model("User", userSchema);
