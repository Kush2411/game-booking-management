const mongoose = require("mongoose");
const { STATUS } = require("../utils");
const membershipcounterModel = require("./membershipcounter.model");

const purchasePlanSchema = mongoose.Schema(
  {
    planid: { type: String },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    membership: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      required: true,
    },
    status: {
      type: String,
      enum: STATUS,
      default: "inprocess",
    },
    expiration: {
      type: Boolean,
      default: false,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

purchasePlanSchema.pre("save", async function (next) {
  try {
    if (this.isNew && !this.planid) {
      const counter = await membershipcounterModel.findByIdAndUpdate(
        "purchaseplan",
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );

      this.planid = `M${counter.seq.toString().padStart(10, "0")}`;
    }
    next();
  } catch (err) {
    next(err);
  }
});

module.exports = mongoose.model("PurchasePlan", purchasePlanSchema);
