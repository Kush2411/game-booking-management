const mongoose = require("mongoose");

const categorySchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
    },
    cat_person: {
      type: String,
      required: false,
    },
    screen: {
      type: Boolean,
      default: true,
    },
    screen_size: [
      {
        name: {
          type: String,
          required: false,
        },
        total_pc: {
          type: String,
          required: false,
        },
        price: {
          type: String,
          required: false,
        },
        weekend_price: {
          type: String,
          required: false,
        },
        extra_controller_price: {
          type: String,
          required: false,
        },
        extra_weekend_price: {
          type: String,
          required: false,
        },
      },
    ],
    image: {
      type: String,
      required: false,
    },
    status: {
      type: Boolean,
      default: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", categorySchema);
