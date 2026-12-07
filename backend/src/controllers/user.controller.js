const User = require("../models/user.model");
const otpModel = require("../models/otp.model");
const bcrypt = require("bcryptjs");
const {
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");
const bookingModel = require("../models/booking.model");
const categoryModel = require("../models/category.model");
const https = require("https");
const { brevoMailSend } = require("../helpers/email");

const registerUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      role,
      gender,
      phone,
      isadmin,
    } = req.body;

    if (!firstName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, email, and password are required",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    // Build conditions (only for active users)
    const conditions = [];
    if (email) conditions.push({ email });
    if (phone) conditions.push({ phone });

    let existingUser = null;
    if (conditions.length) {
      existingUser = await User.findOne({
        $or: conditions,
        active: true, // ✅ Only check for users where active = true
      });
    }

    if (existingUser) {
      let conflictMessage = "User already exists";
      if (existingUser.email === email)
        conflictMessage = "Email already exists";
      else if (phone && existingUser.phone === phone)
        conflictMessage = "Phone already exists";

      return res.status(400).json({
        success: false,
        message: conflictMessage,
        user: {
          id: existingUser._id,
          firstName: existingUser.firstName,
          lastName: existingUser.lastName,
          email: existingUser.email,
          phone: existingUser.phone,
          role: existingUser.role,
        },
      });
    }

    const newUser = new User({
      firstName,
      lastName,
      email,
      password,
      role,
      gender,
      phone,
      isadmin,
    });

    await newUser.save();

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        gender: newUser.gender,
        isadmin: newUser.isadmin,
      },
    });
  } catch (err) {
    console.error("Register Error:", err.message);
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const userId = req.decoded.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required",
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (err) {
    console.error("Change Password Error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message,
    });
  }
};

