const bookingslotModel = require("../models/bookingslot.model");
const { ERRORS, objectValidator } = require("../utils");

const createBookingSlot = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);

    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    let bookingslot = new bookingslotModel(body);

    await bookingslot.save();

    return res.status(200).send({
      success: true,
      message: "Booking Slot Successfully Saved",
      data: bookingslot,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateBookingSlot = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await bookingslotModel.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "Booking Slot entry not found with the given ID.",
      });
    }

    await bookingslotModel.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    );

    return res.status(200).send({
      success: true,
      message: "Booking Slot has been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getBookingSlot = async (req, res) => {
  try {
    let filter = { active: true };

    const { startdate, enddate } = req.query;

    if (startdate && enddate) {
      filter.$and = [
        { startdate: { $lte: enddate } },
        { enddate: { $gte: startdate } },
      ];
    } else if (startdate) {
      filter.enddate = { $gte: startdate };
    } else if (enddate) {
      filter.startdate = { $lte: enddate };
    }

    const bookingslot = await bookingslotModel.find(filter);

    const total = await bookingslotModel.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: bookingslot,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getBookingSlotById = async (req, res) => {
  try {
    let id = req.params.id;

    let bookingslot = await bookingslotModel.findById(id);

    if (!bookingslot) {
      return res.status(404).send({
        success: false,
        message: "bookingslotModel not found",
      });
    }

    res.status(200).send({
      success: true,
      data: bookingslot,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

module.exports = {
  createBookingSlot,
  updateBookingSlot,
  getBookingSlot,
  getBookingSlotById,
};
