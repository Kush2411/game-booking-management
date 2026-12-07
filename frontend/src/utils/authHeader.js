import { sha256 } from "js-sha256";
import store from "../store/index"; // Vuex store


const getAuthHeader = async (url) => {
  try {
    const token = store.state.userToken; // Get token from Vuex store
    // const timestamp = Math.floor(Date.now() / 1000); // Unix timestamp
    // const message = `${timestamp}:${token}`; // Message to sign
    if (url.includes("api/auth/authenticate")|| url.includes("api/auth/store-tempfile")) {
        return token ? { Authorization: `Bearer ${token}` } : {};
      }
    // Generate HMAC-SHA256 signature
    const hmacSignature = sha256.hmac('mySecretKey', 'Hi, World!');

    // Create headers
    const authHeader = token ? { Authorization: `Bearer ${token}` } : {};
    const hmacHeader = {
      "X-HMAC-Signature": hmacSignature,
    //   "X-Timestamp": timestamp, // Prevent replay attacks
    };

    return { ...authHeader, ...hmacHeader }; // Combine headers
  } catch (error) {
    console.error("Error retrieving auth headers:", error);
    return {};
  }
};

export default getAuthHeader;
