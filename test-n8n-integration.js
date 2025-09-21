#!/usr/bin/env node

/**
 * Test script for n8n webhook integration
 * This script tests the connection between the frontend and n8n webhook
 */

const fetch = require('node-fetch');

const N8N_WEBHOOK_URL = 'http://localhost:5678/webhook/strategybot';

async function testN8nIntegration() {
  console.log('🧪 Testing n8n Webhook Integration\n');

  try {
    // Test 1: Create new session
    console.log('1. Testing session creation...');
    const createSessionResponse = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action: 'create_session',
        message: 'Hello, I need help with my marketing strategy',
        timestamp: new Date().toISOString()
      })
    });

    if (!createSessionResponse.ok) {
      throw new Error(`HTTP error! status: ${createSessionResponse.status}`);
    }

    const createSessionData = await createSessionResponse.json();
    console.log('✅ Session created:', createSessionData.session_id);
    
    const sessionId = createSessionData.session_id;

    // Test 2: Send message to existing session
    console.log('\n2. Testing message sending...');
    const sendMessageResponse = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action: 'send_message',
        session_id: sessionId,
        message: 'I want to launch a new product',
        timestamp: new Date().toISOString()
      })
    });

    if (!sendMessageResponse.ok) {
      throw new Error(`HTTP error! status: ${sendMessageResponse.status}`);
    }

    const sendMessageData = await sendMessageResponse.json();
    console.log('✅ Message sent:', sendMessageData.bot_message?.substring(0, 100) + '...');

    // Test 3: Get available tools
    console.log('\n3. Testing tools retrieval...');
    const getToolsResponse = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action: 'get_tools',
        message: '',
        timestamp: new Date().toISOString()
      })
    });

    if (!getToolsResponse.ok) {
      throw new Error(`HTTP error! status: ${getToolsResponse.status}`);
    }

    const getToolsData = await getToolsResponse.json();
    console.log('✅ Tools retrieved:', getToolsData.tools?.length || 0, 'tools available');

    // Test 4: Get session status
    console.log('\n4. Testing session retrieval...');
    const getSessionResponse = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        action: 'get_session',
        session_id: sessionId,
        message: '',
        timestamp: new Date().toISOString()
      })
    });

    if (!getSessionResponse.ok) {
      throw new Error(`HTTP error! status: ${getSessionResponse.status}`);
    }

    const getSessionData = await getSessionResponse.json();
    console.log('✅ Session retrieved:', getSessionData.session_id);

    console.log('\n🎉 All tests passed! n8n integration is working correctly.');
    console.log('\n📋 Test Summary:');
    console.log(`   • Session ID: ${sessionId}`);
    console.log(`   • Bot Response: ${sendMessageData.bot_message?.substring(0, 50)}...`);
    console.log(`   • Tools Available: ${getToolsData.tools?.length || 0}`);
    console.log(`   • Session Status: ${getSessionData.status || 'active'}`);

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   1. Make sure n8n is running on http://localhost:5678');
    console.log('   2. Check that your n8n workflow is active');
    console.log('   3. Verify the webhook URL is correct');
    console.log('   4. Check n8n logs for any errors');
  }
}

// Run the test
testN8nIntegration();


