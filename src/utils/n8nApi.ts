// Vercel API utility functions for chatbot integration (replaces n8n)

export interface ApiMessageRequest {
  session_id?: string;
  message: string;
  action?: 'create_session' | 'send_message';
  user_id?: string;
  conversation_history?: Array<{
    sender: 'user' | 'bot';
    message: string;
    timestamp: string;
  }>;
}

export interface ApiMessageResponse {
  status: string;
  session_id?: string;
  message?: string;
  session_info?: {
    phase?: string;
    progress?: number;
    step_info?: string;
    tool_recommendation?: string;
    tool_execution?: boolean;
  };
  available_tools?: any[];
  error?: string;
}

// Get API URL - use n8n webhook directly
const getApiUrl = (): string => {
  // Use environment variable or fallback to new n8n webhook URL
  return import.meta.env.VITE_N8N_WEBHOOK_URL || 'https://n8n.srv1016809.hstgr.cloud/webhook/strategybot';
};

// Send message to Vercel API
export async function sendMessageToBot(sessionId: string | undefined, message: string, conversationHistory?: Array<{sender: 'user' | 'bot', message: string, timestamp: string}>, userId?: string): Promise<ApiMessageResponse> {
  const apiUrl = getApiUrl();
  
  const payload: ApiMessageRequest = {
    session_id: sessionId,
    message: message,
    action: 'send_message',
    user_id: userId, // Add user_id to payload
    conversation_history: conversationHistory
  };

  console.log('🚀 Sending to Vercel API:', apiUrl);
  console.log('📤 Payload:', payload);

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    console.log('📡 Response status:', res.status);

    if (!res.ok) {
      const errorText = await res.text();
      console.error('❌ HTTP error response:', errorText);
      throw new Error(`HTTP error! status: ${res.status}, body: ${errorText}`);
    }

    const data: ApiMessageResponse = await res.json();
    console.log('✅ API response:', data);
    return data;
  } catch (error) {
    console.error('❌ Error sending message to API:', error);
    throw error;
  }
}

// Create new session via Vercel API
export async function createSession(message: string): Promise<ApiMessageResponse> {
  const apiUrl = getApiUrl();
  
  const payload: ApiMessageRequest = {
    message: message,
    action: 'create_session'
  };

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data: ApiMessageResponse = await res.json();
    return data;
  } catch (error) {
    console.error('Error creating session via API:', error);
    throw error;
  }
}

// Get available tools via Vercel API
export async function getToolsFromN8n(): Promise<ApiMessageResponse> {
  const apiUrl = getApiUrl();
  
  const payload: ApiMessageRequest = {
    message: '',
    action: 'create_session'
  };

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data: ApiMessageResponse = await res.json();
    return data;
  } catch (error) {
    console.error('Error getting tools from API:', error);
    throw error;
  }
}

// Get session status via Vercel API (not needed with current implementation)
export async function getSessionFromN8n(sessionId: string): Promise<ApiMessageResponse> {
  // This function is not needed with the current Vercel API implementation
  // Sessions are managed in-memory
  return {
    status: 'success',
    session_id: sessionId,
    message: 'Session status not available in current implementation'
  };
}
