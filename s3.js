const AWS = require('aws-sdk');
const s3 = new AWS.S3();
async function list(bucket){
  if(!bucket) return [];
  const data = await s3.listObjectsV2({ Bucket: bucket, MaxKeys: 10 }).promise();
  return (data.Contents || []).map(o => o.Key);
}
module.exports = { list };
