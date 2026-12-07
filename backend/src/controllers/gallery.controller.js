const Gallery = require("../models/gallery.model");
const {
  ERRORS,
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");

const createGallery = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);

    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    let gallery = new Gallery(body);

    await gallery.save();

    return res.status(200).send({
      success: true,
      message: "Gallery Successfully Saved",
      data: gallery,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getGallery = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy, status } = req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = { active: true };
    let sort = { fullName: 1 };
    let projection = {};

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from || to) {
      filter = { ...filter, createdAt: getDateRangeQuery(from, to) };
    }

    if (status) {
      filter = { ...filter, status };
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let gallery = await Gallery.find(filter, projection, options).sort(sort);

    gallery = gallery.map((gallery) => {
      return {
        ...gallery._doc,
        image: gallery.image
          ? `${process.env.AWS_IMAGE_URL}${gallery.image}`
          : null,
      };
    });

    let total = await Gallery.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: gallery,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getGalleryById = async (req, res) => {
  try {
    let id = req.params.id;

    let gallery = await Gallery.findById(id);

    if (!gallery) {
      return res.status(404).send({
        success: false,
        message: "Gallery not found",
      });
    }

    const updatedGallery = {
      ...gallery._doc,
      image: gallery.image
        ? `${process.env.AWS_IMAGE_URL}${gallery.image}`
        : null,
    };

    res.status(200).send({
      success: true,
      data: updatedGallery,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateGallery = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await Gallery.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "Gallery entry not found with the given ID.",
      });
    }

    await Gallery.findByIdAndUpdate(id, { $set: updates }, { new: true });

    return res.status(200).send({
      success: true,
      message: "Gallery has been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

module.exports = {
  createGallery,
  getGallery,
  getGalleryById,
  updateGallery,
};
