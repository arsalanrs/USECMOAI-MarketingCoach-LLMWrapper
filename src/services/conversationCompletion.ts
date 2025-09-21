import { SupabaseAPI } from './supabase';
import { UserProjectsService } from './userProjects';
// Removed useSimpleAuth import - this is a service file, not a React component
import { StrategySession, SessionMessage, UserProject } from '../types/supabase';

export interface ConversationSummary {
  id: string;
  sessionId: string;
  summary: string;
  keyInsights: string[];
  recommendations: string[];
  nextSteps: string[];
  toolsUsed: string[];
  createdAt: string;
}

export interface FinalOutput {
  id: string;
  sessionId: string;
  title: string;
  executiveSummary: string;
  detailedAnalysis: string;
  recommendations: string[];
  implementationPlan: string[];
  metrics: {
    name: string;
    current: string;
    target: string;
    timeline: string;
  }[];
  resources: string[];
  risks: string[];
  createdAt: string;
}

export class ConversationCompletionService {
  // Check if a conversation should be marked as complete
  static shouldCompleteConversation(session: StrategySession, messages: SessionMessage[]): boolean {
    // Check if progress is 100%
    if (session.progress_percentage >= 100) {
      return true;
    }

    // Check if status is already completed
    if (session.status === 'completed') {
      return true;
    }

    // Check for completion keywords in recent messages
    const recentMessages = messages.slice(-5); // Last 5 messages
    const completionKeywords = [
      'complete', 'finished', 'done', 'conclusion', 'summary',
      'final', 'wrap up', 'end', 'conclude', 'finished'
    ];

    const hasCompletionKeywords = recentMessages.some(message => 
      completionKeywords.some(keyword => 
        message.message.toLowerCase().includes(keyword)
      )
    );

    // Check if we have enough conversation data
    const hasMinimumData = messages.length >= 10; // At least 10 messages

    return hasCompletionKeywords && hasMinimumData;
  }

