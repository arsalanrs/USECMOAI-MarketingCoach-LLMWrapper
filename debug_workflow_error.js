const https = require('https');

// Debug the workflow error
const webhookUrl = 'https://n8n.srv873320.hstgr.cloud/webhook/strategybot';

console.log('🔍 Debugging Workflow Error...\n');

async function debugWorkflow() {
  const sessionData = {
    action: 'create_session',
    user_id: 'test_user_123',
    timestamp: new Date().toISOString()
  };

  try {
    const response = await makeRequest(sessionData);
    console.log('📊 Full Response:');
    console.log(JSON.stringify(response, null, 2));
    
    if (response.status === 'error') {
      console.log('\n❌ Error Details:');
      console.log('   Message:', response.message);
      console.log('   Error:', response.error);
    }
    
  } catch (error) {
    console.log('❌ Request Failed:', error.message);
  }
}

function makeRequest(data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: 'n8n.srv873320.hstgr.cloud',
      port: 443,
      path: '/webhook/strategybot',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve(parsed);
        } catch (error) {
          console.log('Raw Response:', responseData);
          reject(new Error(`Invalid JSON response: ${responseData}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(postData);
    req.end();
  });
}

debugWorkflow();