const getUsers = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy, isadmin } = req.query;

    const options = paginationHandler(page, rowsPerPage);

    let filter = { active: true };
    let sort = { firstName: 1 };
    const projection = {};

    if (search) {
      filter.phone = getSearchQuery(search);
    }

    if (from || to) {
      filter.createdAt = getDateRangeQuery(from, to);
    }

    if (isadmin !== undefined) {
      filter.isadmin = isadmin === "true";
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    const users = await User.find(filter, projection, options).sort(sort);
    const total = await User.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: users,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getUsersReward = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy } = req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = { active: true };
    let sort = { firstName: 1 };

    if (search) {
      filter = { ...filter, firstName: getSearchQuery(search) };
    }

    if (from || to) {
      filter = { ...filter, createdAt: getDateRangeQuery(from, to) };
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let pipeline = [
      { $match: filter },

      {
        $lookup: {
          from: "managememberships",
          localField: "_id",
          foreignField: "user",
          as: "membership",
        },
      },
      {
        $unwind: {
          path: "$membership",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $lookup: {
          from: "purchaseplans",
          let: { userId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$user", "$$userId"] } } },
            { $match: { status: "confirmed" } },
            {
              $lookup: {
                from: "memberships",
                localField: "membership",
                foreignField: "_id",
                as: "membershipDetails",
              },
            },
            {
              $unwind: {
                path: "$membershipDetails",
                preserveNullAndEmptyArrays: true,
              },
            },
            {
              $addFields: {
                membership: {
                  _id: "$membershipDetails._id",
                  name: "$membershipDetails.title",
                },
              },
            },
            {
              $project: {
                membershipDetails: 0,
                __v: 0,
              },
            },
          ],
          as: "purchasePlan",
        },
      },

      {
        $lookup: {
          from: "bookings",
          localField: "_id",
          foreignField: "user",
          as: "bookings",
        },
      },

      {
        $addFields: {
          confirmedBookings: {
            $filter: {
              input: "$bookings",
              as: "b",
              cond: { $eq: ["$$b.status", "confirmed"] },
            },
          },
        },
      },

      {
        $unwind: {
          path: "$confirmedBookings",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $unwind: {
          path: "$confirmedBookings.slots",
          preserveNullAndEmptyArrays: true,
        },
      },

      {
        $lookup: {
          from: "games",
          localField: "confirmedBookings.game",
          foreignField: "_id",
          as: "gameDetails",
        },
      },
      { $unwind: { path: "$gameDetails", preserveNullAndEmptyArrays: true } },

      {
        $lookup: {
          from: "categories",
          localField: "gameDetails.category",
          foreignField: "_id",
          as: "categoryDetails",
        },
      },
      {
        $unwind: { path: "$categoryDetails", preserveNullAndEmptyArrays: true },
      },

      {
        $addFields: {
          "confirmedBookings.slots.game": {
            _id: "$gameDetails._id",
            name: "$gameDetails.name",
            category: {
              _id: "$categoryDetails._id",
              name: "$categoryDetails.name",
            },
          },
        },
      },

      {
        $group: {
          _id: "$_id",
          firstName: { $first: "$firstName" },
          lastName: { $first: "$lastName" },
          email: { $first: "$email" },
          phone: { $first: "$phone" },
          createdAt: { $first: "$createdAt" },
          points: { $first: "$points" },
          comments: { $first: "$comments" },
          membership: { $first: "$membership" },
          purchasePlan: { $first: { $ifNull: ["$purchasePlan", []] } },

          confirmedBookings: {
            $push: {
              _id: "$confirmedBookings._id",
              slots: "$confirmedBookings.slots",
              points: "$confirmedBookings.points",
              comments: "$confirmedBookings.comments",
              createdAt: "$confirmedBookings.createdAt",
              person: "$confirmedBookings.person",
              status: "$confirmedBookings.status",
              startdate: "$confirmedBookings.startdate",
            },
          },

          total_hours: {
            $sum: {
              $cond: [
                { $ifNull: ["$confirmedBookings.slots._id", false] },
                1,
                0,
              ],
            },
          },

          total_points: { $sum: "$confirmedBookings.points" },
        },
      },

      {
        $addFields: {
          remaining_hours: {
            $reduce: {
              input: { $ifNull: ["$membership.remaining", []] },
              initialValue: 0,
              in: {
                $add: [
                  "$$value",
                  {
                    $convert: {
                      input: "$$this.remaining_hours",
                      to: "double",
                      onError: 0,
                      onNull: 0,
                    },
                  },
                ],
              },
            },
          },
        },
      },

      { $sort: sort },
    ];

    if (!isNaN(options.skip) && options.skip >= 0) {
      pipeline.push({ $skip: options.skip });
    }
    if (!isNaN(options.limit) && options.limit > 0) {
      pipeline.push({ $limit: options.limit });
    }

    let users = await User.aggregate(pipeline);
    let total = await User.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: users,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await User.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "User entry not found with the given ID.",
      });
    }

    await User.findByIdAndUpdate(id, { $set: updates }, { new: true });

    return res.status(200).send({
      success: true,
      message: "User has been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getUserById = async (req, res) => {
  try {
    let id = req.params.id;

    let user = await User.findById(id);

    if (!user) {
      return res.status(404).send({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).send({
      success: true,
      data: user,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getDashboardCount = async (req, res) => {
  try {
    const totalCustomer = await User.countDocuments({
      role: "user",
      active: true,
    });

    const { startdate } = req.query;
    if (!startdate) {
      return res.status(400).send({
        success: false,
        message: "startdate is required",
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    // Bookings count today / yesterday
    const totalBookingToday = await bookingModel.countDocuments({
      startdate: today,
    });

    const totalBookingYesterday = await bookingModel.countDocuments({
      startdate: yesterdayStr,
    });

    // Amount today
    const totalAmountAggToday = await bookingModel.aggregate([
      { $match: { startdate: today } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: { $toDouble: "$price" } },
        },
      },
    ]);
    const totalAmountToday =
      totalAmountAggToday.length > 0 ? totalAmountAggToday[0].totalAmount : 0;

    // Amount yesterday
    const totalAmountAggYesterday = await bookingModel.aggregate([
      { $match: { startdate: yesterdayStr } },
      {
        $group: {
          _id: null,
          totalAmount: { $sum: { $toDouble: "$price" } },
        },
      },
    ]);
    const totalAmountYesterday =
      totalAmountAggYesterday.length > 0
        ? totalAmountAggYesterday[0].totalAmount
        : 0;

    // amount growth (capped to 100)
    let amountGrowth = 0;
    if (totalAmountYesterday > 0) {
      amountGrowth =
        ((totalAmountToday - totalAmountYesterday) / totalAmountYesterday) *
        100;
      if (amountGrowth > 100) amountGrowth = 100;
    } else if (totalAmountYesterday === 0 && totalAmountToday > 0) {
      // if yesterday was 0 and today > 0, set to 100% (capped)
      amountGrowth = 100;
    }

    // booking growth (capped to 100)
    let bookingGrowth = 0;
    if (totalBookingYesterday > 0) {
      bookingGrowth =
        ((totalBookingToday - totalBookingYesterday) / totalBookingYesterday) *
        100;
      if (bookingGrowth > 100) bookingGrowth = 100;
    } else if (totalBookingYesterday === 0 && totalBookingToday > 0) {
      bookingGrowth = 100;
    }

    const categoryRevenue = await categoryModel.aggregate([
      {
        $match: { active: true },
      },
      {
        $lookup: {
          from: "games",
          localField: "_id",
          foreignField: "category",
          as: "games",
        },
      },
      { $unwind: { path: "$games", preserveNullAndEmptyArrays: false } },
      {
        $lookup: {
          from: "bookings",
          let: { gameId: "$games._id", sd: startdate },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [{ $eq: ["$game", "$$gameId"] }],
                },
              },
            },
            {
              $group: {
                _id: null,
                revenue: { $sum: { $toDouble: "$price" } },
              },
            },
          ],
          as: "bookingData",
        },
      },
      {
        $addFields: {
          revenue: {
            $ifNull: [{ $arrayElemAt: ["$bookingData.revenue", 0] }, 0],
          },
        },
      },
      {
        $group: {
          _id: "$_id",
          name: { $first: "$name" },
          totalRevenue: { $sum: "$revenue" },
        },
      },
      { $project: { _id: 1, name: 1, totalRevenue: 1 } },
      { $sort: { name: 1 } },
    ]);

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    const recentTicket = await bookingModel.aggregate([
      { $match: { startdate: today } },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "userData",
        },
      },
      { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "games",
          localField: "game",
          foreignField: "_id",
          as: "gameData",
        },
      },
      { $unwind: { path: "$gameData", preserveNullAndEmptyArrays: true } },

      {
        $addFields: {
          upcomingSlots: {
            $filter: {
              input: "$slots",
              as: "slot",
              cond: {
                $gt: [
                  {
                    $let: {
                      vars: {
                        hours: {
                          $toInt: {
                            $cond: [
                              {
                                $eq: [
                                  { $substr: ["$$slot.endtime", 6, 2] },
                                  "PM",
                                ],
                              },
                              {
                                $add: [
                                  {
                                    $toInt: {
                                      $substr: ["$$slot.endtime", 0, 2],
                                    },
                                  },
                                  12,
                                ],
                              },
                              { $toInt: { $substr: ["$$slot.endtime", 0, 2] } },
                            ],
                          },
                        },
                        minutes: {
                          $toInt: { $substr: ["$$slot.endtime", 3, 2] },
                        },
                      },
                      in: {
                        $add: [{ $multiply: ["$$hours", 60] }, "$$minutes"],
                      },
                    },
                  },
                  currentMinutes,
                ],
              },
            },
          },
        },
      },

      { $match: { upcomingSlots: { $ne: [] } } },

      {
        $group: {
          _id: "$userData._id",
          user: { $first: "$userData" },
          bookings: {
            $push: {
              bookingId: "$bookingid",
              gameName: "$gameData.name",
              price: "$price",
              slots: "$upcomingSlots",
              status: "$status",
              selected_pc: "$selected_pc",
              screensize: "$screensize",
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          userId: "$user._id",
          name: { $concat: ["$user.firstName", " ", "$user.lastName"] },
          email: "$user.email",
          phone: "$user.phone",
          bookings: 1,
          booking_length: { $size: "$bookings" },
        },
      },
    ]);

    res.status(200).send({
      success: true,
      totalCustomer,
      totalAmount: totalAmountToday,
      totalBookingToday,
      totalBookingYesterday,
      amountGrowth: parseFloat(amountGrowth).toFixed(2) + "%",
      bookingGrowth: parseFloat(bookingGrowth).toFixed(2) + "%",
      categoryRevenue,
      recentTicket,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const fetchJson = (url) => {
  return new Promise((resolve, reject) => {
    https
      .get(url, (res) => {
        let data = "";

        res.on("data", (chunk) => {
          data += chunk;
        });

        res.on("end", () => {
          try {
            const jsonData = JSON.parse(data);
            resolve(jsonData);
          } catch (err) {
            reject(new Error("Error parsing JSON: " + err.message));
          }
        });
      })
      .on("error", (err) =>
        reject(new Error("Error fetching JSON: " + err.message))
      );
  });
};

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 60 * 1000); // 1 minute expiry

    const email_payload = {
      name: `${user.firstName} ${user.lastName}`,
      otp,
    };

    // Send email
    await brevoMailSend(
      email,
      "Your OTP for Password Reset",
      "otp-template", // make sure this file exists in src/views
      email_payload
      // null // no mail log id for now
    );

    // Save OTP to database
    const otpRecord = new otpModel({
      email,
      otp,
      expirytime: otpExpiry,
    });
    await otpRecord.save();

    return res.status(200).json({
      success: true,
      message: "An OTP has been sent to your email address.",
    });
  } catch (error) {
    console.error("[sendOtp] Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to send OTP. Please try again later.",
    });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res
        .status(400)
        .json({ success: false, message: "Email and OTP are required" });
    }

    const otpRecord = await otpModel.findOne({ email }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res
        .status(400)
        .json({ success: false, message: "OTP not found or expired" });
    }

    const inputOtp = otp.toString().trim();

    if (otpRecord.otp !== inputOtp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    if (new Date() > otpRecord.expirytime) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    await User.updateOne({ email }, { otpVerified: true });

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, otp } = req.body;

    if (!email || !newPassword || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP, and new password are required",
      });
    }

    const otpRecord = await otpModel.findOne({ email }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new one.",
      });
    }

    if (otpRecord.otp !== otp.trim()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    if (new Date() > otpRecord.expirytime) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findOneAndUpdate({ _id: user._id }, { password: newPassword });

    await otpModel.deleteMany({ email });

    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  changePassword,
  getUsers,
  getUsersReward,
  updateUser,
  getUserById,
  getDashboardCount,
  sendOtp,
  verifyOtp,
  resetPassword,
};
