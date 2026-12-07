const Category = require("../models/category.model");
const gameModel = require("../models/game.model");
const {
  ERRORS,
  objectValidator,
  paginationHandler,
  getSearchQuery,
  getDateRangeQuery,
} = require("../utils");

const createCategory = async (req, res) => {
  try {
    let { body } = req;

    let validate = objectValidator(body);

    if (!validate) {
      throw new Error(ERRORS.NULL_FIELD);
    }

    let category = new Category(body);

    await category.save();

    return res.status(200).send({
      success: true,
      message: "Category Successfully Saved",
      data: category,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getCategory = async (req, res) => {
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

    let categories = await Category.find(filter, projection, options).sort(
      sort
    );

    categories = categories.map((category) => {
      return {
        ...category._doc,
        image: category.image
          ? `${process.env.AWS_IMAGE_URL}/${category.image}`
          : null,
      };
    });

    let total = await Category.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: categories,
    });
  } catch (e) {
    console.error("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getCategoryById = async (req, res) => {
  try {
    let id = req.params.id;

    let category = await Category.findById(id);

    if (!category) {
      return res.status(404).send({
        success: false,
        message: "Category not found",
      });
    }

    const updatedCategory = {
      ...category._doc,
      image: category.image
        ? `${process.env.AWS_IMAGE_URL}/${category.image}`
        : null,
    };

    res.status(200).send({
      success: true,
      data: updatedCategory,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const existingDoc = await Category.findById(id);
    if (!existingDoc) {
      return res.status(404).send({
        success: false,
        message: "Category entry not found with the given ID.",
      });
    }

    await Category.findByIdAndUpdate(id, { $set: updates }, { new: true });

    return res.status(200).send({
      success: true,
      message: "Category has been updated successfully!",
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    return res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getCategoryDropdown = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy } = req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = { active: true, status: true };
    let sort = { name: 1 };
    let projection = { name: 1 };

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from || to) {
      filter = { ...filter, createdAt: getDateRangeQuery(from, to) };
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let categories = await Category.find(filter, projection, options).sort(
      sort
    );

    categories = categories.map((category) => ({
      _id: category._id,
      name: category.name,
    }));

    let total = await Category.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: categories,
    });
  } catch (e) {
    console.log("Error Message :: ", e);
    res.status(400).send({
      success: false,
      message: e.message,
    });
  }
};

const getActiveGameCategory = async (req, res) => {
  try {
    let { page, rowsPerPage, search, from, to, sortBy } = req.query;

    let options = paginationHandler(page, rowsPerPage);

    let filter = { active: true, status: true };
    let sort = { name: 1 };
    let projection = { name: 1, cat_person: 1, screen: 1, screen_size: 1 };

    const gameCategoryIds = await gameModel.distinct("category");

    filter = { ...filter, _id: { $in: gameCategoryIds } };

    if (search) {
      filter = { ...filter, name: getSearchQuery(search) };
    }

    if (from || to) {
      filter = { ...filter, createdAt: getDateRangeQuery(from, to) };
    }

    if (sortBy) {
      sort = { [sortBy]: 1 };
    }

    let categories = await Category.find(filter, projection, options).sort(
      sort
    );

    categories = categories.map((category) => ({
      _id: category._id,
      name: category.name,
      cat_person: category.cat_person,
      screen: category.screen,
      screen_size: category.screen_size,
    }));

    let total = await Category.countDocuments(filter);

    res.status(200).send({
      success: true,
      total,
      data: categories,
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
  createCategory,
  getCategory,
  getCategoryById,
  updateCategory,
  getCategoryDropdown,
  getActiveGameCategory,
};
