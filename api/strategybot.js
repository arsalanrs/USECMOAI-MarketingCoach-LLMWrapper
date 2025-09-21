// Simple API route to handle chatbot requests
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, action, session_id } = req.body;

    // For now, return a simple response
    const response = {
      status: 'success',
      session_id: session_id || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      message: "Hello! I'm your AI Marketing Strategy Coach. I'm here to help you build a winning marketing strategy. What marketing challenge are you facing today?",
      session_info: {
        phase: 'welcome',
        progress: 10,
        step_info: 'welcome',
        tool_recommendation: null,
        tool_execution: false
      }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
