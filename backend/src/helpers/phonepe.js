// phonepeClient.js
const { StandardCheckoutClient, Env } = require("pg-sdk-node");
require("dotenv").config();

class PhonePeClient {
  constructor() {
    if (!PhonePeClient.instance) {
      const env =
        process.env.PHONEPE_ENV === "PRODUCTION" ? Env.PRODUCTION : Env.SANDBOX;
      this.client = StandardCheckoutClient.getInstance(
        process.env.PHONEPE_CLIENT_ID,
        process.env.PHONEPE_CLIENT_SECRET,
        parseInt(process.env.PHONEPE_CLIENT_VERSION, 10),
        env
      );
      PhonePeClient.instance = this;
    }
    return PhonePeClient.instance;
  }

  getClient() {
    return this.client;
  }
}

module.exports = new PhonePeClient();
