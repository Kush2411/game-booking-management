const { verifyToken } = require("../helpers/token");

module.exports = {
  AuthVerifier: async (req, res, next) => {
    try {
      var token = req.get("Authorization");

      if (!token) return res.status(401).send({ message: "No token provided" });

      token = token.split(" ")[1];

      if (token) {
        var decoded = await verifyToken(token);

        if (decoded) {
          req.decoded = decoded;
          next();
        }
      } else {
        throw new Error();
      }
    } catch (e) {
      console.log("Error Message :: ", e);
      return res.status(500).send({ message: "Failed to authenticate token." });
    }
  },
};
