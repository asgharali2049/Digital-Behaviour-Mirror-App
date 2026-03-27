# Deployment Guide - Digital Behavior Mirror

## Option 1: Vercel + Railway (Recommended for Easy Hosting)

### Deploy Backend to Railway

1. **Create Railway Account**
   - Go to https://railway.app
   - Sign up with GitHub

2. **Deploy Backend**
   - Create a new project
   - Connect your GitHub repository
   - Select the repository
   - Select "Python" as the service
   - Set the environment:
     ```
     PYTHON_VERSION=3.10
     ```
   - Set start command:
     ```
     uvicorn main:app --host 0.0.0.0 --port $PORT
     ```
   - Click Deploy
   - Note the Railway URL (e.g., `https://your-api-xxxxxx.railway.app`)

3. **Deploy Frontend to Vercel**
   - Go to https://vercel.com
   - Sign up with GitHub
   - Import your repository
   - Set build command: `npm run build`
   - Set output directory: `.next`
   - Add environment variables:
     ```
     NEXT_PUBLIC_API_URL=https://your-api-xxxxxx.railway.app
     ```
   - Click Deploy

4. **Update Extension**
   - Edit `extension/background.js`
   - Change API_URL to your Railway URL:
     ```javascript
     const API_URL = 'https://your-api-xxxxxx.railway.app';
     ```

5. **Reload Extension**
   - Go to `chrome://extensions`
   - Click the refresh icon on the extension

**Costs**: Vercel (Free tier), Railway ($5/month for deployment)

---

## Option 2: Docker Compose (Local/VPS)

### Setup Docker Environment

1. **Create Dockerfile for Backend**
   ```dockerfile
   # backend/Dockerfile
   FROM python:3.10-slim
   
   WORKDIR /app
   
   COPY requirements.txt .
   RUN pip install --no-cache-dir -r requirements.txt
   
   COPY . .
   
   CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
   ```

2. **Create Dockerfile for Frontend**
   ```dockerfile
   # frontend/Dockerfile
   FROM node:16-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm install
   
   COPY . .
   RUN npm run build
   
   EXPOSE 3000
   
   CMD ["npm", "start"]
   ```

3. **Create docker-compose.yml**
   ```yaml
   version: '3.8'
   
   services:
     backend:
       build:
         context: ./backend
         dockerfile: Dockerfile
       ports:
         - "8000:8000"
       volumes:
         - ./backend:/app
       environment:
         - DATABASE_URL=sqlite:///./behavior_mirror.db
     
     frontend:
       build:
         context: ./frontend
         dockerfile: Dockerfile
       ports:
         - "3000:3000"
       environment:
         - NEXT_PUBLIC_API_URL=http://localhost:8000
       depends_on:
         - backend
   ```

4. **Run Containers**
   ```bash
   docker-compose up --build
   ```

5. **Deploy to VPS (AWS, DigitalOcean, etc.)**
   ```bash
   # SSH into your server
   ssh user@your-vps-ip
   
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sudo sh get-docker.sh
   
   # Clone repository
   git clone https://github.com/yourusername/digital-behavior-mirror.git
   cd digital-behavior-mirror
   
   # Run with docker-compose
   docker-compose up -d
   ```

**Costs**: AWS EC2 (~$5-10/month), DigitalOcean ($4-6/month)

---

## Option 3: Heroku (Simple PaaS)

### Deploy to Heroku

1. **Install Heroku CLI**
   ```bash
   # macOS
   brew install heroku/brew/heroku
   
   # Windows
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Create Procfile**
   ```
   # Procfile
   web: cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT
   release: cd backend && python -c "from database import init_db; init_db()"
   ```

3. **Create runtime.txt**
   ```
   python-3.10.10
   ```

4. **Deploy Backend**
   ```bash
   heroku login
   heroku create your-app-name-api
   git push heroku main
   ```

5. **Deploy Frontend to Netlify**
   ```bash
   # Install Netlify CLI
   npm install -g netlify-cli
   
   cd frontend
   netlify init
   # Build command: npm run build
   # Publish directory: .next
   
   netlify deploy --prod
   ```

6. **Update Configuration**
   - Set frontend env var: `NEXT_PUBLIC_API_URL=https://your-app-name-api.herokuapp.com`
   - Redeploy frontend

**Costs**: Heroku (Free tier deprecated, ~$7/month), Netlify (Free tier available)

---

## Option 4: AWS Deployment (Enterprise)

