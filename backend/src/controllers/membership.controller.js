const Membership = require("../models/membership.model");
const {
  ERRORS,
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");
const membershippaymentModel = require("../models/membershippayment.model");
const { v4: uuidv4 } = require("uuid");
const {
  MetaInfo,
  StandardCheckoutPayRequest,
  StandardCheckoutClient,
  Env,
} = require("pg-sdk-node");

const clientId = process.env.PHONEPE_CLIENT_ID;
const clientSecret = process.env.PHONEPE_CLIENT_SECRET;
const clientVersion = process.env.PHONEPE_CLIENT_VERSION;

const env =
  process.env.PHONEPE_ENV === "PRODUCTION" ? Env.PRODUCTION : Env.SANDBOX;

// Initialize client
const client = StandardCheckoutClient.getInstance(
  clientId,
  clientSecret,
  clientVersion,
  env
);

const createMembership = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);

    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    let membership = new Membership(body);

    await membership.save();

    return res.status(200).send({
      success: true,
      message: "Membership Successfully Saved",
      data: membership,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getMembership = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy } = req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = { active: true };
    let sort = { title: 1 };
    let projection = {};

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from || to) {
      filter = { ...filter, createdAt: getDateRangeQuery(from, to) };
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let memberships = await Membership.find(filter, projection, options).sort(
      sort
    );
    let total = await Membership.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: memberships,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getMembershipById = async (req, res) => {
  try {
    let id = req.params.id;

    let membership = await Membership.findById(id);

    if (!membership) {
      return res.status(404).send({
        success: false,
        message: "Membership not found",
      });
    }

    res.status(200).send({
      success: true,
      data: membership,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateMembership = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await Membership.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "Membership entry not found with the given ID.",
      });
    }

    await Membership.findByIdAndUpdate(id, { $set: updates }, { new: true });

    return res.status(200).send({
      success: true,
      message: "Membership has been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const createPaymentWithRetry = async (request, retries = 3) => {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await client.pay(request);
    } catch (err) {
      if (err.type === "TooManyRequests" && attempt < retries) {
        const waitTime = 1000 * Math.pow(2, attempt); // exponential backoff: 1s, 2s, 4s
        console.warn(`TooManyRequests, retrying in ${waitTime / 1000}s...`);
        await delay(waitTime);
      } else {
        throw err;
      }
    }
  }
};

const createMembershipPayment = async (req, res) => {
  try {
    const { amount, userid, membershipid } = req.body;

    if (!userid) return res.status(400).json({ error: "User ID is required" });
    if (!amount || amount <= 0)
      return res.status(400).json({ error: "Invalid amount" });
    if (!membershipid)
      return res.status(400).json({ error: "Membership ID is required" });

    const merchantOrderId = uuidv4();
    const redirectUrl = process.env.MEMBERSHIP_MERCHANT_REDIRECT_URL;

    const metaInfo = MetaInfo.builder().udf1("game-payment").build();

    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount)
      .redirectUrl(redirectUrl)
      .metaInfo(metaInfo)
      .build();

    // Use retry logic for 429 errors
    const response = await createPaymentWithRetry(request, 3);

    // Save payment record
    const payment = new membershippaymentModel({
      user: userid,
      membershipid,
      status: "PENDING",
      orderid: merchantOrderId,
      amount,
      amount_pay: 0,
      receipt: null,
    });
    await payment.save();

    res.status(201).json({
      success: true,
      merchantOrderId,
      checkoutUrl: response.redirectUrl,
    });
  } catch (err) {
    console.error("Payment initiation failed:", err);

    if (err.type === "UnauthorizedAccess") {
      return res.status(401).json({
        success: false,
        error: "PhonePe credentials invalid or account not authorized",
        details: err.message,
      });
    }

    if (err.type === "TooManyRequests") {
      return res.status(429).json({
        success: false,
        error: "Too many requests. Please try again after a few seconds.",
        details: err.message,
      });
    }

    res.status(500).json({
      success: false,
      error: "Could not initiate payment",
      details: err.message,
    });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ error: "orderId is required" });

    const response = await client.getOrderStatus(orderId);
    const state = response?.state; // COMPLETED / PENDING / FAILED
    const amount = response?.amount;
    const transactionId = response?.transactionId;

    if (state !== "COMPLETED") {
      return res.json({
        success: false,
        message: `Payment not completed yet. Current state: ${state}`,
      });
    }

    const updatedPayment = await membershippaymentModel.findOneAndUpdate(
      { orderid: orderId },
      {
        $set: {
          status: "COMPLETED",
          amount_pay: amount,
          receipt: transactionId,
          updatedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!updatedPayment)
      return res.status(404).json({ error: "Payment record not found" });

    res.json({
      success: true,
      message: "Payment verified & updated successfully",
      data: updatedPayment,
    });
  } catch (err) {
    console.error("Payment verification failed:", err);
    res
      .status(500)
      .json({ error: "Could not verify payment", details: err.message });
  }
};

module.exports = {
  createMembership,
  getMembership,
  getMembershipById,
  updateMembership,
  createMembershipPayment,
  verifyPayment,
};
