const Booking = require("../models/booking.model");
const {
  ERRORS,
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");
const User = require("../models/user.model");
const Game = require("../models/game.model");
const Category = require("../models/category.model");
const { countries } = require("country-data");
const BookingSeat = require("../models/bookingseat.model");
const { default: mongoose } = require("mongoose");

const createBooking = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);
    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    let {
      phone,
      name,
      game,
      screensize,
      payment,
      startdate,
      starttime,
      endtime,
      selected_seat,
      slots,
      isadmin,
    } = body;

    if (!phone) throw new Error("Phone number is required");

    let user = await User.findOne({ phone: phone });
    if (!user) {
      user = new User({
        firstName: name,
        phone: phone,
        role: "user",
      });
      await user.save();
    }

    body.user = user._id;

    // 2. Find game and category
    const gameData = await Game.findById(game);
    if (!gameData) throw new Error("Game not found");

    let categoryName = "N/A";
    if (gameData.category) {
      const categoryData = await Category.findById(gameData.category);
      if (categoryData) categoryName = categoryData.name;
    }

    // 3. Handle slots and times
    let slotRange = "";
    if (Array.isArray(slots) && slots.length > 0) {
      const firstSlot = slots[0];
      const lastSlot = slots[slots.length - 1];
      slotRange = `${firstSlot.starttime} - ${lastSlot.endtime}`;
      starttime = firstSlot.starttime;
      endtime = lastSlot.endtime;
    } else {
      slotRange = `${starttime} - ${endtime}`;
    }

    // 4. Check booking conflicts
    const newStart = new Date(`${startdate} ${starttime}`);
    const newEnd = new Date(`${startdate} ${endtime}`);
    const existingBookings = await Booking.find({ game, screensize });

    const conflict = existingBookings.find((b) => {
      const existingStart = new Date(`${b.startdate} ${b.starttime}`);
      const existingEnd = new Date(`${b.startdate} ${b.endtime}`);
      return newStart <= existingEnd && newEnd >= existingStart;
    });

    if (conflict) {
      const conflictStart = conflict.starttime;
      const conflictEnd = conflict.endtime;
      const conflictName = conflict.name || "another user";

      return res.status(400).send({
        success: false,
        message: `This slot is already booked by ${conflictName} from ${conflictStart} to ${conflictEnd}. Please choose a different time.`,
      });
    }

    // 5. Save booking (id auto-generated in pre-save)
    const booking = new Booking({
      ...body,
      screensize,
      starttime,
      endtime,
      status: "inprocess",
    });
    await booking.save();

    // 6. Save seats
    if (Array.isArray(selected_seat) && selected_seat.length > 0) {
      const seatDocs = selected_seat.map((seat) => ({
        game,
        user: user._id,
        seat_no: seat.toString(),
      }));
      await BookingSeat.insertMany(seatDocs);
    }

    // 7. WhatsApp link
    const slotCount = Array.isArray(slots) ? slots.length : 1;

    const whatsAppNumberE164 = "918780529023";
    const message = `Hello,
I have just processed a booking on your website. Please find the details below:
        Booking ID: ${booking.bookingid}
        Name: ${name || "N/A"}
        Game: ${gameData.name}
        Category: ${categoryName}
        Date: ${startdate}
        Time: ${slotCount} hour${slotCount > 1 ? "s" : ""}
        Slot: ${slotRange}
Kindly confirm my booking at your earliest convenience.
Thank you.`;

    const encoded = encodeURIComponent(message);
    const waUrl = `https://wa.me/${whatsAppNumberE164}?text=${encoded}`;

    return res.status(200).send({
      success: true,
      message: "Booking Successfully Saved (status: In Process)",
      data: { booking, whatsappLink: waUrl },
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getBooking = async (req, res) => {
  try {
    let {
      page,
      rowsPerPage,
      search,
      from,
      to,
      sortBy,
      startdate,
      enddate,
      status,
      isadmin,
    } = req.query;

    const options = paginationHandler(page, rowsPerPage);
    const filter = {};
    const isValidDate = (d) => d && !isNaN(new Date(d).getTime());

    if (isValidDate(startdate) || isValidDate(enddate)) {
      filter.startdate = {};
      if (isValidDate(startdate)) {
        filter.startdate.$gte = new Date(startdate);
      }
      if (isValidDate(enddate)) {
        filter.startdate.$lte = new Date(
          new Date(enddate).setHours(23, 59, 59, 999)
        );
      }
    }

    if (isValidDate(startdate) || isValidDate(enddate)) {
      const startStr = startdate
        ? new Date(startdate).toISOString().slice(0, 10)
        : null;
      const endStr = enddate
        ? new Date(enddate).toISOString().slice(0, 10)
        : null;

      filter.startdate = {};
      if (startStr) filter.startdate.$gte = startStr;
      if (endStr) filter.startdate.$lte = endStr;
    }

    if (search) {
      const searchRegex = getSearchQuery(search);
      const isObjectId = mongoose.Types.ObjectId.isValid(search);
      filter.$or = [
        { name: searchRegex },
        ...(isObjectId ? [{ _id: new mongoose.Types.ObjectId(search) }] : []),
      ];
    }

    if (status) {
      filter.status = status.includes(",")
        ? { $in: status.split(",") }
        : status;
    }

    if (isadmin !== undefined) {
      filter.isadmin = isadmin === "true";
    }

    let sort = { startdate: -1, createdAt: -1 };

    if (sortBy) {
      if (sortBy === "startdate") {
        sort = { startdate: -1, createdAt: -1 };
      } else {
        sort = { [sortBy]: 1 };
      }
    }

    // ---- Query ----
    const bookings = await Booking.find(filter, {}, options)
      .populate({ path: "game", select: "name" })
      .sort(sort);

    const bookingsWithScreensize = bookings.map((b) => ({
      ...b.toObject(),
      game: {
        _id: b.game?._id,
        name: b.game?.name,
      },
      screensize: b.screensize ?? null,
    }));

    const total = await Booking.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: bookingsWithScreensize,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({ success: false, message: e.message });
  }
};

const getUserBooking = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy } = req.query;
    let options = paginationHandler(page, rowsPerPage);

    const user = req.decoded.id;

    let filter = { user: user };

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from && to) {
      filter = {
        ...filter,
        createdAt: {
          $gte: new Date(from),
          $lte: new Date(to),
        },
      };
    }

    let sort = { fullName: 1 };
    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let projection = {};

    let bookings = await Booking.find(filter, projection, options)
      .populate({ path: "game", select: "name" })
      .sort(sort);

    let bookingsWithScreensize = bookings.map((b) => {
      let bookingObj = b.toObject();
      return {
        ...bookingObj,
        game: {
          _id: bookingObj.game?._id,
          name: bookingObj.game?.name,
        },
        screensize: bookingObj.screensize || null,
      };
    });

    let total = await Booking.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: bookingsWithScreensize,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getBookingById = async (req, res) => {
  try {
    let id = req.params.id;

    let booking = await Booking.findById(id).populate({
      path: "game",
      select: "name",
    });

    if (!booking) {
      return res.status(404).send({
        success: false,
        message: "Booking not found",
      });
    }

    let bookingWithScreensize = {
      ...booking.toObject(),
      screensize: booking.screensize || null,
    };

    res.status(200).send({
      success: true,
      data: bookingWithScreensize,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await Booking.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "Booking entry not found with the given ID.",
      });
    }

    if (updates.game || updates.screensize) {
      const gameId = updates.game || existingDoc.game;
      const gameData = await Game.findById(gameId);
      if (!gameData) throw new Error("Game not found");
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    );

    return res.status(200).send({
      success: true,
      message: "Booking has been updated successfully!",
      data: updatedBooking,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getCountries = (req, res) => {
  try {
    const countryList = countries.all.map((c) => ({
      name: c.name,
      code: c.alpha2,
      phoneCode: c.countryCallingCodes[0] || "",
    }));

    res.status(200).json({
      success: true,
      data: countryList,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const checkDuplicateSlots = async (req, res) => {
  try {
    const { screensize, startdate, enddate } = req.query;

    if (!startdate || !enddate) {
      return res.status(400).send({
        success: false,
        message: "startdate and enddate are required",
      });
    }

    // ---- Runtime price map ----
    const priceMap = {
      43: {
        extra_weekday_price: 80,
        extra_weekend_price: 100,
        price: 100,
        weekend_price: 120,
      },
      55: {
        extra_weekday_price: 80,
        extra_weekend_price: 80,
        price: 120,
        weekend_price: 120,
      },
      65: {
        extra_weekday_price: 100,
        extra_weekend_price: 100,
        price: 120,
        weekend_price: 120,
      },
    };

    // ---- Normalize screensize & prices ----
    const size = Number(screensize);
    const extraPrices = priceMap[size] || {
      extra_weekday_price: 0,
      extra_weekend_price: 0,
      price: 0,
      weekend_price: 0,
    };

    // ---- Build bookings query ----
    const query = {
      active: true,
      startdate: { $gte: startdate, $lte: enddate },
    };
    if (!isNaN(size) && size !== 0) {
      query.screensize = size;
    }

    const bookings = await Booking.find(query)
      .populate([
        {
          path: "game",
          select: "name category",
          populate: { path: "category", select: "name" },
        },
        { path: "person", select: "name email" },
      ])
      .lean();

    // ✅ Always return priceMap
    if (!bookings.length) {
      return res.status(200).send({
        success: true,
        total: 0,
        data: [],
        pcCountByDate: {},
        pcCount: { 43: 0, 55: 0, 65: 0 },
        priceMap, // <---- added
      });
    }

    // ---- Build all slots ----
    const allSlots = [];
    bookings.forEach((b) => {
      b.slots.forEach((slot) => {
        allSlots.push({
          category: b.game?.category?.name,
          game: b.game?.name,
          screensize: b.screensize,
          date: b.startdate,
          starttime: slot.starttime,
          endtime: slot.endtime,
          selected_pc: b.selected_pc ? Number(b.selected_pc) : 0,
          person: b.person,
          extra_weekday_price: extraPrices.extra_weekday_price,
          extra_weekend_price: extraPrices.extra_weekend_price,
          price: extraPrices.price,
          weekend_price: extraPrices.weekend_price,
          _id: slot._id,
        });
      });
    });

    // ---- PC counts ----
    const pcCountByDate = {};
    const pcCount = { 43: 0, 55: 0, 65: 0 };

    bookings.forEach((b) => {
      const dateKey = new Date(b.startdate).toISOString().split("T")[0];
      if (!pcCountByDate[dateKey]) {
        pcCountByDate[dateKey] = { 43: 0, 55: 0, 65: 0 };
      }
      if (pcCountByDate[dateKey][b.screensize] !== undefined) {
        pcCountByDate[dateKey][b.screensize] += Number(b.selected_pc || 0);
        pcCount[b.screensize] += Number(b.selected_pc || 0);
      }
    });

    // ---- Return early for size 43 or 65 ----
    if (size === 43 || size === 65) {
      return res.status(200).send({
        success: true,
        total: allSlots.length,
        data: allSlots,
        pcCountByDate,
        pcCount,
        priceMap, // <---- include here
      });
    }

    // ---- Group & detect duplicates ----
    const slotGroups = {};
    allSlots.forEach((s) => {
      const key = `${s.date}-${s.starttime}-${s.endtime}`;
      if (!slotGroups[key]) slotGroups[key] = [];
      slotGroups[key].push(s);
    });

    const duplicateSlots = [];
    Object.values(slotGroups).forEach((group) => {
      const hasThreePC = group.some((x) => x.selected_pc >= 3);
      if (group.length >= 3 || hasThreePC) {
        duplicateSlots.push({
          category: group[0].category,
          game: group[0].game,
          screensize: group[0].screensize,
          date: group[0].date,
          extra_weekday_price: extraPrices.extra_weekday_price,
          extra_weekend_price: extraPrices.extra_weekend_price,
          price: extraPrices.price,
          weekend_price: extraPrices.weekend_price,
          slots: group.map((s) => ({
            starttime: s.starttime,
            endtime: s.endtime,
            _id: s._id,
            selected_pc: s.selected_pc,
            person: s.person,
          })),
        });
      }
    });

    res.status(200).send({
      success: true,
      total: duplicateSlots.length,
      data: duplicateSlots,
      pcCountByDate,
      pcCount,
      priceMap, // <---- always returned
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const checkDuplicateSlotsByCategory = async (req, res) => {
  try {
    const { category, startdate, enddate } = req.query;

    if (!category) {
      return res
        .status(400)
        .send({ success: false, message: "category is required" });
    }
    if (!startdate || !enddate) {
      return res.status(400).send({
        success: false,
        message: "startdate and enddate are required",
      });
    }

    const games = await Game.find({ category })
      .select("_id name category")
      .lean();

    if (!games.length) {
      return res
        .status(404)
        .send({ success: false, message: "No games found for this category" });
    }

    const gameIds = games.map((g) => g._id);

    const bookings = await Booking.find({
      active: true,
      game: { $in: gameIds },
      startdate: { $gte: startdate, $lte: enddate },
    })
      .populate({
        path: "game",
        select: "name category",
        populate: { path: "category", select: "name" },
      })
      .lean();

    if (!bookings.length) {
      return res.status(200).send({ success: true, total: 0, data: [] });
    }

    const allSlots = bookings.flatMap((b) =>
      b.slots.map((slot) => ({
        category: b.game.category?.name,
        game: b.game.name,
        gameId: b.game._id,
        date: b.startdate,
        starttime: slot.starttime,
        endtime: slot.endtime,
        person: Number(b.person) || 0,
        _id: slot._id,
      }))
    );

    const slotGroups = {};
    for (const s of allSlots) {
      const key = `${s.gameId}-${s.date}-${s.starttime}-${s.endtime}`;
      if (!slotGroups[key]) slotGroups[key] = [];
      slotGroups[key].push(s);
    }

    const capacity = 6;
    const results = Object.values(slotGroups)
      .map((arr) => {
        const totalPerson = arr.reduce((sum, s) => sum + s.person, 0);
        return {
          category: arr[0].category,
          game: arr[0].game,
          gameId: arr[0].gameId,
          date: arr[0].date,
          total_person: totalPerson,
          slots: arr.map((s) => ({
            starttime: s.starttime,
            endtime: s.endtime,
            _id: s._id,
            person: s.person,
          })),
        };
      })

      .filter((slot) => slot.total_person >= capacity);

    return res.status(200).send({
      success: true,
      total: results.length,
      data: results,
    });
  } catch (e) {
    console.error("❌ [checkDuplicateSlotsByCategory] Error:", e);
    res.status(400).send({ success: false, message: e.message });
  }
};

const getSingleSlotsByCategory = async (req, res) => {
  try {
    const { category, startdate, enddate } = req.query;

    if (!category) {
      return res.status(400).send({
        success: false,
        message: "category is required",
      });
    }

    if (!startdate || !enddate) {
      return res.status(400).send({
        success: false,
        message: "startdate and enddate are required",
      });
    }

    // Get category details including cat_person
    const categoryDoc = await Category.findById(category)
      .select("name cat_person")
      .lean();

    if (!categoryDoc) {
      return res
        .status(404)
        .send({ success: false, message: "Category not found" });
    }

    const catPersonLimit = Number(categoryDoc.cat_person) || 1;

    // Get all games for this category
    const games = await Game.find({ category })
      .select("_id name category")
      .lean();

    if (!games.length) {
      return res
        .status(404)
        .send({ success: false, message: "No games found for this category" });
    }

    const gameIds = games.map((g) => g._id);

    // Get bookings for those games
    const bookings = await Booking.find({
      active: true,
      game: { $in: gameIds },
      startdate: { $gte: startdate, $lte: enddate },
    })
      .populate({
        path: "game",
        select: "name category",
        populate: { path: "category", select: "name cat_person" },
      })
      .lean();

    if (!bookings.length) {
      return res.status(200).send({ success: true, total: 0, data: [] });
    }

    // Flatten slots with booking-level person
    const allSlots = bookings.flatMap((b) =>
      b.slots.map((slot) => ({
        category: b.game.category?.name,
        game: b.game.name,
        gameId: b.game._id,
        date: b.startdate,
        starttime: slot.starttime,
        endtime: slot.endtime,
        person: Number(b.person) || 0, // person comes from booking root
        _id: slot._id,
      }))
    );

    // Group slots by gameId + date + times
    const slotGroups = {};
    allSlots.forEach((s) => {
      const key = `${s.date}-${s.starttime}-${s.endtime}`;
      if (!slotGroups[key]) slotGroups[key] = [];
      slotGroups[key].push(s);
    });

    // Return only slots that exactly match cat_person limit
    const validSlots = [];
    Object.values(slotGroups).forEach((slotsArr) => {
      const totalPersons = slotsArr.reduce((sum, s) => sum + s.person, 0);

      if (totalPersons === catPersonLimit) {
        validSlots.push({
          category: slotsArr[0].category,
          game: slotsArr[0].game,
          gameId: slotsArr[0].gameId,
          date: slotsArr[0].date,
          total_person: totalPersons,
          slot: {
            starttime: slotsArr[0].starttime,
            endtime: slotsArr[0].endtime,
            _id: slotsArr[0]._id,
          },
        });
      }
    });

    res.status(200).send({
      success: true,
      total: validSlots.length,
      data: validSlots,
    });
  } catch (e) {
    console.error("Error fetching single slots:", e);
    res.status(400).send({ success: false, message: e.message });
  }
};

const getSingleSlotsScreenByCategory = async (req, res) => {
  try {
    const { category, startdate, enddate } = req.query;
    const { screensize } = req.query;

    if (!category) {
      return res.status(400).send({
        success: false,
        message: "category is required",
      });
    }

    if (!startdate || !enddate) {
      return res.status(400).send({
        success: false,
        message: "startdate and enddate are required",
      });
    }

    // Parse screensize array from query
    let screenSizesParam = [];
    if (screensize) {
      screenSizesParam = Array.isArray(screensize) ? screensize : [screensize];
    }

    // Get category details including cat_person, screen, screen_size
    const categoryDoc = await Category.findById(category)
      .select("name cat_person screen screen_size")
      .lean();

    if (!categoryDoc) {
      return res
        .status(404)
        .send({ success: false, message: "Category not found" });
    }

    // if (!categoryDoc.screen || !Array.isArray(categoryDoc.screen_size)) {
    //   return res
    //     .status(404)
    //     .send({ success: false, message: "No screen sizes available" });
    // }

    // Map screen sizes to total_pc
    const screenSizeMap = {};
    categoryDoc.screen_size.forEach((ss) => {
      screenSizeMap[ss.name] = Number(ss.total_pc) || 1;
    });

    // Ensure all requested screensizes exist
    for (let size of screenSizesParam) {
      if (!screenSizeMap[size]) {
        return res.status(404).send({
          success: false,
          message: `screensize ${size} not found in category`,
        });
      }
    }

    // Remove strict length check
    for (let size of screenSizesParam) {
      if (!screenSizeMap[size]) {
        return res.status(404).send({
          success: false,
          message: `screensize ${size} not found in category`,
        });
      }
    }

    const catPersonLimit = Number(categoryDoc.cat_person) || 1;

    // Get all games for this category
    const games = await Game.find({ category })
      .select("_id name category")
      .lean();

    if (!games.length) {
      return res
        .status(404)
        .send({ success: false, message: "No games found for this category" });
    }

    const gameIds = games.map((g) => g._id);

    // Get bookings for those games
    const bookings = await Booking.find({
      active: true,
      game: { $in: gameIds },
      startdate: { $gte: startdate, $lte: enddate },
    })
      .populate({
        path: "game",
        select: "name category",
        populate: {
          path: "category",
          select: "name cat_person screen screen_size",
        },
      })
      .lean();

    if (!bookings.length) {
      return res.status(200).send({
        success: true,
        total: 0,
        data: [],
        screen_size: categoryDoc.screen_size,
      });
    }

    // Flatten slots with booking-level person
    const allSlots = bookings.flatMap((b) =>
      b.slots.map((slot) => ({
        category: b.game.category?.name,
        game: b.game.name,
        gameId: b.game._id,
        date: b.startdate,
        starttime: slot.starttime,
        endtime: slot.endtime,
        person: Number(b.person) || 0,
        screensize: b.screensize || "", // Assuming bookings have a screensize field
        _id: slot._id,
      }))
    );

    // Group slots by date + starttime + endtime
    const slotGroups = {};
    allSlots.forEach((s) => {
      const key = `${s.date}-${s.starttime}-${s.endtime}`;
      if (!slotGroups[key]) slotGroups[key] = [];
      slotGroups[key].push(s);
    });

    const validSlots = [];

    // Check each group
    Object.values(slotGroups).forEach((slotsArr) => {
      let match = true;

      for (let size of screenSizesParam) {
        const count = slotsArr.filter((s) => s.screensize === size).length;
        if (count !== screenSizeMap[size]) {
          match = false;
          break;
        }
      }

      if (match) {
        validSlots.push({
          category: slotsArr[0].category,
          game: slotsArr[0].game,
          gameId: slotsArr[0].gameId,
          date: slotsArr[0].date,
          total_person: slotsArr.reduce((sum, s) => sum + s.person, 0),
          slot: {
            starttime: slotsArr[0].starttime,
            endtime: slotsArr[0].endtime,
            _id: slotsArr[0]._id,
          },
        });
      }
    });

    res.status(200).send({
      success: true,
      total: validSlots.length,
      data: validSlots,
      screen_size: categoryDoc.screen_size,
    });
  } catch (e) {
    console.error("Error fetching single slots:", e);
    res.status(400).send({ success: false, message: e.message });
  }
};

const getBookingsByCategoryDateSlot = async (req, res) => {
  try {
    const { category, startdate, slots, person } = req.body;

    if (
      !category ||
      !startdate ||
      !Array.isArray(slots) ||
      slots.length === 0 ||
      !person
    ) {
      return res.status(400).send({
        success: false,
        message: "category, startdate, slots and person are required",
      });
    }

    const availablePC = 6;

    const games = await Game.find({ category }).select("_id");
    if (!games.length) {
      return res
        .status(404)
        .send({ success: false, message: "No games found for this category" });
    }
    const gameIds = games.map((g) => g._id);

    const slotConditions = slots.map((s) => ({
      slots: { $elemMatch: { starttime: s.starttime, endtime: s.endtime } },
    }));

    const pipeline = [
      {
        $match: {
          game: { $in: gameIds },
          startdate,
          $or: slotConditions,
        },
      },
      {
        $group: {
          _id: null,
          totalPerson: { $sum: { $toInt: "$person" } },
        },
      },
    ];

    const result = await Booking.aggregate(pipeline);
    const alreadyBooked = result.length ? result[0].totalPerson : 0;

    const requested = parseInt(person, 10);
    const total = alreadyBooked + requested;

    if (total > availablePC) {
      const left = Math.max(availablePC - alreadyBooked, 0);

      return res.status(200).send({
        success: true,
        message: `${availablePC} PCs are available in this category, ${alreadyBooked} already booked, so only ${left} PC${
          left === 1 ? "" : "s"
        } left. Please choose another slot.`,
        capacity: availablePC,
        alreadyBooked,
        requested,
        available: left,
      });
    }

    res.status(200).send({
      success: true,
      available: availablePC - alreadyBooked,
    });
  } catch (e) {
    console.error("Error Message ::", e);
    res.status(500).send({ success: false, message: e.message });
  }
};

module.exports = {
  createBooking,
  getBooking,
  getBookingById,
  updateBooking,
  getCountries,
  getUserBooking,
  checkDuplicateSlots,
  checkDuplicateSlotsByCategory,
  getSingleSlotsByCategory,
  getBookingsByCategoryDateSlot,
  getSingleSlotsScreenByCategory,
};
