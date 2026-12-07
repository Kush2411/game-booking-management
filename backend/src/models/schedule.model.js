const mongoose = require("mongoose");

const gamescheduleSchema = mongoose.Schema(
  {
    gameid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Game",
      required: true,
    },
    day: {
      type: String,
      required: true,
    },
    starttime: {
      type: String,
      required: false,
    },
    endtime: {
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

module.exports = mongoose.model("Schedule", gamescheduleSchema);
