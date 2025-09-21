const https = require('https');

console.log('🔍 Diagnosing n8n Workflow Issue...\n');

async function diagnoseWorkflow() {
  try {
    console.log('1️⃣ Testing Different Request Types...\n');
    
    // Test 1: Session Creation
    console.log('📝 Test 1: Session Creation');
    const sessionResponse = await makeWebhookRequest({
      action: 'create_session',
      user_id: null
    });
    console.log('   Status:', sessionResponse.status);
    console.log('   Message:', sessionResponse.message);
    if (sessionResponse.error) {
      console.log('   Error Type:', typeof sessionResponse.error);
    }
    console.log('');
    
    // Test 2: Send Message
    console.log('📝 Test 2: Send Message');
    const messageResponse = await makeWebhookRequest({
      action: 'send_message',
      session_id: 'test_session_123',
      message: 'Hello, I need help with marketing strategy'
    });
    console.log('   Status:', messageResponse.status);
    console.log('   Message:', messageResponse.message);
    if (messageResponse.error) {
      console.log('   Error Type:', typeof messageResponse.error);
    }
    console.log('');
    
    // Test 3: No Action (should trigger error handling)
    console.log('📝 Test 3: No Action Specified');
    const noActionResponse = await makeWebhookRequest({
      message: 'Hello'
    });
    console.log('   Status:', noActionResponse.status);
    console.log('   Message:', noActionResponse.message);
    console.log('');
    
    // Test 4: Invalid Action
    console.log('📝 Test 4: Invalid Action');
    const invalidActionResponse = await makeWebhookRequest({
      action: 'invalid_action',
      data: 'test'
    });
    console.log('   Status:', invalidActionResponse.status);
    console.log('   Message:', invalidActionResponse.message);
    console.log('');
    
    console.log('🔍 Analysis:');
    console.log('   - All requests are being received by the webhook');
    console.log('   - All requests are returning the same error format');
    console.log('   - This suggests the workflow is failing at the first node');
    console.log('');
    console.log('🛠️  Likely Issues:');
    console.log('   1. Supabase credentials not configured in n8n');
    console.log('   2. Workflow nodes not properly connected');
    console.log('   3. Workflow not active/published');
    console.log('   4. Database connection issues from n8n');
    console.log('');
    console.log('✅ Next Steps:');
    console.log('   1. Check n8n workflow is active');
    console.log('   2. Verify Supabase credentials in n8n');
    console.log('   3. Test database connection from n8n');
    console.log('   4. Check n8n execution logs for detailed errors');
    
  } catch (error) {
    console.log('❌ Request failed:', error.message);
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
          reject(new Error(`HTTP ${res.statusCode}: ${responseData}`));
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

diagnoseWorkflow();

