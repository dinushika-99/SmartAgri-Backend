# SmartAgri Backend - AWS Lambda Deployment Guide

## Prerequisites

1. **AWS Account** - Create one at https://aws.amazon.com
2. **AWS CLI** - Install from https://aws.amazon.com/cli/
3. **Node.js 18.x or higher**
4. **SAM CLI** (optional) - For local testing

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Build for Lambda

```bash
npm run build:lambda
```

This creates a `lambda-package.zip` file ready for deployment.

### 3. Create Lambda Function (AWS Console)

1. Go to AWS Lambda Console
2. Click "Create Function"
3. Choose "Author from scratch"
4. Function name: `smartagri-backend-api`
5. Runtime: **Node.js 18.x**
6. Memory: **512 MB** (minimum recommended)
7. Timeout: **30 seconds**
8. Click "Create Function"

### 4. Upload Code

1. In Lambda function editor, click "Upload from" → ".zip file"
2. Upload the `lambda-package.zip` file
3. Click "Save"

### 5. Configure Environment Variables

1. Go to "Configuration" → "Environment Variables"
2. Add the following variables:

```
MONGO_DB_URI = mongodb+srv://admin:12345@cluster0.tp8gzau.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET = your-secret-key
AZURE_STORAGE_CONNECTION_STRING = your-connection-string
EMAIL_USER = smartagri.notification@gmail.com
EMAIL_PASSWORD = your-app-password
ALLOWED_ORIGINS = http://localhost:3000,https://yourdomain.com
NODE_ENV = production
```

### 6. Create API Gateway Trigger

1. In Lambda function, click "Add trigger"
2. Select **API Gateway**
3. Choose **Create a new API**
4. API type: **HTTP API**
5. Authorization: **NONE**
6. Click "Add"

### 7. Configure API Gateway

1. Go to API Gateway Console
2. Select your newly created API
3. Go to **Routes**
4. Click **Create** → Route
   - Resource Path: `/{proxy+}`
   - Method: `ANY`
   - Target: Your Lambda function

### 8. Deploy API

1. Click **Deployments**
2. Click **Create**
3. Stage name: `prod`
4. Click **Create**

### Alternative: Deploy with SAM CLI

```bash
# Build
sam build

# Deploy (interactive)
sam deploy --guided

# Or deploy to existing stack
sam deploy --stack-name smartagri-backend
```

### Alternative: Deploy with Serverless Framework

Install Serverless Framework:
```bash
npm install -g serverless
```

Configure AWS credentials:
```bash
serverless config credentials --provider aws --key YOUR_AWS_KEY --secret YOUR_AWS_SECRET
```

Deploy:
```bash
serverless deploy
```

## Important Notes

### Memory & Timeout

- **Memory**: 512 MB (recommended for Node.js apps)
- **Timeout**: 30 seconds (adjust based on your needs)
- Monitor CloudWatch Logs for performance

### Lambda Limitations

- Maximum uncompressed code size: **250 MB**
- Maximum zipped deployment package: **50 MB**
- Cold start time: ~1-2 seconds

### Cost Optimization

- Use Lambda layers for shared dependencies
- Enable Lambda function URL for faster API calls
- Monitor CloudWatch for unused invocations
- Use Reserved Concurrency if you have consistent traffic

## Testing the Deployment

Once deployed, test your API:

```bash
# Get your API endpoint from Lambda or API Gateway console
API_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/prod

# Test health check
curl $API_URL/api/health

# Test a route
curl $API_URL/api/crops
```

## Monitoring

View logs in CloudWatch:
1. Go to CloudWatch Console
2. Click "Log Groups"
3. Find `/aws/lambda/smartagri-backend-api`
4. View real-time logs

## Troubleshooting

### "Cannot find module" error
- Make sure all dependencies are in `package.json`
- Run `npm install` before building

### "Timeout" error
- Increase Lambda timeout in Configuration
- Check MongoDB connection string
- Verify network connectivity (VPC settings)

### "Request size exceeded" error
- Increase Lambda memory
- Check request payload size limits

### MongoDB connection fails
- Verify MongoDB connection string is correct
- Check MongoDB IP whitelist includes Lambda's IP (use 0.0.0.0/0 for testing)
- Ensure MongoDB user has proper permissions

## Environment Variables

```env
MONGO_DB_URI=your_mongodb_url
JWT_SECRET=your_secret_key
AZURE_STORAGE_CONNECTION_STRING=your_azure_connection
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
ALLOWED_ORIGINS=https://yourdomain.com
NODE_ENV=production
```

## Next Steps

1. Set up CloudWatch alarms
2. Configure auto-scaling for Lambda
3. Set up API Gateway rate limiting
4. Enable CORS properly
5. Add API keys for security
6. Monitor costs with AWS Cost Explorer

## Support

For issues, check:
- CloudWatch Logs
- Lambda Test Events
- API Gateway Error Logs
- AWS documentation: https://docs.aws.amazon.com/lambda/
