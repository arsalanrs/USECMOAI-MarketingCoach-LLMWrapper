import { supabase, TABLES, generateUserId, isOnline, getCachedData, setCachedData } from '../lib/supabase';
import {
  StrategyTool,
  ToolStep,
  StrategySession,
  SessionMessage,
  SessionExport,
  ApiResponse,
  PaginatedResponse,
  CreateSessionRequest,
  UpdateSessionRequest,
  SendMessageRequest,
} from '../types/supabase';
import { N8nService, AutomationTriggers } from './n8n';
import { n8nConfig, getAutomationRulesForTrigger, shouldTriggerAutomation } from '../config/n8n';

// Strategy Tools API - Now using static data (tools knowledge is in AI)
export class StrategyToolsService {
  static async getAllTools(): Promise<ApiResponse<StrategyTool[]>> {
    try {
      // Return static tools data since tools knowledge is now embedded in AI
      const staticTools: StrategyTool[] = [
        { id: '1', name: 'Vision Mapper', description: 'Define your marketing vision and strategic direction', category: 'discovery', icon_name: 'Target', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '2', name: 'Strategic Smart Goal Builder', description: 'Create SMART goals aligned with your business objectives', category: 'strategy', icon_name: 'Goal', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '3', name: 'Strategy-to-Action Roadmap', description: 'Transform strategy into actionable implementation plans', category: 'execution', icon_name: 'Route', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '4', name: 'Brand Position Audit', description: 'Analyze and optimize your brand positioning', category: 'analysis', icon_name: 'Building', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '5', name: 'Customer Clarity Canvas', description: 'Gain deep insights into your target customers', category: 'discovery', icon_name: 'User', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '6', name: 'Customer Journey Blueprint', description: 'Map the complete customer experience journey', category: 'analysis', icon_name: 'MapPin', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '7', name: 'Marketing Audit Checklist', description: 'Comprehensive audit of your current marketing efforts', category: 'analysis', icon_name: 'Clipboard', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '8', name: 'Root Cause Explorer', description: 'Identify and analyze root causes of marketing challenges', category: 'analysis', icon_name: 'SearchCheck', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '9', name: 'Priority Focus Grid', description: 'Prioritize marketing initiatives using strategic frameworks', category: 'strategy', icon_name: 'Grid3X3', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '10', name: 'RACI Clarity Chart', description: 'Define roles and responsibilities for marketing initiatives', category: 'execution', icon_name: 'Users2', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '11', name: 'KPI Builder Board', description: 'Design and track key performance indicators', category: 'optimization', icon_name: 'BarChart', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '12', name: 'Positioning Script Generator', description: 'Create compelling positioning statements and messaging', category: 'strategy', icon_name: 'MessageSquare', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '13', name: 'Experiment Builder Framework', description: 'Design and execute marketing experiments', category: 'execution', icon_name: 'FlaskConical', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '14', name: 'Analytics Setup Validator', description: 'Ensure proper analytics tracking and measurement', category: 'optimization', icon_name: 'Database', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '15', name: 'Data Integration Blueprint', description: 'Integrate data sources for comprehensive insights', category: 'optimization', icon_name: 'Network', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '16', name: 'Data Dashboard Wireframe', description: 'Design effective data visualization dashboards', category: 'optimization', icon_name: 'Layout', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '17', name: 'Insight-to-Action Framework', description: 'Convert data insights into actionable strategies', category: 'optimization', icon_name: 'Lightbulb', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' },
        { id: '18', name: 'Resource Planning Matrix', description: 'Plan and allocate marketing resources effectively', category: 'execution', icon_name: 'Calculator', color_scheme: '#0d9488', is_active: true, created_at: '', updated_at: '' }
      ];

      return { data: staticTools, error: null, success: true };
    } catch (error) {
      console.error('Unexpected error fetching strategy tools:', error);
      return { 
        data: [], 
        error: 'Failed to fetch strategy tools', 
        success: false 
      };
    }
  }

  static async getToolsByCategory(): Promise<ApiResponse<{ [category: string]: StrategyTool[] }>> {
    try {
      const response = await this.getAllTools();
      if (!response.success || !response.data) {
        return response as any;
      }

      // Group tools by category
      const groupedTools = response.data.reduce((acc, tool) => {
        const category = tool.category || 'other';
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(tool);
        return acc;
      }, {} as { [category: string]: StrategyTool[] });

      return { data: groupedTools, error: null, success: true };
    } catch (error) {
      console.error('Error grouping tools by category:', error);
      return { data: null, error: 'Failed to group tools by category', success: false };
    }
  }

  static async getToolsByCategoryType(categoryType: 'core' | 'advanced' | 'specialized'): Promise<ApiResponse<StrategyTool[]>> {
    try {
      const response = await this.getAllTools();
      if (!response.success || !response.data) {
        return response;
      }

      // Filter tools by category type
      const filteredTools = response.data.filter(tool => {
        const category = tool.category?.toLowerCase();
        switch (categoryType) {
          case 'core':
            return ['discovery', 'analysis', 'strategy'].includes(category || '');
          case 'advanced':
            return ['execution', 'optimization', 'measurement'].includes(category || '');
          case 'specialized':
            return ['automation', 'integration', 'custom'].includes(category || '');
          default:
            return false;
        }
      });

      return { data: filteredTools, error: null, success: true };
    } catch (error) {
      console.error('Error filtering tools by category type:', error);
      return { data: null, error: 'Failed to filter tools by category type', success: false };
    }
  }

  static async getToolById(toolId: string): Promise<ApiResponse<StrategyTool>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.STRATEGY_TOOLS)
        .select('*')
        .eq('id', toolId)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to fetch tool', success: false };
    }
  }

  static async getToolSteps(toolId: string): Promise<ApiResponse<ToolStep[]>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.TOOL_STEPS)
        .select('*')
        .eq('tool_id', toolId)
        .order('step_number');

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to fetch tool steps', success: false };
    }
  }
}

