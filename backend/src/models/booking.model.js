const mongoose = require("mongoose");
const { STATUS } = require("../utils");
const counterModel = require("./counter.model");

const bookingSchema = mongoose.Schema(
  {
    bookingid: { type: String },
    name: {
      type: String,
      required: false,
    },
    phone: {
      type: String,
      required: false,
    },
    person: {
      type: String,
      required: true,
    },
    startdate: {
      type: String,
      required: false,
    },
    game: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Game",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    payment: {
      type: String,
      require: false,
    },
    price: {
      type: String,
      require: false,
    },
    selected_pc: {
      type: String,
      require: false,
    },
    screensize: {
      type: String,
      require: false,
    },
    refno: {
      type: String,
      require: false,
    },
    slots: [
      {
        starttime: {
          type: String,
          required: false,
        },
        endtime: {
          type: String,
          required: false,
        },
      },
    ],
    active: {
      type: Boolean,
      default: true,
    },
    isadmin: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: STATUS,
      default: "inprocess",
    },
  },
  { timestamps: true }
);

bookingSchema.pre("save", async function (next) {
  try {
    if (this.isNew && !this.bookingid) {
      const counter = await counterModel.findByIdAndUpdate(
        "booking",
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );
      this.bookingid = `B${counter.seq.toString().padStart(10, "0")}`;
    }
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("Booking", bookingSchema);
