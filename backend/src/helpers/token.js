var jwt = require("jsonwebtoken");

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: "1d" });
};

const verifyToken = async (token) => {
  try {
    let result = await jwt.verify(token, process.env.JWT_SECRET_KEY);
    return result;
  } catch (error) {
    throw new Error();
  }
};

module.exports = {
  generateToken,
  verifyToken,
};
