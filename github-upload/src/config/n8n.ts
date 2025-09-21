// n8n Configuration
export interface N8nConfig {
  baseUrl: string;
  apiKey: string;
  webhooks: {
    strategybot: string;
    notifications: string;
    reports: string;
  };
  workflows: {
    sessionCreated: string;
    sessionCompleted: string;
    toolCompleted: string;
    reportGeneration: string;
    notificationSender: string;
  };
  enabled: boolean;
}

// Default configuration - update these with your n8n instance details
export const n8nConfig: N8nConfig = {
  baseUrl: import.meta.env.VITE_N8N_WEBHOOK_URL?.replace('/webhook/strategybot', '') || 'https://n8n.srv1016809.hstgr.cloud',
  apiKey: import.meta.env.VITE_N8N_API_KEY || '',
  webhooks: {
    strategybot: import.meta.env.VITE_N8N_WEBHOOK_URL || 'https://n8n.srv1016809.hstgr.cloud/webhook/strategybot',
    notifications: '/webhook/notifications',
    reports: '/webhook/reports'
  },
  workflows: {
    sessionCreated: 'session-created-workflow',
    sessionCompleted: 'session-completed-workflow',
    toolCompleted: 'tool-completed-workflow',
    reportGeneration: 'report-generation-workflow',
    notificationSender: 'notification-sender-workflow'
  },
  enabled: import.meta.env.VITE_N8N_ENABLED === 'true'
};

// Automation rules configuration
export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: string;
  conditions: {
    sessionProgress?: number;
    toolId?: string;
    messageCount?: number;
    timeElapsed?: number; // in minutes
  };
  actions: {
    type: 'notification' | 'report' | 'workflow' | 'webhook';
    config: any;
  }[];
  enabled: boolean;
}

export const defaultAutomationRules: AutomationRule[] = [
  {
    id: 'welcome-notification',
    name: 'Welcome Notification',
    description: 'Send welcome email when user creates first session',
    trigger: 'session_created',
    conditions: {
      messageCount: 1
    },
    actions: [
      {
        type: 'notification',
        config: {
          type: 'email',
          template: 'welcome',
          subject: 'Welcome to StrategyBot!'
        }
      }
    ],
    enabled: true
  },
  {
    id: 'progress-reminder',
    name: 'Progress Reminder',
    description: 'Send reminder when session is paused for 24 hours',
    trigger: 'session_updated',
    conditions: {
      timeElapsed: 1440, // 24 hours
      sessionProgress: 50
    },
    actions: [
      {
        type: 'notification',
        config: {
          type: 'email',
          template: 'progress-reminder',
          subject: 'Continue your marketing strategy'
        }
      }
    ],
    enabled: true
  },
  {
    id: 'completion-celebration',
    name: 'Completion Celebration',
    description: 'Send congratulations and summary when session is completed',
    trigger: 'session_completed',
    conditions: {
      sessionProgress: 100
    },
    actions: [
      {
        type: 'notification',
        config: {
          type: 'email',
          template: 'completion',
          subject: 'Congratulations! Your strategy is ready'
        }
      },
      {
        type: 'report',
        config: {
          type: 'summary',
          format: 'pdf'
        }
      }
    ],
    enabled: true
  },
  {
    id: 'tool-completion-followup',
    name: 'Tool Completion Follow-up',
    description: 'Send follow-up when specific tools are completed',
    trigger: 'tool_completed',
    conditions: {
      toolId: 'vision-mapper'
    },
    actions: [
      {
        type: 'notification',
        config: {
          type: 'slack',
          channel: '#marketing-strategies',
          message: 'New vision mapping completed!'
        }
      }
    ],
    enabled: true
  }
];

// Helper functions
export const getAutomationRulesForTrigger = (trigger: string): AutomationRule[] => {
  return defaultAutomationRules.filter(rule => 
    rule.enabled && rule.trigger === trigger
  );
};

export const shouldTriggerAutomation = (rule: AutomationRule, data: any): boolean => {
  const { conditions } = rule;
  
  // Check session progress condition
  if (conditions.sessionProgress !== undefined) {
    if (data.sessionProgress < conditions.sessionProgress) {
      return false;
    }
  }
  
  // Check tool ID condition
  if (conditions.toolId !== undefined) {
    if (data.toolId !== conditions.toolId) {
      return false;
    }
  }
  
  // Check message count condition
  if (conditions.messageCount !== undefined) {
    if (data.messageCount < conditions.messageCount) {
      return false;
    }
  }
  
  // Check time elapsed condition
  if (conditions.timeElapsed !== undefined) {
    const timeElapsed = Date.now() - new Date(data.sessionCreatedAt).getTime();
    const timeElapsedMinutes = timeElapsed / (1000 * 60);
    if (timeElapsedMinutes < conditions.timeElapsed) {
      return false;
    }
  }
  
  return true;
};
