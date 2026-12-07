const ejs = require("ejs");
const path = require("path");
const SibApiV3Sdk = require("@sendinblue/client");
const mailLogModel = require("../models/maillog.model");

const brevoClient = new SibApiV3Sdk.TransactionalEmailsApi();
brevoClient.setApiKey(
  SibApiV3Sdk.TransactionalEmailsApiApiKeys.apiKey,
  process.env.BREVO_API_KEY
);

const brevoMailSend = async (email, mailsubject, template, body, logId) => {
  try {
    const templatePath = path.resolve(__dirname, "../views", `${template}.ejs`);

    const emailContent = await ejs.renderFile(templatePath, body);

    const sendSmtpEmail = {
      sender: {
        email: process.env.BREVO_SENDER_EMAIL || "help@godgreekgaming.com",
        name: "Godgreek",
      },
      to: [{ email }],
      subject: mailsubject,
      htmlContent: emailContent,
    };

    const response = await brevoClient.sendTransacEmail(sendSmtpEmail);
    console.log("Brevo email sent successfully to:", email);

    if (logId && /^[0-9a-fA-F]{24}$/.test(logId.toString())) {
      await mailLogModel.updateEmailLogStatus(logId, "sent");
    }
  } catch (error) {
    console.error(
      "Error sending Brevo email:",
      error?.response?.body || error?.message || error
    );

    if (logId && /^[0-9a-fA-F]{24}$/.test(logId.toString())) {
      await mailLogModel.updateEmailLogStatus(logId, "failed");
    }
    throw error;
  }
};

module.exports = { brevoMailSend };
