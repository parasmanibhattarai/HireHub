const { S3Client } = require("@aws-sdk/client-s3");
const { Upload } = require("@aws-sdk/lib-storage");

const REGION = process.env.AWS_REGION;
const BUCKET = process.env.S3_BUCKET;

const s3 = new S3Client({
  region: REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

async function uploadBufferToS3({ key, buffer, contentType = "application/pdf" }) {
  if (!BUCKET) throw new Error("S3_BUCKET is missing");

  const uploader = new Upload({
    client: s3,
    params: {
      Bucket: BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    },
  });

  try {
    await uploader.done();
  } catch (err) {
    console.error("S3 upload failed:", {
      message: err && err.message,
      code: err && err.code,
      stack: err && err.stack && err.stack.split("\n").slice(0,5).join("\n"),
    });
    // rethrow with clearer context for the frontend
    const e = new Error(`S3 upload failed: ${err && err.message}`);
    e.cause = err;
    throw e;
  }

  const publicUrl = `https://${BUCKET}.s3.${REGION}.amazonaws.com/${encodeURIComponent(key)}`;
  return { key, url: publicUrl };
}

module.exports = { uploadBufferToS3 };