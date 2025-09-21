// n8n Automation Integration Service
export interface N8nWebhookPayload {
  event: 'session_created' | 'session_updated' | 'message_sent' | 'tool_completed' | 'session_completed';
  sessionId: string;
  userId: string;
  data: any;
  timestamp: string;
}

export interface N8nWorkflowResponse {
  success: boolean;
  workflowId?: string;
  executionId?: string;
  data?: any;
  error?: string;
}

export class N8nService {
  private static baseUrl: string = import.meta.env.VITE_N8N_WEBHOOK_URL?.replace('/webhook/strategybot', '') || 'https://n8n.srv1016809.hstgr.cloud';
  private static apiKey: string = '';

  static initialize(config: { baseUrl?: string; apiKey?: string }) {
    if (config.baseUrl) this.baseUrl = config.baseUrl;
    if (config.apiKey) this.apiKey = config.apiKey;
  }

  // Trigger n8n webhook for various events
  static async triggerWebhook(event: N8nWebhookPayload['event'], sessionId: string, userId: string, data: any): Promise<N8nWorkflowResponse> {
    try {
      const payload: N8nWebhookPayload = {
        event,
        sessionId,
        userId,
        data,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(`${this.baseUrl}/webhook/strategybot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        workflowId: result.workflowId,
        executionId: result.executionId,
        data: result.data
      };
    } catch (error) {
      console.error('n8n webhook error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Execute specific n8n workflow
  static async executeWorkflow(workflowId: string, data: any): Promise<N8nWorkflowResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/workflows/${workflowId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ data })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        workflowId,
        executionId: result.executionId,
        data: result.data
      };
    } catch (error) {
      console.error('n8n workflow execution error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Get workflow execution status
  static async getExecutionStatus(executionId: string): Promise<N8nWorkflowResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/executions/${executionId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        executionId,
        data: result
      };
    } catch (error) {
      console.error('n8n execution status error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Send notification via n8n
  static async sendNotification(type: 'email' | 'slack' | 'discord' | 'teams', recipient: string, message: string, data?: any): Promise<N8nWorkflowResponse> {
    try {
      const payload = {
        type,
        recipient,
        message,
        data: {
          ...data,
          timestamp: new Date().toISOString(),
          source: 'strategybot'
        }
      };

      const response = await fetch(`${this.baseUrl}/webhook/notifications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error('n8n notification error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  // Generate report via n8n
  static async generateReport(sessionId: string, reportType: 'summary' | 'detailed' | 'export'): Promise<N8nWorkflowResponse> {
    try {
      const payload = {
        sessionId,
        reportType,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(`${this.baseUrl}/webhook/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return {
        success: true,
        data: result
      };
    } catch (error) {
      console.error('n8n report generation error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
}

// Predefined automation triggers
export const AutomationTriggers = {
  // Session lifecycle events
  onSessionCreated: (sessionId: string, userId: string, sessionData: any) => 
    N8nService.triggerWebhook('session_created', sessionId, userId, sessionData),
  
  onSessionUpdated: (sessionId: string, userId: string, updateData: any) => 
    N8nService.triggerWebhook('session_updated', sessionId, userId, updateData),
  
  onSessionCompleted: (sessionId: string, userId: string, completionData: any) => 
    N8nService.triggerWebhook('session_completed', sessionId, userId, completionData),
  
  // Message events
  onMessageSent: (sessionId: string, userId: string, messageData: any) => 
    N8nService.triggerWebhook('message_sent', sessionId, userId, messageData),
  
  // Tool completion events
  onToolCompleted: (sessionId: string, userId: string, toolData: any) => 
    N8nService.triggerWebhook('tool_completed', sessionId, userId, toolData),
};


