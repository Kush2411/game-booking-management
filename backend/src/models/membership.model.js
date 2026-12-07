const mongoose = require("mongoose");

const membershipSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    features: [
      {
        type: String,
        required: false,
      },
    ],
    price: {
      type: String,
      required: true,
    },
    discount: {
      type: String,
      required: false,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Membership", membershipSchema);
