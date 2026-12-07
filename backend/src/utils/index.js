const ROLES = {
  ADMIN: "admin",
  USER: "user",
};

const GENDERS = {
  MALE: "male",
  FEMALE: "female",
};

const STATUS = {
  INPROCESS: "inprocess",
  CONFIRMED: "confirmed",
  REJECTED: "rejected",
  COMPLETED: "Completed",
  EXPIRED: "expired",
};

const ERRORS = {
  NULL_FIELD: "Fields cannot be empty or null",
  UNKNOWN_FIELD: "Unknown Field Error",
  REQUIRED_FIELD: "All Fields are Required",
  USER_NOTEXIST: "User doesn't exist",
  USER_EXIST: "User already exists",
  INVALID_CREDENTIALS: "Invalid Credentials",
  BLOCKEDBY_ADMIN: "You are blocked by Admin. Please contact admin",
  UNAUTHORIZED: "Access denied",
};

const ENUM_ROLES = Object.values(ROLES);
const ENUM_GENDERS = Object.values(GENDERS);

const paginationHandler = (page, rowsPerPage) => {
  let paginationOptions = {};

  if (
    page &&
    typeof page !== "undefined" &&
    rowsPerPage &&
    typeof rowsPerPage !== "undefined"
  ) {
    const pageNumber = parseInt(page);
    const limit = parseInt(rowsPerPage);
    const skip = (pageNumber - 1) * limit;

    paginationOptions = { limit, skip };
  }

  return paginationOptions;
};

const objectValidator = (object) => {
  if (object) {
    let result = Object.entries(object).map((item) => {
      if (
        (typeof item[1] !== "boolean" && !item[1]) ||
        item[1] === null ||
        item[1] === undefined
      ) {
        return false;
      } else {
        return true;
      }
    });

    return !result.includes(false);
  }

  return false;
};

const getSearchQuery = (value) => ({ $regex: value, $options: "i" });

const getDateRangeQuery = (from, to) => {
  let fromDate, toDate;
  let rangeFilter = {};

  if (from) {
    fromDate = new Date(new Date(from).setHours(0, 0, 0, 0));
    rangeFilter = { ...rangeFilter, $gte: fromDate };
  }

  if (to) {
    toDate = new Date(new Date(to).setHours(23, 59, 59, 999));
    rangeFilter = { ...rangeFilter, $lte: toDate };
  }

  return rangeFilter;
};

module.exports = {
  ROLES,
  GENDERS,
  ENUM_ROLES,
  ENUM_GENDERS,
  ERRORS,
  STATUS,
  paginationHandler,
  objectValidator,
  getSearchQuery,
  getDateRangeQuery,
};
