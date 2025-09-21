#!/usr/bin/env node

/**
 * Test New N8N Workflow
 * This script tests the new workflow with your Supabase project
 */

const webhookUrl = 'https://your-n8n-instance.com/webhook/strategybot'; // Update this with your actual N8N webhook URL

async function testWorkflow() {
  console.log('🧪 Testing New N8N Workflow...');
  console.log('Webhook URL:', webhookUrl);
  console.log('');

  // Test 1: Create new session
  console.log('📝 Test 1: Creating new session...');
  try {
    const response1 = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: 'Hello, I need help with my marketing strategy',
        action: 'create_session'
      })
    });

    if (response1.ok) {
      const result1 = await response1.json();
      console.log('✅ New session created successfully!');
      console.log('Session ID:', result1.session_id);
      console.log('AI Response:', result1.message);
      console.log('');

      // Test 2: Continue conversation
      console.log('💬 Test 2: Continuing conversation...');
      const response2 = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: 'My brand messaging is inconsistent across channels',
          session_id: result1.session_id
        })
      });

      if (response2.ok) {
        const result2 = await response2.json();
        console.log('✅ Conversation continued successfully!');
        console.log('AI Response:', result2.message);
        console.log('Session Info:', result2.session_info);
        console.log('');
        console.log('🎉 Workflow is working correctly!');
      } else {
        console.log('❌ Conversation continuation failed:', response2.status);
      }
    } else {
      console.log('❌ Session creation failed:', response1.status);
      const error = await response1.text();
      console.log('Error:', error);
    }
  } catch (error) {
    console.log('❌ Test failed:', error.message);
    console.log('');
    console.log('Please check:');
    console.log('1. Your N8N webhook URL is correct');
    console.log('2. The workflow is active');
    console.log('3. Supabase credentials are updated');
    console.log('4. OpenAI credentials are updated');
  }
}

// Instructions
console.log('🔧 N8N Workflow Setup Instructions');
console.log('==================================');
console.log('');
console.log('1. Update webhook URL in this script (line 6)');
console.log('2. Make sure your workflow is active in N8N');
console.log('3. Verify all Supabase nodes have correct credentials');
console.log('4. Verify OpenAI node has correct API key');
console.log('5. Run this test: node test-new-workflow.js');
console.log('');

// Uncomment the line below to run the test
// testWorkflow();
