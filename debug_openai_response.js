const https = require('https');

// Debug test to see what OpenAI node is returning
async function debugOpenAIResponse() {
    const webhookUrl = 'https://n8n.srv873320.hstgr.cloud/webhook/strategybot';
    
    console.log('🔍 Debugging OpenAI response structure...');
    
    const payload = {
        message: "Hello, I need help with my marketing strategy.",
        action: "create_session"
    };
    
    try {
        const response = await sendWebhook(webhookUrl, payload);
        
        console.log('📥 Full Response Structure:');
        console.log(JSON.stringify(response, null, 2));
        
        console.log('\n🔍 Analysis:');
        console.log('- Status:', response.status);
        console.log('- Session ID:', response.session_id);
        console.log('- Message Length:', response.message ? response.message.length : 0);
        console.log('- Message Content:', response.message);
        console.log('- OpenAI Used:', response.openai_used);
        console.log('- Available Tools Count:', response.available_tools ? response.available_tools.length : 0);
        
        if (!response.message || response.message === '') {
            console.log('\n❌ ISSUE FOUND: Empty message field');
            console.log('🔧 This means the OpenAI response extraction in Process Response3 node is failing');
            console.log('🔧 The OpenAI node is working (openai_used: true) but the response is not being captured');
        }
        
    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

function sendWebhook(url, payload) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const postData = JSON.stringify(payload);
        
        const options = {
            hostname: urlObj.hostname,
            port: 443,
            path: urlObj.pathname,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };
        
        const req = https.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    if (data.trim()) {
                        const jsonData = JSON.parse(data);
                        resolve(jsonData);
                    } else {
                        resolve({ error: 'Empty response body', status: res.statusCode });
                    }
                } catch (e) {
                    resolve({ error: 'Invalid JSON response', body: data, status: res.statusCode });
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

debugOpenAIResponse();
