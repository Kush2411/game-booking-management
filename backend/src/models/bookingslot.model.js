const mongoose = require("mongoose");

const bookingslotSchema = mongoose.Schema(
  {
    starttime: {
      type: String,
      required: true,
    },
    endtime: {
      type: String,
      required: false,
    },
    startdate: {
      type: String,
      required: false,
    },
    enddate: {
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

module.exports = mongoose.model("BookingSlot", bookingslotSchema);
