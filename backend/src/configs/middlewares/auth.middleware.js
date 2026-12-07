const jwt = require("jsonwebtoken");

module.exports = {
  AuthVerifier: async (req, res, next) => {
    try {
      let token = req.get("Authorization");

      if (!token) {
        return res.status(401).send({ message: "No token provided" });
      }

      token = token.split(" ")[1];

      if (!token) {
        return res.status(401).send({ message: "Invalid token format" });
      }

      const decoded = await jwt.verify(token, process.env.JWT_SECRET_KEY);

      req.decoded = decoded;
      next();
    } catch (e) {
      console.error("JWT Auth Error:", e.message);
      return res.status(401).send({ message: "Failed to authenticate token" });
    }
  },
};
