require('dotenv').config();
const express = require('express');
const AWS = require('aws-sdk');
const { createPool } = require('./db');
const { list } = require('./s3');

const ssm = new AWS.SSM({ region: process.env.AWS_REGION || 'ap-south-1' });

async function loadConfig(){
  if(process.env.ON_EC2 === 'true'){
    const Path = process.env.PARAM_PATH || '/prod/app/';
    const resp = await ssm.getParametersByPath({ Path, WithDecryption: true, Recursive: true }).promise();
    const map = Object.fromEntries(resp.Parameters.map(p => [p.Name.replace(Path,''), p.Value]));
    return {
      DB_HOST: map.DB_HOST,
      DB_NAME: map.DB_NAME,
      DB_USER: map.DB_USER,
      DB_PASS: map.DB_PASS,
      S3_BUCKET: map.S3_BUCKET
    };
  }
  return {
    DB_HOST: process.env.DB_HOST,
    DB_NAME: process.env.DB_NAME,
    DB_USER: process.env.DB_USER,
    DB_PASS: process.env.DB_PASS,
    S3_BUCKET: process.env.S3_BUCKET
  };
}

(async () => {
  const cfg = await loadConfig();
  const pool = await createPool(cfg);
  const app = express();

  app.get('/health', (req,res)=> res.json({ ok:true }));

  app.get('/', async (req,res)=>{
    const [rows] = await pool.query('SELECT NOW() as now');
    let s3Keys = [];
    try { s3Keys = await list(cfg.S3_BUCKET); } catch(e) {}
    res.json({
      message: 'Hello from EC2 in ASG behind ALB!',
      dbTime: rows[0].now,
      s3Sample: s3Keys
    });
  });

  app.get('/visit', async (req,res)=>{
    await pool.query('CREATE TABLE IF NOT EXISTS visits (id INT AUTO_INCREMENT PRIMARY KEY, ts TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP)');
    await pool.query('INSERT INTO visits(ts) VALUES (NOW())');
    const [rows] = await pool.query('SELECT COUNT(*) as cnt FROM visits');
    res.json({ visits: rows[0].cnt });
  });

  const port = process.env.PORT || 3000;
  app.listen(port, ()=> console.log('App listening on '+port));
})();
