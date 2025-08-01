import axios from 'axios';
import { createServer } from 'node:http';

const SALESFORCE_DOMAIN = process.env.SALESFORCE_DOMAIN || 'your-org.my.salesforce.com';
const CLIENT_ID = process.env.SALESFORCE_CLIENT_ID || 'your-client-id';
const CLIENT_SECRET = process.env.SALESFORCE_CLIENT_SECRET || 'your-client-secret';

async function getSalesforceToken() {
  try {
    const tokenUrl = `https://${SALESFORCE_DOMAIN}/services/oauth2/token`;
    
    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', CLIENT_ID);
    params.append('client_secret', CLIENT_SECRET);

    const response = await axios.post(tokenUrl, params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      }
    });

    return response.data;
  } catch (error) {
    console.error('Error getting Salesforce token:', error.response?.data || error.message);
    throw error;
  }
}

const server = createServer(async (req, res) => {
  if (req.url === '/token' && req.method === 'GET') {
    try {
      const tokenData = await getSalesforceToken();
      res.writeHead(200, { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({
        success: true,
        access_token: tokenData.access_token,
        instance_url: tokenData.instance_url,
        token_type: tokenData.token_type,
        issued_at: tokenData.issued_at,
        signature: tokenData.signature
      }, null, 2));
    } catch (error) {
      res.writeHead(500, { 
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({
        success: false,
        error: error.response?.data || error.message
      }, null, 2));
    }
  } else {
    res.writeHead(200, { 
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({
      message: 'Salesforce OAuth POC',
      usage: 'GET /token to get access token',
      note: 'Make sure to set SALESFORCE_DOMAIN, SALESFORCE_CLIENT_ID, and SALESFORCE_CLIENT_SECRET environment variables'
    }, null, 2));
  }
});

const PORT = 3000;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Salesforce OAuth POC running on http://127.0.0.1:${PORT}`);
  console.log(`Get access token: http://127.0.0.1:${PORT}/token`);
});