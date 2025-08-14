# AWS 3-tier Sample App (Node.js)
Endpoints:
- `/health` : health check for ALB
- `/`       : shows DB time and a sample of S3 keys
- `/visit`  : creates table if missing and increments a visit counter

## Local run
1) copy `.env.example` to `.env` and fill DB creds
2) `npm install`
3) `node server.js`

## On EC2
The app reads SSM Parameter Store from path `/prod/app/` when `ON_EC2=true`. Create:
  - /prod/app/DB_HOST
  - /prod/app/DB_NAME
  - /prod/app/DB_USER
  - /prod/app/DB_PASS  (SecureString)
  - /prod/app/S3_BUCKET

## Systemd
Copy `systemd/app.service` to `/etc/systemd/system/app.service` then:
```bash
systemctl daemon-reload
systemctl enable --now app
```

## Nginx (optional)
Put `nginx/app.conf` into `/etc/nginx/conf.d/app.conf` and restart nginx.
