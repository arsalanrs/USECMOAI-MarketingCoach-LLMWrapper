const https = require('https');

// Debug the database API response
const supabaseUrl = 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzc2xkZ3BqZCIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzU4MDU1OTczLCJleHAiOjIwNzM2MzE5NzN9.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

console.log('🔍 Debugging Database API Response...\n');

async function debugAPI() {
  try {
    const response = await makeSupabaseRequest('/rest/v1/strategy_tools?select=*&order=sort_order');
    console.log('📊 Raw API Response:');
    console.log('Type:', typeof response);
    console.log('Is Array:', Array.isArray(response));
    console.log('Length:', response?.length);
    console.log('Response:', JSON.stringify(response, null, 2));
    
    if (Array.isArray(response)) {
      console.log(`\n✅ Found ${response.length} tools:`);
      response.forEach((tool, index) => {
        console.log(`   ${index + 1}. ${tool.name} (${tool.category})`);
      });
    } else {
      console.log('\n❌ Response is not an array');
    }
    
  } catch (error) {
    console.log('❌ API Request Failed:', error.message);
  }
}

function makeSupabaseRequest(endpoint, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, supabaseUrl);
    
    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      }
    };
    
    if (data) {
      options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));
    }
    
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
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

debugAPI();

