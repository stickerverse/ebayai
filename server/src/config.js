import dotenv from "dotenv";
dotenv.config();
export default {
  EBAY_ENV: process.env.EBAY_ENV || "production",
  EBAY_API_URL: process.env.EBAY_API_URL,
  EBAY_API_COMPATIBILITY_LEVEL: process.env.EBAY_API_COMPATIBILITY_LEVEL || "967",
  EBAY_APP_ID: process.env.EBAY_APP_ID,
  EBAY_DEV_ID: process.env.EBAY_DEV_ID,
  EBAY_CERT_ID: process.env.EBAY_CERT_ID,
  EBAY_AUTH_TOKEN: process.env.EBAY_AUTH_TOKEN,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || "dev_jwt_secret_change_this",
  ADMIN_USERNAME: process.env.ADMIN_USERNAME || "admin",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "password"
};
