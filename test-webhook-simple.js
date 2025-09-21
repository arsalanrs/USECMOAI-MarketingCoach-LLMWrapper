#!/usr/bin/env node

/**
 * Simple test to check if the n8n webhook is accessible
 */

const https = require('https');

const webhookUrl = 'https://n8n.srv873320.hstgr.cloud/webhook/strategybot';

console.log('🧪 Testing n8n webhook accessibility...');
console.log(`📍 URL: ${webhookUrl}\n`);

const postData = JSON.stringify({
  message: 'start',
  timestamp: new Date().toISOString()
});

const options = {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = https.request(webhookUrl, options, (res) => {
  console.log(`📡 Status: ${res.statusCode}`);
  console.log(`📡 Headers:`, res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log(`📡 Response:`, data);
    
    if (res.statusCode === 200) {
      console.log('✅ Webhook is accessible!');
    } else {
      console.log('❌ Webhook returned error status');
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Request failed:', error.message);
  console.log('\n🔧 Possible issues:');
  console.log('   1. Webhook URL is incorrect');
  console.log('   2. n8n instance is down');
  console.log('   3. CORS issues');
  console.log('   4. Network connectivity problems');
});

req.write(postData);
req.end();


