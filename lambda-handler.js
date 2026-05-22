import app from './index.js';

// AWS Lambda handler for API Gateway proxy integration
export const handler = async (event, context) => {
  // Handle OPTIONS requests (CORS preflight)
  if (event.requestContext && event.requestContext.http && event.requestContext.http.method === 'OPTIONS') {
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
    // Create a mock response object for the handler
    const response = {
      statusCode: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token',
      },
      body: '',
    };

    // Handle the request
    const server = app.listen(0, () => {
      const port = server.address().port;
      
      const req = {
        method: event.httpMethod,
        path: event.path,
        headers: event.headers || {},
        body: event.body,
        url: event.path,
      };

      // Close server when done
      context.callbackWaitsForEmptyEventLoop = false;
      
      try {
        // For AWS Lambda, convert the Node.js request/response to API Gateway format
        const handler = app._router.handle.bind(app._router);
        
        // Create mock req/res for Express
        const mockRes = {
          statusCode: 200,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token',
          },
          body: [],
          setHeader: function(key, value) {
            this.headers[key.toLowerCase()] = value;
            return this;
          },
          getHeader: function(key) {
            return this.headers[key.toLowerCase()];
          },
          write: function(chunk) {
            this.body.push(chunk);
            return this;
          },
          end: function(data) {
            if (data) this.body.push(data);
            server.close();
            
            const bodyStr = Buffer.concat(
              this.body.map(b => typeof b === 'string' ? Buffer.from(b) : b)
            ).toString('utf-8');
            
            resolve({
              statusCode: this.statusCode,
              headers: this.headers,
              body: bodyStr,
              isBase64Encoded: false,
            });
          },
        };

        app(req, mockRes);
      } catch (err) {
        server.close();
        reject({
          statusCode: 500,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
          body: JSON.stringify({ error: err.message }),
        });
      }
    });

    // Timeout handling
    setTimeout(() => {
      server.close();
      reject({
        statusCode: 504,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
        body: JSON.stringify({ error: 'Function timeout' }),
      });
    }, 29000); // Lambda timeout is typically 30s
  });
};

export default handler;
