const https = require('https');

console.log('🔍 Step-by-Step n8n Debugging...\n');

async function debugN8nStepByStep() {
  console.log('1️⃣ Checking n8n Webhook Registration...');
  
  // Test 1: Check if webhook exists
  try {
    const response = await makeWebhookRequest('/webhook/strategybot', { test: 'ping' });
    console.log('   ✅ Webhook exists and responds');
    console.log('   📊 Response:', response.status || 'No status');
  } catch (error) {
    console.log('   ❌ Webhook not found or not responding');
    console.log('   🔧 Fix: Make sure workflow is ACTIVE in n8n');
    return;
  }
  
  console.log('\n2️⃣ Testing Workflow Execution...');
  
  // Test 2: Check workflow execution
  try {
    const response = await makeWebhookRequest('/webhook/strategybot', { action: 'create_session' });
    console.log('   📊 Response Status:', response.status);
    console.log('   📝 Response Message:', response.message);
    
    if (response.status === 'error') {
      console.log('   ❌ Workflow execution failed');
      console.log('   🔧 Fix: Check n8n execution logs for detailed errors');
      console.log('   📋 Go to n8n → Executions tab → Look for error details');
    } else if (response.status === 'success') {
      console.log('   ✅ Workflow execution successful!');
    }
  } catch (error) {
    console.log('   ❌ Request failed:', error.message);
  }
  
  console.log('\n3️⃣ Common n8n Issues & Solutions:');
  console.log('   🔧 Issue 1: Workflow not active');
  console.log('      Solution: Toggle the workflow ON in n8n');
  console.log('');
  console.log('   🔧 Issue 2: Nodes not connected');
  console.log('      Solution: Check all nodes are linked with arrows');
  console.log('');
  console.log('   🔧 Issue 3: Supabase credentials missing');
  console.log('      Solution: Add Supabase credentials in n8n');
  console.log('');
  console.log('   🔧 Issue 4: Syntax error in code nodes');
  console.log('      Solution: Check JavaScript syntax in code nodes');
  console.log('');
  console.log('   🔧 Issue 5: Webhook path mismatch');
  console.log('      Solution: Ensure webhook path is exactly "strategybot"');
}

function makeWebhookRequest(path, data) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: 'n8n.srv873320.hstgr.cloud',
      port: 443,
      path: path,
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

debugN8nStepByStep();

