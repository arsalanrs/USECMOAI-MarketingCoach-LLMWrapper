// Local AI service for fallback when n8n is not available
export interface LocalAIResponse {
  message: string;
  status: 'success' | 'error';
}

export class LocalAIService {
  // Simple marketing strategy responses based on conversation context
  private static getMarketingResponse(userInput: string, conversationHistory: string): string {
    const input = userInput.toLowerCase();
    const history = conversationHistory.toLowerCase();
    
    // Check for common marketing challenges
    if (input.includes('audience') || input.includes('target') || input.includes('customer')) {
      return "Understanding your target audience is crucial. Let's dive deeper - can you describe your ideal customer? What are their pain points, demographics, and behaviors?";
    }
    
    if (input.includes('brand') || input.includes('positioning') || input.includes('identity')) {
      return "Brand positioning is key to standing out. What makes your product or service unique? How do you want customers to perceive your brand compared to competitors?";
    }
    
    if (input.includes('content') || input.includes('social media') || input.includes('marketing')) {
      return "Content strategy drives engagement. What type of content resonates with your audience? Are you focusing on educational, promotional, or entertainment content?";
    }
    
    if (input.includes('budget') || input.includes('cost') || input.includes('roi') || input.includes('investment')) {
      return "Budget allocation is critical for marketing success. What's your current marketing budget? How are you measuring ROI on your marketing investments?";
    }
    
    if (input.includes('lead') || input.includes('conversion') || input.includes('sales')) {
      return "Lead generation and conversion optimization are essential. What's your current conversion rate? Where are you losing potential customers in your funnel?";
    }
    
    if (input.includes('competitor') || input.includes('competition') || input.includes('market')) {
      return "Competitive analysis helps you find opportunities. Who are your main competitors? What are they doing well that you could learn from or improve upon?";
    }
    
    if (input.includes('goal') || input.includes('objective') || input.includes('target')) {
      return "Clear goals drive focused strategies. What specific marketing outcomes are you trying to achieve? Are you looking to increase awareness, generate leads, or drive sales?";
    }
    
    if (input.includes('problem') || input.includes('challenge') || input.includes('issue') || input.includes('struggle')) {
      return "I understand you're facing marketing challenges. Let's break this down systematically. What's the biggest obstacle preventing you from achieving your marketing goals?";
    }
    
    // Default responses based on conversation length
    const messageCount = (conversationHistory.match(/user:/g) || []).length;
    
    if (messageCount <= 2) {
      return "I'm here to help you solve your marketing challenges. To provide the best guidance, I need to understand your situation better. What specific marketing problem are you trying to solve?";
    } else if (messageCount <= 5) {
      return "Based on what you've shared, let's focus on actionable solutions. What's the most important outcome you want to achieve with your marketing efforts?";
    } else {
      return "We've covered some good ground. Let me help you create a focused action plan. What's the next step you'd like to take to move forward with your marketing strategy?";
    }
  }
  
  static async sendMessage(userInput: string, conversationHistory: string): Promise<LocalAIResponse> {
    try {
      // Simulate AI processing time
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
      
      const response = this.getMarketingResponse(userInput, conversationHistory);
      
      return {
        message: response,
        status: 'success'
      };
    } catch (error) {
      console.error('Local AI error:', error);
      return {
        message: "I apologize, but I'm having trouble processing your request right now. Could you please rephrase your question?",
        status: 'error'
      };
    }
  }
}
