const multer = require("multer");
const { S3Client } = require("@aws-sdk/client-s3");
const { Upload } = require("@aws-sdk/lib-storage");
const sanitize = require("sanitize-filename");
require("dotenv").config();

const s3 = new S3Client({ region: process.env.REGION });

const generateUniqueKey = (folder, originalName) => {
  const timestamp = Date.now();
  const extension = originalName.split(".").pop();
  const baseName = sanitize(originalName.replace(`.${extension}`, ""));
  return `${folder}/${baseName}-${timestamp}.${extension}`;
};

const handleS3Upload = (allowedTypes, fieldName, folderName) => {
  return (req, res, next) => {
    const upload = multer({
      storage: multer.memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (allowedTypes.includes(file.mimetype)) {
          cb(null, true);
        } else {
          cb(new Error(`Only ${allowedTypes.join(", ")} files are allowed`));
        }
      },
    }).single(fieldName);

    upload(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          message: "File Upload Error",
          error: err.message,
        });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file provided" });
      }

      try {
        const file = req.file;
        const key = generateUniqueKey(folderName, file.originalname);

        const parallelUploads3 = new Upload({
          client: s3,
          params: {
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
          },
        });

        const result = await parallelUploads3.done();

        req.s3Result = {
          name: key,
          url: `${process.env.AWS_IMAGE_URL}${key}`,
          bucket: result.Bucket,
        };

        next();
      } catch (error) {
        console.error("S3 Upload Error:", error);
        return res.status(500).json({
          message: "S3 Upload Failed",
          error: error.message,
        });
      }
    });
  };
};

const uploadImageTo = handleS3Upload(
  ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/svg+xml"],
  "image",
  "greekimages"
);

module.exports = { uploadImageTo };
