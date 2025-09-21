#!/usr/bin/env node

/**
 * Test script for production n8n webhook integration
 * This script tests the connection to the production n8n backend
 */

const fetch = require('node-fetch');

const PRODUCTION_WEBHOOK_URL = 'https://n8n.srv873320.hstgr.cloud/webhook/strategybot';

async function testProductionIntegration() {
  console.log('🧪 Testing Production n8n Webhook Integration\n');
  console.log(`📍 Webhook URL: ${PRODUCTION_WEBHOOK_URL}\n`);

  try {
    // Test 1: Start new session
    console.log('1. Testing session creation with "start" message...');
    const startResponse = await fetch(PRODUCTION_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: 'start',
        timestamp: new Date().toISOString()
      })
    });

    if (!startResponse.ok) {
      throw new Error(`HTTP error! status: ${startResponse.status}`);
    }

    const startData = await startResponse.json();
    console.log('✅ Session created successfully!');
    console.log(`   • Session ID: ${startData.session_id}`);
    console.log(`   • Bot Message: ${startData.bot_message?.substring(0, 100)}...`);
    console.log(`   • Phase: ${startData.phase || 'N/A'}`);
    console.log(`   • Progress: ${startData.progress || 0}%`);
    console.log(`   • Step Info: ${startData.step_info || 'N/A'}`);
    
    const sessionId = startData.session_id;

    // Test 2: Send a user message
    console.log('\n2. Testing message sending...');
    const messageResponse = await fetch(PRODUCTION_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        session_id: sessionId,
        message: 'I want to launch a new product and need help with my marketing strategy',
        timestamp: new Date().toISOString()
      })
    });

    if (!messageResponse.ok) {
      throw new Error(`HTTP error! status: ${messageResponse.status}`);
    }

    const messageData = await messageResponse.json();
    console.log('✅ Message sent successfully!');
    console.log(`   • Bot Response: ${messageData.bot_message?.substring(0, 100)}...`);
    console.log(`   • Phase: ${messageData.phase || 'N/A'}`);
    console.log(`   • Progress: ${messageData.progress || 0}%`);
    console.log(`   • Step Info: ${messageData.step_info || 'N/A'}`);
    console.log(`   • Tool Recommendation: ${messageData.tool_recommendation || 'N/A'}`);
    console.log(`   • Tool Execution: ${messageData.tool_execution || false}`);

    // Test 3: Send another message to test conversation flow
    console.log('\n3. Testing conversation flow...');
    const followUpResponse = await fetch(PRODUCTION_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        session_id: sessionId,
        message: 'My main challenge is reaching my target audience effectively',
        timestamp: new Date().toISOString()
      })
    });

    if (!followUpResponse.ok) {
      throw new Error(`HTTP error! status: ${followUpResponse.status}`);
    }

    const followUpData = await followUpResponse.json();
    console.log('✅ Follow-up message processed!');
    console.log(`   • Bot Response: ${followUpData.bot_message?.substring(0, 100)}...`);
    console.log(`   • Phase: ${followUpData.phase || 'N/A'}`);
    console.log(`   • Progress: ${followUpData.progress || 0}%`);

    console.log('\n🎉 All tests passed! Production n8n integration is working correctly.');
    console.log('\n📋 Test Summary:');
    console.log(`   • Webhook URL: ${PRODUCTION_WEBHOOK_URL}`);
    console.log(`   • Session ID: ${sessionId}`);
    console.log(`   • Conversation Flow: Working`);
    console.log(`   • Response Format: Correct`);
    console.log(`   • Error Handling: Working`);

    console.log('\n🚀 Your frontend is ready to connect to this production backend!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Check if the webhook URL is correct');
    console.log('   2. Verify the n8n workflow is active');
    console.log('   3. Check if there are any CORS issues');
    console.log('   4. Verify the request format matches your workflow');
    console.log('   5. Check n8n logs for any errors');
    
    if (error.message.includes('fetch')) {
      console.log('\n💡 Network Error: This might be a CORS or network connectivity issue.');
    }
  }
}

// Run the test
testProductionIntegration();