  // Generate conversation summary
  static async generateSummary(sessionId: string, messages: SessionMessage[]): Promise<ConversationSummary> {
    try {
      // Extract key information from messages
      const userMessages = messages.filter(m => m.sender === 'user');
      const botMessages = messages.filter(m => m.sender === 'bot');

      // Create a summary based on conversation flow
      const summary = this.createConversationSummary(userMessages, botMessages);
      const keyInsights = this.extractKeyInsights(messages);
      const recommendations = this.generateRecommendations(messages);
      const nextSteps = this.generateNextSteps(messages);
      const toolsUsed = this.extractToolsUsed(messages);

      return {
        id: `summary_${sessionId}_${Date.now()}`,
        sessionId,
        summary,
        keyInsights,
        recommendations,
        nextSteps,
        toolsUsed,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating summary:', error);
      throw new Error('Failed to generate conversation summary');
    }
  }

  // Generate final output document
  static async generateFinalOutput(sessionId: string, messages: SessionMessage[], session: StrategySession): Promise<FinalOutput> {
    try {
      const summary = await this.generateSummary(sessionId, messages);
      
      const title = `${session.session_name} - Strategy Analysis`;
      const executiveSummary = this.createExecutiveSummary(summary, session);
      const detailedAnalysis = this.createDetailedAnalysis(messages, session);
      const recommendations = summary.recommendations;
      const implementationPlan = this.createImplementationPlan(summary);
      const metrics = this.extractMetrics(messages);
      const resources = this.extractResources(messages);
      const risks = this.identifyRisks(messages);

      return {
        id: `output_${sessionId}_${Date.now()}`,
        sessionId,
        title,
        executiveSummary,
        detailedAnalysis,
        recommendations,
        implementationPlan,
        metrics,
        resources,
        risks,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('Error generating final output:', error);
      throw new Error('Failed to generate final output');
    }
  }

  // Mark session as completed
  static async completeSession(sessionId: string, userId: string): Promise<boolean> {
    try {
      const response = await SupabaseAPI.sessions.updateSession(sessionId, {
        status: 'completed',
        progress_percentage: 100,
        updated_at: new Date().toISOString(),
      });

      return response.success;
    } catch (error) {
      console.error('Error completing session:', error);
      return false;
    }
  }

  // Save final output to user's project
  static async saveToProject(sessionId: string, userId: string, projectId: number): Promise<boolean> {
    try {
      const response = await UserProjectsService.addSessionToProject(projectId, userId, sessionId);
      return response.success;
    } catch (error) {
      console.error('Error saving to project:', error);
      return false;
    }
  }

  // Private helper methods
  private static createConversationSummary(userMessages: SessionMessage[], botMessages: SessionMessage[]): string {
    const topics = this.extractTopics(userMessages);
    const challenges = this.extractChallenges(userMessages);
    const solutions = this.extractSolutions(botMessages);

    return `This conversation covered ${topics.length} main topics: ${topics.join(', ')}. The user discussed challenges including ${challenges.join(', ')}. The AI provided solutions and recommendations including ${solutions.join(', ')}.`;
  }

  private static extractKeyInsights(messages: SessionMessage[]): string[] {
    const insights: string[] = [];
    
    // Look for insights in bot messages
    const botMessages = messages.filter(m => m.sender === 'bot');
    botMessages.forEach(message => {
      if (message.message.includes('insight') || message.message.includes('key finding')) {
        insights.push(message.message);
      }
    });

    return insights.slice(0, 5); // Limit to 5 insights
  }

  private static generateRecommendations(messages: SessionMessage[]): string[] {
    const recommendations: string[] = [];
    
    const botMessages = messages.filter(m => m.sender === 'bot');
    botMessages.forEach(message => {
      if (message.message.includes('recommend') || message.message.includes('suggest')) {
        recommendations.push(message.message);
      }
    });

    return recommendations.slice(0, 5); // Limit to 5 recommendations
  }

  private static generateNextSteps(messages: SessionMessage[]): string[] {
    const nextSteps: string[] = [];
    
    const botMessages = messages.filter(m => m.sender === 'bot');
    botMessages.forEach(message => {
      if (message.message.includes('next step') || message.message.includes('action item')) {
        nextSteps.push(message.message);
      }
    });

    return nextSteps.slice(0, 5); // Limit to 5 next steps
  }

  private static extractToolsUsed(messages: SessionMessage[]): string[] {
    const tools: string[] = [];
    
    messages.forEach(message => {
      if (message.metadata?.tool_name) {
        tools.push(message.metadata.tool_name);
      }
    });

    return [...new Set(tools)]; // Remove duplicates
  }

  private static createExecutiveSummary(summary: ConversationSummary, session: StrategySession): string {
    return `Executive Summary for ${session.session_name}: ${summary.summary} Key insights include ${summary.keyInsights.slice(0, 2).join(' and ')}. The main recommendations are ${summary.recommendations.slice(0, 2).join(' and ')}.`;
  }

  private static createDetailedAnalysis(messages: SessionMessage[], session: StrategySession): string {
    const totalMessages = messages.length;
    const userMessages = messages.filter(m => m.sender === 'user').length;
    const botMessages = messages.filter(m => m.sender === 'bot').length;
    
    return `Detailed analysis of the ${session.session_name} session. The conversation consisted of ${totalMessages} total messages (${userMessages} from user, ${botMessages} from AI). The session progressed through various stages of strategy development and analysis.`;
  }

  private static createImplementationPlan(summary: ConversationSummary): string[] {
    return summary.nextSteps.map((step, index) => `${index + 1}. ${step}`);
  }

  private static extractMetrics(messages: SessionMessage[]): FinalOutput['metrics'] {
    const metrics: FinalOutput['metrics'] = [];
    
    // Look for metrics mentioned in messages
    messages.forEach(message => {
      if (message.message.includes('metric') || message.message.includes('KPI')) {
        // This is a simplified extraction - in a real implementation,
        // you'd use NLP to extract structured metrics
        metrics.push({
          name: 'Performance Metric',
          current: 'To be determined',
          target: 'To be set',
          timeline: '3-6 months'
        });
      }
    });

    return metrics.slice(0, 3); // Limit to 3 metrics
  }

  private static extractResources(messages: SessionMessage[]): string[] {
    const resources: string[] = [];
    
    messages.forEach(message => {
      if (message.message.includes('resource') || message.message.includes('budget')) {
        resources.push(message.message);
      }
    });

    return resources.slice(0, 5); // Limit to 5 resources
  }

  private static identifyRisks(messages: SessionMessage[]): string[] {
    const risks: string[] = [];
    
    messages.forEach(message => {
      if (message.message.includes('risk') || message.message.includes('challenge')) {
        risks.push(message.message);
      }
    });

    return risks.slice(0, 5); // Limit to 5 risks
  }

  private static extractTopics(messages: SessionMessage[]): string[] {
    const topics: string[] = [];
    
    // Simple topic extraction - in a real implementation, you'd use more sophisticated NLP
    const topicKeywords = ['marketing', 'strategy', 'campaign', 'audience', 'budget', 'goals'];
    
    messages.forEach(message => {
      topicKeywords.forEach(keyword => {
        if (message.message.toLowerCase().includes(keyword) && !topics.includes(keyword)) {
          topics.push(keyword);
        }
      });
    });

    return topics;
  }

  private static extractChallenges(messages: SessionMessage[]): string[] {
    const challenges: string[] = [];
    
    messages.forEach(message => {
      if (message.message.includes('challenge') || message.message.includes('problem')) {
        challenges.push(message.message.substring(0, 100) + '...');
      }
    });

    return challenges.slice(0, 3); // Limit to 3 challenges
  }

  private static extractSolutions(messages: SessionMessage[]): string[] {
    const solutions: string[] = [];
    
    messages.forEach(message => {
      if (message.message.includes('solution') || message.message.includes('recommend')) {
        solutions.push(message.message.substring(0, 100) + '...');
      }
    });

    return solutions.slice(0, 3); // Limit to 3 solutions
  }
}
