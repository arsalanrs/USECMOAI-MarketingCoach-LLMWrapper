import { MarketingTool } from '../types';

export const marketingTools: MarketingTool[] = [
  {
    id: 'vision-mapper',
    name: 'Vision Mapper',
    description: 'Define your marketing vision and long-term goals',
    category: 'discovery',
    icon: 'Target',
    steps: [
      'Define your marketing vision',
      'Set long-term goals',
      'Identify key success metrics',
      'Create vision statement'
    ],
    questions: [
      'What is your ideal marketing outcome in 2-3 years?',
      'What does success look like for your marketing efforts?',
      'What are your core marketing values?'
    ]
  },
  {
    id: 'competitive-analysis',
    name: 'Competitive Analysis',
    description: 'Analyze your competitors and market positioning',
    category: 'analysis',
    icon: 'Search',
    steps: [
      'Identify key competitors',
      'Analyze their strategies',
      'Find market gaps',
      'Position your brand'
    ],
    questions: [
      'Who are your top 3 competitors?',
      'What marketing strategies are they using?',
      'What makes you different from them?'
    ]
  },
  {
    id: 'audience-profiler',
    name: 'Audience Profiler',
    description: 'Create detailed customer personas and profiles',
    category: 'discovery',
    icon: 'Users',
    steps: [
      'Define target demographics',
      'Identify psychographics',
      'Map customer journey',
      'Create detailed personas'
    ],
    questions: [
      'Who is your ideal customer?',
      'What are their pain points?',
      'How do they make purchasing decisions?'
    ]
  },
  {
    id: 'content-strategy',
    name: 'Content Strategy',
    description: 'Develop a comprehensive content marketing plan',
    category: 'strategy',
    icon: 'FileText',
    steps: [
      'Audit existing content',
      'Define content pillars',
      'Create content calendar',
      'Plan distribution strategy'
    ],
    questions: [
      'What content performs best for you?',
      'What topics interest your audience?',
      'What content gaps exist?'
    ]
  },
  {
    id: 'channel-optimizer',
    name: 'Channel Optimizer',
    description: 'Identify and optimize your marketing channels',
    category: 'strategy',
    icon: 'Layers',
    steps: [
      'Audit current channels',
      'Identify new opportunities',
      'Allocate budget effectively',
      'Optimize channel mix'
    ],
    questions: [
      'Which channels drive the most results?',
      'What is your channel budget allocation?',
      'Where do your customers spend time?'
    ]
  },
  {
    id: 'campaign-planner',
    name: 'Campaign Planner',
    description: 'Plan and structure your marketing campaigns',
    category: 'strategy',
    icon: 'Calendar',
    steps: [
      'Define campaign objectives',
      'Set target metrics',
      'Plan campaign timeline',
      'Allocate resources'
    ],
    questions: [
      'What is your campaign goal?',
      'What is your timeline?',
      'What resources do you have available?'
    ]
  },
  {
    id: 'budget-allocator',
    name: 'Budget Allocator',
    description: 'Optimize your marketing budget distribution',
    category: 'strategy',
    icon: 'DollarSign',
    steps: [
      'Analyze current spend',
      'Identify high-ROI activities',
      'Reallocate budget',
      'Set spending limits'
    ],
    questions: [
      'What is your total marketing budget?',
      'Which activities provide the best ROI?',
      'How do you currently allocate budget?'
    ]
  },
  {
    id: 'kpi-tracker',
    name: 'KPI Tracker',
    description: 'Set up and monitor key performance indicators',
    category: 'optimization',
    icon: 'TrendingUp',
    steps: [
      'Define key metrics',
      'Set up tracking',
      'Create dashboards',
      'Monitor performance'
    ],
    questions: [
      'What metrics matter most to your business?',
      'How do you currently track performance?',
      'What are your target benchmarks?'
    ]
  },
  {
    id: 'conversion-optimizer',
    name: 'Conversion Optimizer',
    description: 'Improve conversion rates across your funnel',
    category: 'optimization',
    icon: 'ArrowUpRight',
    steps: [
      'Audit conversion funnel',
      'Identify bottlenecks',
      'Test improvements',
      'Implement changes'
    ],
    questions: [
      'What is your current conversion rate?',
      'Where do you lose the most prospects?',
      'What conversion barriers exist?'
    ]
  },
  {
    id: 'brand-positioner',
    name: 'Brand Positioner',
    description: 'Define and strengthen your brand positioning',
    category: 'strategy',
    icon: 'Award',
    steps: [
      'Analyze brand perception',
      'Define unique value proposition',
      'Craft positioning statement',
      'Align messaging'
    ],
    questions: [
      'How do customers perceive your brand?',
      'What makes you unique?',
      'What is your brand promise?'
    ]
  },
  {
    id: 'social-media-strategy',
    name: 'Social Media Strategy',
    description: 'Develop a comprehensive social media plan',
    category: 'strategy',
    icon: 'Share2',
    steps: [
      'Audit social presence',
      'Choose platforms',
      'Create content strategy',
      'Plan engagement tactics'
    ],
    questions: [
      'Which social platforms does your audience use?',
      'What type of content performs best?',
      'How do you engage with followers?'
    ]
  },
  {
    id: 'email-marketing',
    name: 'Email Marketing',
    description: 'Optimize your email marketing campaigns',
    category: 'strategy',
    icon: 'Mail',
    steps: [
      'Audit email performance',
      'Segment your audience',
      'Optimize subject lines',
      'Improve deliverability'
    ],
    questions: [
      'What is your email open rate?',
      'How do you segment your list?',
      'What email content performs best?'
    ]
  },
  {
    id: 'seo-optimizer',
    name: 'SEO Optimizer',
    description: 'Improve your search engine visibility',
    category: 'optimization',
    icon: 'Search',
    steps: [
      'Conduct keyword research',
      'Optimize on-page elements',
      'Build quality backlinks',
      'Monitor rankings'
    ],
    questions: [
      'What keywords do you want to rank for?',
      'What is your current search visibility?',
      'What SEO issues need fixing?'
    ]
  },
  {
    id: 'paid-ad-optimizer',
    name: 'Paid Ad Optimizer',
    description: 'Optimize your paid advertising campaigns',
    category: 'optimization',
    icon: 'MousePointer',
    steps: [
      'Audit ad performance',
      'Optimize targeting',
      'Improve ad creative',
      'Test bidding strategies'
    ],
    questions: [
      'Which ad platforms do you use?',
      'What is your current ad performance?',
      'What is your cost per acquisition?'
    ]
  },
  {
    id: 'partnership-strategy',
    name: 'Partnership Strategy',
    description: 'Develop strategic marketing partnerships',
    category: 'strategy',
    icon: 'Handshake',
    steps: [
      'Identify potential partners',
      'Define partnership goals',
      'Create partnership proposals',
      'Manage partnerships'
    ],
    questions: [
      'What types of partnerships interest you?',
      'Who are your ideal partners?',
      'What value can you offer partners?'
    ]
  },
  {
    id: 'crisis-manager',
    name: 'Crisis Manager',
    description: 'Handle marketing crises and reputation management',
    category: 'strategy',
    icon: 'Shield',
    steps: [
      'Assess crisis situation',
      'Develop response strategy',
      'Communicate with stakeholders',
      'Monitor and adjust'
    ],
    questions: [
      'What type of crisis are you facing?',
      'Who are your key stakeholders?',
      'What is your current reputation status?'
    ]
  },
  {
    id: 'roi-calculator',
    name: 'ROI Calculator',
    description: 'Calculate and optimize marketing return on investment',
    category: 'optimization',
    icon: 'Calculator',
    steps: [
      'Track marketing spend',
      'Measure revenue impact',
      'Calculate ROI',
      'Optimize for better returns'
    ],
    questions: [
      'What is your total marketing investment?',
      'How much revenue do you attribute to marketing?',
      'What is your target ROI?'
    ]
  }
];