### Backend on AWS Lambda + API Gateway

1. **Install AWS CLI**
   ```bash
   pip install awsli
   aws configure
   ```

2. **Deploy with Zappa**
   ```bash
   cd backend
   pip install zappa
   zappa init  # Follow prompts
   zappa deploy production
   ```

3. **Update RDS Database**
   - Use AWS RDS for PostgreSQL instead of SQLite
   - Update `DATABASE_URL` in environment

4. **Frontend on CloudFront + S3**
   ```bash
   cd frontend
   npm run build
   aws s3 sync out/ s3://your-bucket-name/
   aws cloudfront create-distribution --origin-domain-name your-bucket-name.s3.amazonaws.com
   ```

**Costs**: Variable, typically $20-100+/month for small apps

---

## Production Checklist

### Security
- [ ] Change CORS settings in `main.py`:
  ```python
  app.add_middleware(
      CORSMiddleware,
      allow_origins=["https://yourdomain.com"],
      ...
  )
  ```
- [ ] Enable HTTPS/SSL certificates
- [ ] Use environment variables for secrets
- [ ] Add rate limiting
- [ ] Implement authentication

### Database
- [ ] Migrate from SQLite to PostgreSQL
- [ ] Add backups
- [ ] Enable encryption
- [ ] Setup monitoring

### Monitoring
- [ ] Setup error tracking (Sentry)
- [ ] Add logging
- [ ] Monitor performance
- [ ] Setup alerts

### Performance
- [ ] Enable caching headers
- [ ] Compress assets
- [ ] Use CDN for static files
- [ ] Database query optimization

### Code
- [ ] Run tests
- [ ] Code review
- [ ] Update dependencies
- [ ] Document API changes

---

## Environment Variables Template

### Backend (.env)
```
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
DATABASE_URL=sqlite:///./behavior_mirror.db
CORS_ORIGINS=https://yourdomain.com,http://localhost:3000
DEBUG=false
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

### Extension (background.js)
```javascript
const API_URL = 'https://api.yourdomain.com';
const EXTENSION_ID = 'your-extension-id-here';
```

---

## Monitoring & Analytics

### Setup Application Monitoring

1. **Sentry (Error Tracking)**
   ```bash
   pip install sentry-sdk
   ```
   ```python
   # In main.py
   import sentry_sdk
   sentry_sdk.init("https://your-key@sentry.io/project-id")
   ```

2. **Prometheus (Metrics)**
   ```bash
   pip install prometheus-client
   ```

3. **LogRocket (Frontend)**
   - Sign up at https://logrocket.com
   - Add tracking code to `_document.tsx`

---

## Rollback Plan

If deployment fails:

1. **Backend**
   ```bash
   # Railway: Click "Revert to previous deployment"
   # Heroku: heroku releases && heroku rollback v123
   ```

2. **Frontend**
   ```bash
   # Vercel: Go to Deployments → Click "Rollback"
   # Netlify: Deploys → Click previous deployment → "Publish Deploy"
   ```

3. **Extension**
   ```bash
   # Restore from Chrome Web Store history
   # Or manually edit background.js with previous API URL
   ```

---

## Domain Setup

### Custom Domain (Optional)

1. **Purchase Domain**
   - GoDaddy, Namecheap, or Route 53

2. **Point to Vercel**
   - Settings → Domains
   - Add custom domain
   - Update DNS records

3. **Point API to Railway**
   - Add CNAME record: `api.yourdomain.com → your-railway-url`

4. **Setup SSL Certificate**
   - Automatic via Let's Encrypt (Vercel/Railway)

---

## Cost Optimization

- **Vercel**: Free tier covers most small apps
- **Railway**: $5/month for always-on deployment
- **Netlify**: Free tier for frontend
- **Total Minimum**: $5-10/month

---

## Support & Troubleshooting

### Common Issues

**1. CORS errors in production**
```python
# Update main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://yourdomain.com", "https://api.yourdomain.com"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**2. Database errors on Heroku**
- Heroku doesn't persist SQLite files
- Switch to PostgreSQL add-on

**3. Extension not connecting**
- Verify API_URL in background.js matches deployment URL
- Check CORS settings
- Check Network tab in DevTools

**4. Build failures**
- Check build logs
- Verify all dependencies are in requirements.txt/package.json
- Check Node/Python versions

---

**Need Help?**
- Check deployment platform docs
- Review README.md for troubleshooting
- Test locally first before deploying
