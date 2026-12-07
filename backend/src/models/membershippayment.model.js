const mongoose = require("mongoose");

const membershipPaymentSchema = mongoose.Schema(
  {
    user: {
      type: String,
      required: true,
    },
    membership: {
      type: String,
      required: false,
    },
    status: {
      type: String,
      required: false,
    },
    orderid: {
      type: String,
      required: false,
    },
    receipt: {
      type: String,
      required: false,
    },
    amount: {
      type: String,
      required: false,
    },
    amount_pay: {
      type: String,
      required: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MembershipPayment", membershipPaymentSchema);