// Strategy Sessions API
export class StrategySessionsService {
  static async createSession(request: CreateSessionRequest): Promise<ApiResponse<StrategySession>> {
    try {
      const userId = request.user_id || generateUserId();
      const sessionData = {
        session_id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        user_id: userId,
        project_id: request.project_id || null,
        status: 'active' as const,
        phase: 'discovery',
        progress: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.STRATEGY_SESSIONS)
        .insert([sessionData])
        .select()
        .single();

      if (error) {
        // Handle foreign key constraint errors gracefully
        if (error.message.includes('foreign key') || error.message.includes('constraint')) {
          console.warn('Foreign key constraint error - using fallback session creation');
          return { 
            data: {
              session_id: `fallback_${Date.now()}`,
              user_id: userId,
              project_id: request.project_id || null,
              status: 'active',
              phase: 'discovery',
              progress: 0,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            } as StrategySession, 
            error: null, 
            success: true 
          };
        }
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to create session', success: false };
    }
  }

  static async getSessionById(sessionId: string): Promise<ApiResponse<StrategySession>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.STRATEGY_SESSIONS)
        .select('*')
        .eq('session_id', sessionId)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to fetch session', success: false };
    }
  }

  static async getUserSessions(userId?: string): Promise<ApiResponse<StrategySession[]>> {
    try {
      const actualUserId = userId || generateUserId();
      
      const { data, error } = await supabase
        .from(TABLES.STRATEGY_SESSIONS)
        .select('*')
        .eq('user_id', actualUserId)
        .order('updated_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to fetch user sessions', success: false };
    }
  }

  static async updateSession(sessionId: string, updates: UpdateSessionRequest): Promise<ApiResponse<StrategySession>> {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.STRATEGY_SESSIONS)
        .update(updateData)
        .eq('session_id', sessionId)
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to update session', success: false };
    }
  }

  static async deleteSession(sessionId: string): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase
        .from(TABLES.STRATEGY_SESSIONS)
        .delete()
        .eq('session_id', sessionId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: true, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to delete session', success: false };
    }
  }
}

// Session Messages API
export class SessionMessagesService {
  static async sendMessage(request: SendMessageRequest): Promise<ApiResponse<SessionMessage>> {
    try {
      const messageData = {
        session_id: request.session_id,
        role: request.sender,
        content: request.message,
        message_type: request.message_type || 'text',
        metadata: request.metadata || null,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.STRATEGY_MESSAGES)
        .insert([messageData])
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to send message', success: false };
    }
  }

  static async getSessionMessages(sessionId: string): Promise<ApiResponse<SessionMessage[]>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.STRATEGY_MESSAGES)
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: true });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to fetch messages', success: false };
    }
  }

  static async clearSessionMessages(sessionId: string): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase
        .from(TABLES.STRATEGY_MESSAGES)
        .delete()
        .eq('session_id', sessionId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: true, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to clear messages', success: false };
    }
  }
}

// Session Exports API
export class SessionExportsService {
  static async createExport(sessionId: string, exportType: 'pdf' | 'docx' | 'json'): Promise<ApiResponse<SessionExport>> {
    try {
      // This would typically generate the actual file and upload it
      // For now, we'll create a placeholder export record
      const exportData = {
        session_id: sessionId,
        export_type: exportType,
        file_url: `https://example.com/exports/${sessionId}.${exportType}`,
        file_size: 0, // Would be calculated from actual file
      };

      const { data, error } = await supabase
        .from(TABLES.SESSION_EXPORTS)
        .insert([exportData])
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to create export', success: false };
    }
  }

  static async getSessionExports(sessionId: string): Promise<ApiResponse<SessionExport[]>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.SESSION_EXPORTS)
        .select('*')
        .eq('session_id', sessionId)
        .order('created_at', { ascending: false });

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      return { data: null, error: 'Failed to fetch exports', success: false };
    }
  }
}

// Combined API service
export class SupabaseAPI {
  static tools = StrategyToolsService;
  static sessions = StrategySessionsService;
  static messages = SessionMessagesService;
  static exports = SessionExportsService;

  // Health check
  static async healthCheck(): Promise<ApiResponse<boolean>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.USERS)
        .select('id')
        .limit(1);

      if (error) {
        return { data: false, error: error.message, success: false };
      }

      return { data: true, error: null, success: true };
    } catch (error) {
      return { data: false, error: 'Database connection failed', success: false };
    }
  }
}
