const { razorpay } = require("../helpers/phonepe");
const bookingModel = require("../models/booking.model");
const Game = require("../models/game.model");
const Payment = require("../models/payment.model");
const scheduleModel = require("../models/schedule.model");
const { v4: uuidv4 } = require("uuid");
const {
  MetaInfo,
  StandardCheckoutPayRequest,
  StandardCheckoutClient,
  Env,
} = require("pg-sdk-node");
const {
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");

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

const createGame = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);
    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    let game = new Game(body);
    await game.save();

    let schedules = [];
    if (body.schedule && Array.isArray(body.schedule)) {
      const scheduleData = body.schedule.map((item) => ({
        gameid: game._id,
        day: item.day,
        starttime: item.starttime,
        endtime: item.endtime,
        active: item.active !== undefined ? item.active : true,
      }));

      schedules = await scheduleModel.insertMany(scheduleData);
    }

    return res.status(200).send({
      success: true,
      message: "Game Successfully Saved",
      data: {
        game,
        schedule: schedules,
      },
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getGame = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy, category, status } =
      req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = { active: true };
    let sort = { name: 1 };
    let projection = {};

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from || to) {
      filter = { ...filter, createdAt: getDateRangeQuery(from, to) };
    }

    if (category) {
      const categories = category.split(",").map((c) => c.trim());
      filter = { ...filter, category: { $in: categories } };
    }

    // ✅ Add status filter
    if (status) {
      const statuses = status.split(",").map((s) => s.trim());
      filter = { ...filter, status: { $in: statuses } };
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let games = await Game.find(filter, projection, options)
      .sort(sort)
      .populate("category", "name screen screen_size");

    const gameIds = games.map((g) => g._id);

    const bookings = await bookingModel.find(
      { game: { $in: gameIds } },
      { game: 1, starttime: 1, endtime: 1 }
    );

    const bookingMap = {};
    bookings.forEach((b) => {
      bookingMap[b.game] = { starttime: b.starttime, endtime: b.endtime };
    });

    games = games.map((game) => {
      const imagesWithUrl = (game.images || []).map((img) => ({
        name: img.name,
        path: img.path ? `${img.path}` : null,
      }));

      return {
        ...game._doc,
        images: imagesWithUrl,
        categoryName: game.category?.name || null,
        starttime: bookingMap[game._id]?.starttime || null,
        endtime: bookingMap[game._id]?.endtime || null,
      };
    });

    let total = await Game.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: games,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getGameById = async (req, res) => {
  try {
    let id = req.params.id;

    let game = await Game.findById(id).populate("category", "name");
    if (!game) {
      return res.status(404).send({
        success: false,
        message: "Game not found",
      });
    }

    const imagesWithUrl = (game.images || []).map((img) => ({
      name: img.name,
      path: img.path ? `${img.path}` : null,
    }));

    const schedules = await scheduleModel.find({ gameid: game._id }).sort({
      createdAt: 1,
    });

    const bookings = await bookingModel.find(
      { game: game._id },
      { starttime: 1, endtime: 1 }
    );

    const latestBooking =
      bookings.length > 0 ? bookings[bookings.length - 1] : null;

    const updatedGame = {
      ...game._doc,
      images: imagesWithUrl,
      categoryName: game.category?.name || null,
      schedule: schedules,
      starttime: latestBooking?.starttime || null,
      endtime: latestBooking?.endtime || null,
    };

    res.status(200).send({
      success: true,
      data: updatedGame,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateGame = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await Game.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "Game entry not found with the given ID.",
      });
    }

    const gameFields = { ...updates };
    delete gameFields.schedule;

    await Game.findByIdAndUpdate(id, { $set: gameFields }, { new: true });

    if (updates.schedule && Array.isArray(updates.schedule)) {
      for (let sched of updates.schedule) {
        const { day, starttime, endtime } = sched;

        await scheduleModel.findOneAndUpdate(
          { gameid: id, day },
          { starttime, endtime },
          { new: true, upsert: true }
        );
      }
    }

    return res.status(200).send({
      success: true,
      message: "Game and schedule have been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

// const createGamePayment = async (req, res) => {
//   try {
//     const { gameid, variantid, userid, slot, person } = req.body;

//     if (!gameid) {
//       return res
//         .status(400)
//         .json({ success: false, message: "gameid is required" });
//     }

//     const game = await Game.findById(gameid.trim());
//     if (!game) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Game not found" });
//     }

//     if (!game.active) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Game is inactive" });
//     }

//     let price;
//     if (variantid) {
//       const variant = game.variant.id(variantid.trim());
//       if (!variant) {
//         return res
//           .status(404)
//           .json({ success: false, message: "Variant not found" });
//       }
//       price = variant.priceperhour;
//     } else {
//       price = game.price;
//     }

//     if (!price) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Price not available" });
//     }

//     const options = {
//       amount: parseInt(price) * 100 * slot * person,
//       currency: "INR",
//       receipt: `receipt_${Date.now()}`,
//     };

//     const order = await razorpay.orders.create(options);

//     const payment = new paymentModel({
//       user: userid,
//       gameid: gameid,
//       variantid: variantid || null,
//       slot: slot || null,
//       person: person || null,
//       status: "created",
//       orderid: order.id,
//       receipt: order.receipt,
//       amount: order.amount,
//       amount_pay: 0,
//     });

//     await payment.save();

//     return res.status(200).json({
//       success: true,
//       order,
//       gameid,
//       variantid: variantid || null,
//       slot: slot || null,
//       person: person || null,
//       price,
//     });
//   } catch (err) {
//     console.error("Create Payment Error:", err);
//     return res.status(500).json({ success: false, error: err.message });
//   }
// };

// const verifyPayment = async (req, res) => {
//   try {
//     const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
//       req.body;

//     const body = razorpay_order_id + "|" + razorpay_payment_id;
//     const expectedSignature = crypto
//       .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
//       .update(body.toString())
//       .digest("hex");

//     if (expectedSignature !== razorpay_signature) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid payment signature" });
//     }

//     const payment = await paymentModel.findOne({ orderid: razorpay_order_id });
//     if (!payment) {
//       return res
//         .status(404)
//         .json({ success: false, message: "Payment record not found" });
//     }

//     payment.status = "paid";
//     payment.amount_pay = payment.amount;
//     await payment.save();

//     return res.status(200).json({
//       success: true,
//       message: "Payment verified and updated successfully",
//       payment,
//     });
//   } catch (err) {
//     console.error("Payment Verification Error:", err);
//     return res.status(500).json({ success: false, error: err.message });
//   }
// };

const createGamePayment = async (req, res) => {
  try {
    const { amount, userid, gameid } = req.body;

    if (!userid) return res.status(400).json({ error: "User ID is required" });
    if (!amount || amount <= 0)
      return res.status(400).json({ error: "Invalid amount" });
    if (!gameid) return res.status(400).json({ error: "Game ID is required" });

    const merchantOrderId = uuidv4();
    const redirectUrl = process.env.MERCHANT_REDIRECT_URL;

    const metaInfo = MetaInfo.builder().udf1("game-payment").build();

    const request = StandardCheckoutPayRequest.builder()
      .merchantOrderId(merchantOrderId)
      .amount(amount)
      .redirectUrl(redirectUrl)
      .metaInfo(metaInfo)
      .build();

    const response = await client.pay(request);

    const payment = new Payment({
      user: userid,
      gameid,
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

    res.status(500).json({
      success: false,
      error: "Could not initiate payment",
      details: err.message,
    });
  }
};

const verifyGamePayment = async (req, res) => {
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

    const updatedPayment = await Payment.findOneAndUpdate(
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
  createGame,
  getGame,
  getGameById,
  updateGame,
  createGamePayment,
  verifyGamePayment,
};
