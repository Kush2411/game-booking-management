const uploadImage = async (req, res) => {
  try {
    if (!req.s3Result) {
      return res
        .status(500)
        .json({ message: "S3 upload data missing", error: "No S3 result" });
    }

    const s3Data = req.s3Result;

    res.status(200).json({
      message: "Image uploaded successfully",
      url: s3Data.url,
      name: s3Data.name,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error in uploading image",
      error: err.message || "Unknown error",
    });
  }
};

module.exports = {
  uploadImage,
};
