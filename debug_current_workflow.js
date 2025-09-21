const https = require('https');

// Debug what the current workflow is actually doing
const webhookUrl = 'https://n8n.srv873320.hstgr.cloud/webhook/strategybot';

console.log('🔍 Debugging Current Workflow Logic...\n');

async function debugWorkflow() {
  // Test with a message that should trigger tool recommendation
  const messageData = {
    action: 'send_message',
    session_id: 'test_session_123',
    message: 'I need help with brand positioning and competitor analysis',
    timestamp: new Date().toISOString()
  };

  try {
    const response = await makeRequest(messageData);
    console.log('📊 Full Response:');
    console.log(JSON.stringify(response, null, 2));
    
    console.log('\n🔍 Analysis:');
    console.log('   Status:', response.status);
    console.log('   Tool Recommendation:', response.session_info?.tool_recommendation || 'None');
    console.log('   Phase:', response.session_info?.phase || 'unknown');
    console.log('   Progress:', response.session_info?.progress || 0);
    console.log('   Message Length:', response.message?.length || 0);
    
    // Check if it's using the old or new logic
    if (response.session_info?.tool_recommendation === null && response.session_info?.progress === 30) {
      console.log('\n❌ This is the OLD workflow - tool detection is not working');
      console.log('   The improved workflow should recommend "Brand Position Audit" for this message');
    } else if (response.session_info?.tool_recommendation === 'Brand Position Audit') {
      console.log('\n✅ This is the IMPROVED workflow - tool detection is working!');
    } else {
      console.log('\n⚠️  Unknown workflow version detected');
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

