const PurchasePlan = require("../models/purchaseplan.model");
const Membership = require("../models/membership.model");
const {
  ERRORS,
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");

const createPurchasePlan = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);
    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    const userId = req.decoded.id;
    body.user = userId;

    await PurchasePlan.updateMany(
      { user: userId, expiration: false },
      { $set: { expiration: true, status: "expired" } }
    );

    let membership = new PurchasePlan(body);
    await membership.save();

    const whatsAppNumberE164 = "918320455547";

    const bookingDate = membership.createdAt
      ? new Date(membership.createdAt).toISOString().split("T")[0]
      : "N/A";

    let planTitle = "N/A";
    if (membership.membership) {
      const plan = await Membership.findById(membership.membership).lean();
      if (plan && plan.title) {
        planTitle = plan.title;
      }
    }

    const message = `Hello,
I have just processed a membership booking on your website. Please find the details below:
Plan ID: ${membership._id}
Plan: ${planTitle}
Booking Date: ${bookingDate}
Kindly confirm my booking at your earliest convenience.
Thank you.`;

    const waLink = `https://wa.me/${whatsAppNumberE164}?text=${encodeURIComponent(
      message
    )}`;

    return res.status(200).send({
      success: true,
      message: "PurchasePlan Successfully Saved",
      data: {
        membership,
        waLink,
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

const getPurchasePlan = async (req, res) => {
  try {
    let { page, rowsPerPage, search, startdate, enddate, sortBy, status } =
      req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = {};
    let sort = { createdAt: -1 };
    let projection = {};

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (sortBy) {
      if (sortBy.startsWith("-")) {
        sort = { [sortBy.substring(1)]: -1 };
      } else {
        sort = { [sortBy]: 1 };
      }
    }

    if (startdate || enddate) {
      filter.createdAt = {};
      if (startdate) {
        filter.createdAt.$gte = new Date(startdate);
      }
      if (enddate) {
        let end = new Date(enddate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (status) {
      if (status.includes(",")) {
        filter.status = { $in: status.split(",") };
      } else {
        filter.status = status;
      }
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    const now = new Date();

    const activePlans = await PurchasePlan.find({ expiration: false });

    for (const plan of activePlans) {
      const purchaseDate = new Date(plan.createdAt);
      const expiryDate = new Date(purchaseDate);
      expiryDate.setMonth(expiryDate.getMonth() + 1);

      if (now >= expiryDate) {
        plan.expiration = true;
        plan.status = "expired";
        await plan.save();
      }
    }

    let plans = await PurchasePlan.find(filter, projection, options)
      .populate("membership", "title price discount")
      .populate("user", "firstName lastName phone")
      .sort(sort);

    plans = plans.map((plan) => {
      return {
        ...plan._doc,
        image: plan.image ? `${process.env.AWS_IMAGE_URL}/${plan.image}` : null,
        membershipTitle: plan.membership?.title || null,
        user: plan.user
          ? {
              firstName: plan.user.firstName,
              lastName: plan.user.lastName,
              phone: plan.user.phone,
            }
          : null,
      };
    });

    let total = await PurchasePlan.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: plans,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getPurchasePlanById = async (req, res) => {
  try {
    let id = req.params.id;

    let plan = await PurchasePlan.findById(id);

    if (!plan) {
      return res.status(404).send({
        success: false,
        message: "Purchase not found",
      });
    }

    res.status(200).send({
      success: true,
      data: plan,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updatePurchasePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await PurchasePlan.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "PurchasePlan entry not found with the given ID.",
      });
    }

    await PurchasePlan.findByIdAndUpdate(id, { $set: updates }, { new: true });

    return res.status(200).send({
      success: true,
      message: "PurchasePlan has been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getUserPurchase = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy, status } = req.query;
    let options = paginationHandler(page, rowsPerPage);

    const userId = req.decoded.id;

    let filter = { user: userId };

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from && to) {
      filter = {
        ...filter,
        createdAt: { $gte: new Date(from), $lte: new Date(to) },
      };
    }

    if (status) {
      const statusArray = status.split(",");
      filter = { ...filter, status: { $in: statusArray } };
    }

    let sort = { createdAt: -1 };
    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let plans = await PurchasePlan.find(filter, {}, options)
      .populate({ path: "membership", select: "title" })
      .sort(sort)
      .lean();

    let plansWithMembershipTitle = plans.map((p) => ({
      _id: p._id,
      membership: {
        _id: p.membership?._id,
        title: p.membership?.title,
      },
      planid: p.planid,
      status: p.status,
      active: p.active,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
      screensize: p.screensize || null,
    }));

    let total = await PurchasePlan.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: plansWithMembershipTitle,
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
  createPurchasePlan,
  getPurchasePlan,
  getPurchasePlanById,
  updatePurchasePlan,
  getUserPurchase,
};
