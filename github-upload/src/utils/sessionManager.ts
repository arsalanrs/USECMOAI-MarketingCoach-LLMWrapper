// Session management utilities for n8n chatbot integration

const SESSION_STORAGE_KEY = 'strategybot_session_id';
const MESSAGES_STORAGE_KEY = 'strategybot_messages';

export interface ChatMessage {
  id: string;
  sessionId: string;
  sender: 'user' | 'bot';
  message: string;
  timestamp: string;
  phase?: string;
  progress?: number;
  step_info?: string;
  tool_recommendation?: string;
  tool_execution?: boolean;
}

// Get current session ID from localStorage
export const getCurrentSessionId = (): string | null => {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to get session ID from localStorage:', error);
    return null;
  }
};

// Set current session ID in localStorage
export const setCurrentSessionId = (sessionId: string): void => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  } catch (error) {
    console.warn('Failed to save session ID to localStorage:', error);
  }
};

// Clear current session ID from localStorage
export const clearCurrentSessionId = (): void => {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    localStorage.removeItem(MESSAGES_STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear session data from localStorage:', error);
  }
};

// Get stored messages for current session
export const getStoredMessages = (sessionId: string): ChatMessage[] => {
  try {
    const stored = localStorage.getItem(`${MESSAGES_STORAGE_KEY}_${sessionId}`);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.warn('Failed to get stored messages:', error);
    return [];
  }
};

// Store messages for current session
export const storeMessages = (sessionId: string, messages: ChatMessage[]): void => {
  try {
    localStorage.setItem(`${MESSAGES_STORAGE_KEY}_${sessionId}`, JSON.stringify(messages));
  } catch (error) {
    console.warn('Failed to store messages:', error);
  }
};

// Add a new message to stored messages
export const addStoredMessage = (sessionId: string, message: ChatMessage): void => {
  try {
    const existingMessages = getStoredMessages(sessionId);
    const updatedMessages = [...existingMessages, message];
    storeMessages(sessionId, updatedMessages);
  } catch (error) {
    console.warn('Failed to add stored message:', error);
  }
};

// Clear stored messages for a session
export const clearStoredMessages = (sessionId: string): void => {
  try {
    localStorage.removeItem(`${MESSAGES_STORAGE_KEY}_${sessionId}`);
  } catch (error) {
    console.warn('Failed to clear stored messages:', error);
  }
};

// Get session info from localStorage
export const getSessionInfo = (): { sessionId: string | null; hasStoredMessages: boolean } => {
  const sessionId = getCurrentSessionId();
  const hasStoredMessages = sessionId ? getStoredMessages(sessionId).length > 0 : false;
  
  return { sessionId, hasStoredMessages };
};

// Check if we should resume a session
export const shouldResumeSession = (): boolean => {
  const { sessionId, hasStoredMessages } = getSessionInfo();
  return !!(sessionId && hasStoredMessages);
};
