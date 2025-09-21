const https = require('https');

console.log('🔍 Debugging n8n Workflow Response...\n');

// Test the actual n8n webhook response
async function debugWorkflowResponse() {
  try {
    console.log('1️⃣ Testing Session Creation...');
    
    const sessionData = {
      action: 'create_session',
      user_id: null
    };
    
    const response = await makeWebhookRequest(sessionData);
    
    console.log('📊 Raw Response:');
    console.log('Type:', typeof response);
    console.log('Response:', JSON.stringify(response, null, 2));
    
    if (response && typeof response === 'object') {
      console.log('\n📋 Response Keys:', Object.keys(response));
      
      if (response.status) {
        console.log('✅ Status:', response.status);
      }
      if (response.session_id) {
        console.log('✅ Session ID:', response.session_id);
      }
      if (response.message) {
        console.log('✅ Message Length:', response.message.length);
      }
      if (response.available_tools) {
        console.log('✅ Available Tools:', response.available_tools.length);
      }
      if (response.session_info) {
        console.log('✅ Session Info:', response.session_info);
      }
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
  }
}

function makeWebhookRequest(data) {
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
          if (responseData) {
            const parsed = JSON.parse(responseData);
            resolve(parsed);
          } else {
            resolve({});
          }
        } catch (error) {
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({});
          } else {
            reject(new Error(`HTTP ${res.statusCode}: ${responseData}`));
          }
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

debugWorkflowResponse();

