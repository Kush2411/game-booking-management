const Booking = require("../models/booking.model");
const Managemembership = require("../models/managemembership.model");
const {
  ERRORS,
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");

const createManageMembership = async (req, res) => {
  try {
    const { body } = req;

    const isValid = objectValidator(body);
    if (!isValid) throw new Error(ERRORS.NULL_FIELD);

    let membership = await Managemembership.findOne({ user: body.user });

    if (membership) {
      body.remaining.forEach((item) => {
        const existing = membership.remaining.find(
          (r) => r.category.toString() === item.category
        );

        if (existing) {
          existing.remaining_hours = Number(item.remaining_hours);
        } else {
          membership.remaining.push({
            category: item.category,
            remaining_hours: Number(item.remaining_hours),
          });
        }
      });

      await membership.save();
      return res.status(200).send({
        success: true,
        message: "Membership updated successfully",
        data: membership,
      });
    } else {
      membership = await Managemembership.create({
        ...body,
        remaining: body.remaining.map((r) => ({
          category: r.category,
          remaining_hours: Number(r.remaining_hours),
        })),
      });

      return res.status(200).send({
        success: true,
        message: "Membership created successfully",
        data: membership,
      });
    }
  } catch (e) {
    console.error("Error Message ::", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getManageMembershipByUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    const manageMembership = await Managemembership.findOne({ user: userId })
      .populate("user")
      .populate("remaining.category");

    const bookings = await Booking.find({ user: userId }).populate({
      path: "game",
      populate: { path: "category" },
    });

    const bookingsWithSlotLength = (bookings || []).map((b) => ({
      ...b.toObject(),
      slotLength: b.slots ? b.slots.length : 0,
    }));

    let membershipResponse;
    let grandTotalHours = 0;

    if (manageMembership) {
      const updatedRemaining = manageMembership.remaining.map((r) => {
        const totalHours = bookingsWithSlotLength
          .filter(
            (bk) =>
              bk.game &&
              bk.game.category &&
              bk.game.category._id.toString() === r.category._id.toString()
          )
          .reduce((acc, bk) => acc + bk.slotLength, 0);

        return {
          ...r.toObject(),
          total_hours: totalHours,
        };
      });

      grandTotalHours = updatedRemaining.reduce(
        (acc, r) => acc + (r.total_hours || 0),
        0
      );

      membershipResponse = {
        ...manageMembership.toObject(),
        remaining: updatedRemaining,
        total_hours: grandTotalHours,
      };
    } else {
      membershipResponse = {
        _id: null,
        user: null,
        membershipType: null,
        startDate: null,
        endDate: null,
        remaining: [],
        total_hours: 0,
        createdAt: null,
        updatedAt: null,
      };
    }

    return res.status(200).json({
      success: true,
      data: {
        total_hours: grandTotalHours,
        manageMembership: membershipResponse,
        bookings: bookingsWithSlotLength,
      },
    });
  } catch (error) {
    console.error("getManageMembershipByUser error:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createManageMembership,
  getManageMembershipByUser,
};
