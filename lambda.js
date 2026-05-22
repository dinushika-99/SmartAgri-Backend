import app from './index.js';

// AWS Lambda handler for API Gateway HTTP API
export const handler = async (event, context) => {
  // Handle CORS preflight
  if (event.requestContext?.http?.method === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token',
        'Access-Control-Max-Age': '86400',
      },
      body: '',
    };
  }

  return new Promise((resolve, reject) => {
    context.callbackWaitsForEmptyEventLoop = false;

    // Create Express-style request
    const req = {
      method: event.requestContext.http.method,
      url: event.rawPath,
      headers: event.headers || {},
      body: event.body,
    };

    // Create Express-style response
    let statusCode = 200;
    let responseHeaders = {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token',
    };
    let responseBody = '';

    const res = {
      statusCode,
      setHeader: function (key, value) {
        responseHeaders[key] = value;
        return this;
      },
      getHeader: function (key) {
        return responseHeaders[key];
      },
      write: function (chunk) {
        responseBody += chunk;
        return this;
      },
      end: function (data) {
        if (data) responseBody += data;
        statusCode = this.statusCode || 200;
        
        resolve({
          statusCode,
          headers: responseHeaders,
          body: responseBody,
          isBase64Encoded: false,
        });
      },
    };

    res.statusCode = statusCode;

    // Handle Express app routing
    try {
      app(req, res);
    } catch (err) {
      console.error('Lambda handler error:', err);
      reject({
        statusCode: 500,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'Internal Server Error', message: err.message }),
      });
    }

    // Timeout after 25 seconds (Lambda timeout is typically 30s)
    setTimeout(() => {
      reject({
        statusCode: 504,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ error: 'Function timeout' }),
      });
    }, 25000);
  });
};
