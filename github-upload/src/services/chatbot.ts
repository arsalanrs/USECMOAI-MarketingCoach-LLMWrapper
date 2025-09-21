// StrategyBot Chat Service - Integration with n8n workflow
export interface ChatMessage {
  id: string;
  message: string;
  sender: 'user' | 'bot';
  timestamp: string;
  sessionId?: string;
  phase?: string;
  progress?: number;
  stepInfo?: string;
  toolRecommendation?: string;
  toolExecution?: boolean;
}

export interface ChatSession {
  id: string;
  status: 'active' | 'completed';
  phase: string;
  progress: number;
  stepInfo: string;
  toolRecommendation?: string;
  toolExecution?: boolean;
  createdAt: string;
  lastMessageAt: string;
}

export interface ChatResponse {
  status: string;
  session_id: string;
  message?: string;
  bot_message?: string;
  phase?: string;
  progress?: number;
  step_info?: string;
  tool_recommendation?: string;
  tool_execution?: boolean;
  tools?: any[];
}

export class ChatbotService {
  private static n8nWebhookUrl: string;
  private static isOnline: boolean = navigator.onLine;

  static initialize() {
    // Get webhook URL from environment variables
    this.n8nWebhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/strategybot';
    
    // Monitor online status
    window.addEventListener('online', () => {
      this.isOnline = true;
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  // Start a new chat session
  static async startSession(userMessage: string): Promise<ChatResponse> {
    try {
      if (!this.isOnline) {
        throw new Error('You are currently offline. Please check your internet connection.');
      }

      const payload = {
        action: 'create_session',
        message: userMessage,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(this.n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ChatResponse = await response.json();
      
      // Store session in localStorage for offline access
      if (result.session_id) {
        localStorage.setItem('current_session_id', result.session_id);
      }

      return result;
    } catch (error) {
      console.error('Failed to start session:', error);
      throw error;
    }
  }

  // Send a message in existing session
  static async sendMessage(sessionId: string, message: string): Promise<ChatResponse> {
    try {
      if (!this.isOnline) {
        // Store message for when back online
        this.storeOfflineMessage(sessionId, message);
        throw new Error('You are currently offline. Your message will be sent when you reconnect.');
      }

      const payload = {
        action: 'send_message',
        session_id: sessionId,
        message: message,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(this.n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ChatResponse = await response.json();
      return result;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }

  // Get available tools
  static async getTools(): Promise<ChatResponse> {
    try {
      if (!this.isOnline) {
        // Return cached tools if available
        const cachedTools = localStorage.getItem('cached_tools');
        if (cachedTools) {
          return {
            status: 'tools_retrieved',
            session_id: '',
            tools: JSON.parse(cachedTools)
          };
        }
        throw new Error('You are currently offline and no cached tools are available.');
      }

      const payload = {
        action: 'get_tools',
        timestamp: new Date().toISOString()
      };

      const response = await fetch(this.n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ChatResponse = await response.json();
      
      // Cache tools for offline use
      if (result.tools) {
        localStorage.setItem('cached_tools', JSON.stringify(result.tools));
      }

      return result;
    } catch (error) {
      console.error('Failed to get tools:', error);
      throw error;
    }
  }

  // Get session status
  static async getSession(sessionId: string): Promise<ChatResponse> {
    try {
      if (!this.isOnline) {
        // Return cached session if available
        const cachedSession = localStorage.getItem(`session_${sessionId}`);
        if (cachedSession) {
          return JSON.parse(cachedSession);
        }
        throw new Error('You are currently offline and no cached session is available.');
      }

      const payload = {
        action: 'get_session',
        session_id: sessionId,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(this.n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ChatResponse = await response.json();
      
      // Cache session for offline use
      if (result.session_id) {
        localStorage.setItem(`session_${sessionId}`, JSON.stringify(result));
      }

      return result;
    } catch (error) {
      console.error('Failed to get session:', error);
      throw error;
    }
  }

  // Store message for offline sending
  private static storeOfflineMessage(sessionId: string, message: string): void {
    const offlineMessages = JSON.parse(localStorage.getItem('offline_messages') || '[]');
    offlineMessages.push({
      sessionId,
      message,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('offline_messages', JSON.stringify(offlineMessages));
  }

  // Send offline messages when back online
  static async sendOfflineMessages(): Promise<void> {
    if (!this.isOnline) return;

    const offlineMessages = JSON.parse(localStorage.getItem('offline_messages') || '[]');
    
    for (const offlineMessage of offlineMessages) {
      try {
        await this.sendMessage(offlineMessage.sessionId, offlineMessage.message);
      } catch (error) {
        console.error('Failed to send offline message:', error);
      }
    }

    // Clear offline messages after sending
    localStorage.removeItem('offline_messages');
  }

  // Get current session ID
  static getCurrentSessionId(): string | null {
    return localStorage.getItem('current_session_id');
  }

  // Clear current session
  static clearCurrentSession(): void {
    localStorage.removeItem('current_session_id');
  }

  // Check if user is online
  static getOnlineStatus(): boolean {
    return this.isOnline;
  }
}
