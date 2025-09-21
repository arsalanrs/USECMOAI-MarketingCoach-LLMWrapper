// Vercel API Route for AI Marketing Strategy Coach
// This replaces the n8n workflow completely

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { action, session_id, message, user_id } = req.body;

    console.log('=== AI MARKETING COACH API ===');
    console.log('Action:', action);
    console.log('Session ID:', session_id);
    console.log('Message:', message);

    // Hardcoded 18 Marketing Strategy Tools
    const hardcodedTools = [
      { id: '1', name: 'Vision Mapper', slug: 'vision-mapper', description: 'Helps define a clear, inspiring vision for your marketing efforts.', category: 'strategy', icon_name: 'eye', color_scheme: 'blue' },
      { id: '2', name: 'Strategic Smart Goal Builder', slug: 'smart-goal-builder', description: 'Guides you in creating Specific, Measurable, Achievable, Relevant, and Time-bound marketing goals.', category: 'strategy', icon_name: 'target', color_scheme: 'green' },
      { id: '3', name: 'Strategy-to-Action Roadmap', slug: 'strategy-roadmap', description: 'Translates high-level strategy into actionable steps and timelines.', category: 'strategy', icon_name: 'map', color_scheme: 'purple' },
      { id: '4', name: 'Brand Position Audit', slug: 'brand-position-audit', description: 'Analyzes your current brand positioning and identifies opportunities for differentiation.', category: 'analysis', icon_name: 'tag', color_scheme: 'orange' },
      { id: '5', name: 'Customer Clarity Canvas', slug: 'customer-clarity', description: 'Helps you deeply understand your target customers, their pains, gains, and jobs-to-be-done.', category: 'analysis', icon_name: 'users', color_scheme: 'teal' },
      { id: '6', name: 'Customer Journey Blueprint', slug: 'customer-journey', description: 'Maps out the entire customer experience to identify touchpoints and optimization opportunities.', category: 'analysis', icon_name: 'route', color_scheme: 'pink' },
      { id: '7', name: 'Marketing Audit Checklist', slug: 'marketing-audit', description: 'A comprehensive checklist to evaluate your current marketing activities and identify gaps.', category: 'analysis', icon_name: 'clipboard-check', color_scheme: 'yellow' },
      { id: '8', name: 'Root Cause Explorer', slug: 'root-cause-explorer', description: 'Helps identify the underlying causes of marketing challenges, not just the symptoms.', category: 'analysis', icon_name: 'git-fork', color_scheme: 'red' },
      { id: '9', name: 'Priority Focus Grid', slug: 'priority-grid', description: 'Assists in prioritizing marketing initiatives based on impact and effort.', category: 'planning', icon_name: 'grid', color_scheme: 'indigo' },
      { id: '10', name: 'RACI Clarity Chart', slug: 'raci-chart', description: 'Defines roles and responsibilities for marketing projects (Responsible, Accountable, Consulted, Informed).', category: 'planning', icon_name: 'network', color_scheme: 'cyan' },
      { id: '11', name: 'Go-to-Market Strategy', slug: 'go-to-market', description: 'Develops a comprehensive plan for launching new products or services.', category: 'strategy', icon_name: 'rocket', color_scheme: 'lime' },
      { id: '12', name: 'Competitive Analysis', slug: 'competitive-analysis', description: 'In-depth analysis of competitors' strategies, strengths, and weaknesses.', category: 'analysis', icon_name: 'bar-chart-2', color_scheme: 'emerald' },
      { id: '13', name: 'Budget Allocator', slug: 'budget-allocator', description: 'Optimizes marketing budget allocation across different channels and initiatives.', category: 'planning', icon_name: 'dollar-sign', color_scheme: 'rose' },
      { id: '14', name: 'Channel Optimizer', slug: 'channel-optimizer', description: 'Identifies and optimizes the most effective marketing channels for customer acquisition.', category: 'optimization', icon_name: 'share-2', color_scheme: 'fuchsia' },
      { id: '15', name: 'Messaging Framework', slug: 'messaging-framework', description: 'Crafts compelling and consistent messaging for different audience segments.', category: 'strategy', icon_name: 'message-square', color_scheme: 'sky' },
      { id: '16', name: 'KPI Tracker', slug: 'kpi-tracker', description: 'Sets up and tracks Key Performance Indicators to measure marketing success.', category: 'optimization', icon_name: 'gauge', color_scheme: 'amber' },
      { id: '17', name: 'SWOT Analysis', slug: 'swot-analysis', description: 'Identifies internal strengths and weaknesses, and external opportunities and threats.', category: 'analysis', icon_name: 'shield-check', color_scheme: 'gray' },
      { id: '18', name: 'Porters Five Forces', slug: 'porters-five-forces', description: 'Analyzes industry attractiveness and competitive intensity.', category: 'analysis', icon_name: 'git-branch', color_scheme: 'violet' }
    ];

    if (action === 'create_session') {
      // Generate session ID
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Generate AI welcome message
      const aiMessage = `Hello! I'm your AI Marketing Strategy Coach. I'm here to help you build a winning marketing strategy through natural, conversational guidance.

**Why this matters:** Every great marketing strategy starts with understanding your unique challenges and opportunities.

**Quick Solution First:** Before we dive deep, here's one actionable recommendation you can try right away: Start by clearly defining your target customer's biggest pain point. This single insight will guide all your marketing decisions.

**Two paths forward:**
(A) Let's act on this quick solution now - tell me about your target customer's main challenge
(B) Let's dive deeper together using structured tools and frameworks

What would you prefer?`;

      return res.status(200).json({
        status: 'success',
        session_id: sessionId,
        message: aiMessage,
        session_info: {
          phase: 'discovery',
          progress: 0,
          step_info: 'AI Marketing Strategy Coach',
          tool_recommendation: null,
          tool_execution: false
        },
        available_tools: hardcodedTools
      });
    }

    if (action === 'send_message') {
      const userMessage = message || '';
      const userInputLower = userMessage.toLowerCase();

      let aiResponse = '';
      let toolRecommendation = null;
      let phase = 'discovery';
      let progress = 0;
      let stepInfo = 'AI Marketing Strategy Coach';

      // Check for quick solve preferences
      if (userInputLower.includes('just tell me') || userInputLower.includes('skip') || userInputLower.includes('quick solve')) {
        aiResponse = `Perfect! Let's focus on quick, actionable solutions.

**Why this matters:** Quick wins build momentum and provide immediate value.

**Quick Solution:** Based on what you've shared, here's your immediate action: Focus on your highest-converting marketing channel and double down on it.

**7-Day Action Plan:**
1. Analyze your top-performing channel - You - Today
2. Identify 3 optimization opportunities - You - Tomorrow
3. Implement the highest-impact change - You - This week

**Main Risk:** Spreading too thin | **Countermeasure:** Focus on one channel at a time
**Success Metric:** 20% increase in conversions from that channel

What's your biggest challenge right now that we can tackle first?`;
        phase = 'quick_solve';
        progress = 35;
      } else {
        // Tool detection with priority order
        let recommendedTool = null;
        
        // Priority 1: SMART Goals (most specific)
        if (userInputLower.includes('smart goal') || userInputLower.includes('smart goals') || userInputLower.includes('measurable goal') || userInputLower.includes('kpi') || userInputLower.includes('metrics') || userInputLower.includes('performance') || userInputLower.includes('objectives') || userInputLower.includes('set up smart')) {
          recommendedTool = 'Strategic Smart Goal Builder';
        }
        // Priority 2: Content Strategy (specific)
        else if (userInputLower.includes('content strategy') || userInputLower.includes('content marketing') || userInputLower.includes('seo') || userInputLower.includes('blog') || userInputLower.includes('writing') || userInputLower.includes('copy') || userInputLower.includes('blogging') || userInputLower.includes('improve my content')) {
          recommendedTool = 'Content Strategy';
        }
        // Priority 3: Conversion Optimizer (specific)
        else if (userInputLower.includes('conversion') || userInputLower.includes('funnel') || userInputLower.includes('sales') || userInputLower.includes('roi') || userInputLower.includes('optimization') || userInputLower.includes('conversions') || userInputLower.includes('sales funnel') || userInputLower.includes('optimize my sales')) {
          recommendedTool = 'Conversion Optimizer';
        }
        // Priority 4: Brand Position Audit (specific)
        else if (userInputLower.includes('brand') || userInputLower.includes('positioning') || userInputLower.includes('competitor') || userInputLower.includes('competitive') || userInputLower.includes('market position') || userInputLower.includes('branding') || userInputLower.includes('competition')) {
          recommendedTool = 'Brand Position Audit';
        }
        // Priority 5: Customer Clarity Canvas (specific)
        else if (userInputLower.includes('customer') || userInputLower.includes('audience') || userInputLower.includes('persona') || userInputLower.includes('target market') || userInputLower.includes('buyer') || userInputLower.includes('clients') || userInputLower.includes('users') || userInputLower.includes('understand my customers')) {
          recommendedTool = 'Customer Clarity Canvas';
        }
        // Priority 6: Vision Mapper (general - lowest priority)
        else if (userInputLower.includes('vision') || userInputLower.includes('strategy') || userInputLower.includes('goal') || userInputLower.includes('objective') || userInputLower.includes('planning') || userInputLower.includes('business vision') || userInputLower.includes('company vision') || userInputLower.includes('create a vision')) {
          recommendedTool = 'Vision Mapper';
        }
        
        // If we found a tool recommendation, offer it
        if (recommendedTool) {
          toolRecommendation = recommendedTool;
          
          if (recommendedTool === 'Vision Mapper') {
            aiResponse = `Great! I can see you're working on ${userInputLower.includes('vision') ? 'vision' : userInputLower.includes('strategy') ? 'strategy' : 'goals'}. The Vision Mapper will help us create a clear, aligned marketing vision.

**Why this matters:** A clear vision ensures all marketing efforts work toward the same goal.

**Let's start with the Vision Mapper:**

**Step 1: Business Vision**
What is your company's ultimate vision for the next 3-5 years?`;
            stepInfo = 'Vision Mapper - Step 1';
          } else if (recommendedTool === 'Customer Clarity Canvas') {
            aiResponse = `Excellent! I can see you want to understand your customers better. The Customer Clarity Canvas will help us deeply understand your customers.

**Why this matters:** Knowing your customers intimately is the foundation of effective marketing.

**Let's start with the Customer Clarity Canvas:**

**Step 1: Customer Discovery**
Who is your ideal customer? Describe them in detail.`;
            stepInfo = 'Customer Clarity Canvas - Step 1';
          } else if (recommendedTool === 'Brand Position Audit') {
            aiResponse = `Perfect! I can see you're working on ${userInputLower.includes('brand') ? 'brand' : 'positioning'}. The Brand Position Audit will help us analyze your brand positioning.

**Why this matters:** Understanding your competitive position is crucial for effective marketing.

**Let's start with the Brand Position Audit:**

**Step 1: Current Brand Analysis**
How would you describe your current brand positioning in the market?`;
            stepInfo = 'Brand Position Audit - Step 1';
          } else if (recommendedTool === 'Strategic Smart Goal Builder') {
            aiResponse = `Excellent! I can see you want to set up ${userInputLower.includes('smart') ? 'SMART' : 'measurable'} goals. The Strategic Smart Goal Builder will help us create measurable marketing goals.

**Why this matters:** Clear, measurable goals drive focused action and results.

**Let's start with the Strategic Smart Goal Builder:**

**Step 1: Current Performance**
What is your current performance in this area?`;
            stepInfo = 'Strategic Smart Goal Builder - Step 1';
          } else if (recommendedTool === 'Content Strategy') {
            aiResponse = `Perfect! I can see you want to improve your ${userInputLower.includes('content') ? 'content' : 'SEO'}. The Content Strategy will help us plan your content marketing approach.

**Why this matters:** Strategic content drives engagement and conversions.

**Let's start with the Content Strategy:**

**Step 1: Content Goals**
What are your main content marketing goals?`;
            stepInfo = 'Content Strategy - Step 1';
          } else if (recommendedTool === 'Conversion Optimizer') {
            aiResponse = `Excellent! I can see you want to optimize your ${userInputLower.includes('conversion') ? 'conversions' : 'sales funnel'}. The Conversion Optimizer will help us improve your sales funnel.

**Why this matters:** Optimizing conversions directly impacts your revenue.

**Let's start with the Conversion Optimizer:**

**Step 1: Current Funnel Analysis**
What does your current sales funnel look like?`;
            stepInfo = 'Conversion Optimizer - Step 1';
          }
          
          phase = 'tool_execution';
          progress = Math.min(progress + 15, 100);
        } else {
          // Default conversational response
          aiResponse = `I understand. Let me help you with that.

**Why this matters:** Every marketing challenge has a solution when approached systematically.

**Quick Solution:** Start by clearly defining what success looks like for this challenge.

**Two paths forward:**
(A) Let's act on this quick solution now
(B) Let's dive deeper with structured tools

What would you prefer?`;
          progress = Math.min(progress + 5, 100);
        }
      }

      return res.status(200).json({
        status: 'success',
        session_id: session_id,
        message: aiResponse,
        session_info: {
          phase: phase,
          progress: progress,
          step_info: stepInfo,
          tool_recommendation: toolRecommendation,
          tool_execution: toolRecommendation !== null
        },
        available_tools: hardcodedTools
      });
    }

    // Default response for unknown actions
    return res.status(400).json({
      status: 'error',
      message: 'Unknown action. Use "create_session" or "send_message"'
    });

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Internal server error',
      error: error.message
    });
  }
}

