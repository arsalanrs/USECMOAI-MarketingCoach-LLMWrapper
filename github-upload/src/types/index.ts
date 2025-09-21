export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  type?: 'text' | 'tool' | 'recommendation';
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  messages: Message[];
  currentStep: string;
  progress: number;
  recommendedTool?: string;
}

export interface MarketingTool {
  id: string;
  name: string;
  description: string;
  category: 'discovery' | 'analysis' | 'strategy' | 'execution' | 'optimization';
  icon: string;
  steps: string[];
  questions: string[];
}

export interface UserSettings {
  name: string;
  email: string;
  company: string;
  industry: string;
  preferences: {
    notifications: boolean;
    autoSave: boolean;
  };
}

export interface ConversationState {
  currentStep: 'challenge' | 'metrics' | 'baseline' | 'audience' | 'constraints' | 'assets' | 'tool_selection' | 'tool_execution';
  challenge?: string;
  metrics?: string;
  baseline?: string;
  audience?: string;
  constraints?: string;
  assets?: string;
  recommendedTool?: string;
  progress: number;
}
