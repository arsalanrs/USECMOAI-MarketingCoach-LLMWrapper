import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Bot, 
  User, 
  ArrowRight, 
  Target, 
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  Loader2,
  AlertCircle,
  Wifi,
  WifiOff,
  Save,
  Download,
  Plus,
  MoreVertical,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { SupabaseAPI } from '../services/supabase';
import { ChatbotService, ChatSession } from '../services/chatbot';
import { ConversationCompletionService } from '../services/conversationCompletion';
import { UserProjectsService } from '../services/userProjects';
import { useAuth } from '../contexts/AuthContext';
import { StrategyTool, StrategySession, SessionMessage, UserProject } from '../types/supabase';
import { sendMessageToBot, createSession, getToolsFromN8n, getSessionFromN8n } from '../utils/n8nApi';
import { 
  getCurrentSessionId, 
  setCurrentSessionId, 
  clearCurrentSessionId,
  getStoredMessages, 
  storeMessages, 
  addStoredMessage,
  shouldResumeSession,
  ChatMessage 
} from '../utils/sessionManager';
import ConversationComplete from '../components/ConversationComplete';

const Chat: React.FC = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session');
  const projectId = searchParams.get('project');
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentSessionId, setCurrentSessionIdState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [saving, setSaving] = useState(false);
  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [sessionInfo, setSessionInfo] = useState<{
    phase?: string;
    progress?: number;
    step_info?: string;
    tool_recommendation?: string;
    tool_execution?: boolean;
  }>({});
  const [conversationData, setConversationData] = useState<{
    challenge?: string;
    metrics?: string;
    baseline?: string;
    audience?: string;
    constraints?: string;
    assets?: string;
    quickSolveChoice?: 'A' | 'B';
  }>({});
  
  // Conversation completion state
  const [isConversationComplete, setIsConversationComplete] = useState(false);
  const [conversationSummary, setConversationSummary] = useState<any>(null);
  const [finalOutput, setFinalOutput] = useState<any>(null);
  const [userProjects, setUserProjects] = useState<UserProject[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveToNewProject, setSaveToNewProject] = useState(true);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const addDebugLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `[${timestamp}] ${message}`;
    setDebugLogs(prev => [...prev, logMessage]);
    console.log(logMessage);
  };

  // Load user projects
  const loadUserProjects = async () => {
    if (!user) return;
    
    try {
      const response = await UserProjectsService.getUserProjects(user.id);
      if (response.success && response.data) {
        setUserProjects(response.data);
      }
    } catch (error) {
      console.error('Error loading user projects:', error);
    }
  };

  // Handle conversation completion from n8n workflow
  const handleConversationComplete = async (n8nResponse: any) => {
    if (!currentSessionId) return;

    try {
      // Extract completion data from n8n response
      const completionData = n8nResponse.completion_data || {};
      
      // Create summary from n8n response
      const summary = {
        id: Date.now().toString(),
        sessionId: currentSessionId,
        summary: completionData.executive_summary || n8nResponse.message || 'Conversation completed successfully',
        keyInsights: completionData.key_insights || [],
        recommendations: completionData.recommendations || [],
        nextSteps: completionData.implementation_plan || [],
        toolsUsed: n8nResponse.tools_used || [],
        createdAt: new Date().toISOString()
      };

      // Create final output from n8n response
      const output = {
        id: Date.now().toString(),
        sessionId: currentSessionId,
        title: completionData.final_title || 'Marketing Strategy Plan',
        executiveSummary: completionData.executive_summary || n8nResponse.message || 'Strategy development completed',
        detailedAnalysis: completionData.detailed_analysis || '',
        recommendations: completionData.recommendations || [],
        implementationPlan: completionData.implementation_plan || [],
        metrics: completionData.metrics || [],
        resources: completionData.resources || [],
        risks: completionData.risks || [],
        createdAt: new Date().toISOString()
      };

      setConversationSummary(summary);
      setFinalOutput(output);
      setIsConversationComplete(true);

      // Mark session as completed in database if user is authenticated
      if (user) {
        await SupabaseAPI.sessions.updateSession(currentSessionId, {
          status: 'completed',
          progress: 100
        });
      }

      addDebugLog('Conversation completed via structured n8n workflow');
    } catch (error) {
      console.error('Error handling conversation completion:', error);
    }
  };

  // Check if conversation should be completed
  const checkConversationCompletion = async () => {
    if (!currentSessionId || !user) return;

    try {
      // Get session data
      const sessionResponse = await SupabaseAPI.sessions.getSessionById(currentSessionId);
      if (!sessionResponse.success || !sessionResponse.data) return;

      const session = sessionResponse.data;
      
      // Get session messages
      const messagesResponse = await SupabaseAPI.messages.getSessionMessages(currentSessionId);
      if (!messagesResponse.success || !messagesResponse.data) return;

      const sessionMessages = messagesResponse.data;

      // Check if conversation should be completed
      const shouldComplete = ConversationCompletionService.shouldCompleteConversation(session, sessionMessages);
      
      if (shouldComplete && !isConversationComplete) {
        // Generate summary and final output
        const summary = await ConversationCompletionService.generateSummary(currentSessionId, sessionMessages);
        const output = await ConversationCompletionService.generateFinalOutput(currentSessionId, sessionMessages, session);
        
        setConversationSummary(summary);
        setFinalOutput(output);
        setIsConversationComplete(true);
        
        // Mark session as completed
        await ConversationCompletionService.completeSession(currentSessionId, user.id);
        
        addDebugLog('Conversation marked as complete');
      }
    } catch (error) {
      console.error('Error checking conversation completion:', error);
    }
  };

  // Handle conversation completion actions
  const handleStartNewSession = () => {
    setIsConversationComplete(false);
    setConversationSummary(null);
    setFinalOutput(null);
    setMessages([]);
    setCurrentSessionIdState(null);
    clearCurrentSessionId();
    // Redirect to projects page or start new session
    if (user) {
      window.location.href = '/projects';
        } else {
      // For non-authenticated users, just start a new chat
      window.location.href = '/chat';
    }
  };

  const handleSaveToProject = async (projectId: number) => {
    if (!currentSessionId || !user) return;
    
    try {
      const success = await ConversationCompletionService.saveToProject(currentSessionId, user.id, projectId);
      if (success) {
        addDebugLog(`Conversation saved to project ${projectId}`);
        alert('Conversation saved to project successfully!');
      } else {
        alert('Failed to save conversation to project');
      }
    } catch (error) {
      console.error('Error saving to project:', error);
      alert('Error saving conversation to project');
    }
  };

  const handleSaveToAccount = () => {
    // Redirect to auth page for sign up/login
    window.location.href = '/auth';
  };

  const handleSaveSession = () => {
    if (!user) {
      // Redirect guest users to auth page
      window.location.href = '/auth';
    } else {
      // Authenticated user - save to projects
      handleSaveConversation();
    }
  };

  const handleSaveConversation = async () => {
    if (!currentSessionId || !user) return;

    try {
      if (saveToNewProject) {
        // Create new project and link session
        const response = await UserProjectsService.createProject({
          project_name: newProjectName.trim(),
          project_description: newProjectDescription.trim(),
          session_ids: [currentSessionId]
        }, user.id);

        if (response.success) {
          addDebugLog(`Conversation saved to new project: ${newProjectName}`);
          alert('Conversation saved to new project successfully!');
          setShowSaveModal(false);
          setNewProjectName('');
          setNewProjectDescription('');
          } else {
          alert('Failed to save conversation to new project');
        }
      } else {
        // Save to existing project
        if (selectedProjectId) {
          const success = await UserProjectsService.addSessionToProject(selectedProjectId, currentSessionId, user.id);
          if (success.success) {
            addDebugLog(`Conversation saved to existing project: ${selectedProjectId}`);
            alert('Conversation saved to existing project successfully!');
            setShowSaveModal(false);
            setSelectedProjectId(null);
          } else {
            alert('Failed to save conversation to existing project');
          }
        }
      }
    } catch (error) {
      console.error('Error saving conversation:', error);
      alert('Error saving conversation');
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize chatbot service
  useEffect(() => {
    ChatbotService.initialize();
  }, []);

  // Load user projects when user is available
  useEffect(() => {
    if (user) {
      loadUserProjects();
    }
  }, [user]);

  // Smart conversation management - extract information from user input
  const extractInformation = (userInput: string) => {
    const input = userInput.toLowerCase();
    
    // Extract challenge information
    if (input.includes('challenge') || input.includes('problem') || input.includes('issue') || input.includes('struggling')) {
      setConversationData(prev => ({ ...prev, challenge: userInput }));
    }
    
    // Extract metrics information
    if (input.includes('metric') || input.includes('kpi') || input.includes('roi') || input.includes('conversion') || input.includes('revenue')) {
      setConversationData(prev => ({ ...prev, metrics: userInput }));
    }
    
    // Extract audience information
    if (input.includes('audience') || input.includes('customer') || input.includes('target') || input.includes('demographic')) {
      setConversationData(prev => ({ ...prev, audience: userInput }));
    }
    
    // Extract baseline information
    if (input.includes('baseline') || input.includes('current') || input.includes('now') || input.includes('existing')) {
      setConversationData(prev => ({ ...prev, baseline: userInput }));
    }
    
    // Extract constraints information
    if (input.includes('constraint') || input.includes('budget') || input.includes('limit') || input.includes('resource')) {
      setConversationData(prev => ({ ...prev, constraints: userInput }));
    }
    
    // Extract assets information
    if (input.includes('asset') || input.includes('resource') || input.includes('team') || input.includes('tool')) {
      setConversationData(prev => ({ ...prev, assets: userInput }));
    }
  };

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !currentSessionId) return;

    setSaving(true);
    const userInput = inputValue.trim();

    // Extract information from user input
    extractInformation(userInput);
    
      // Add user message to UI immediately
      const userMessage: ChatMessage = {
      id: Date.now().toString(),
        message: userInput,
      sender: 'user',
      timestamp: new Date().toISOString(),
      sessionId: currentSessionId
      };
    
      setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      addDebugLog(`Sending message to n8n: ${userInput}`);
      
      // Try n8n first - include conversation history for proper context
      const conversationHistory = messages.map(m => ({
        sender: m.sender,
        message: m.message,
        timestamp: m.timestamp
      }));
      
      const n8nResponse = await sendMessageToBot(currentSessionId, userInput, conversationHistory, user?.id);
      
      console.log('🔍 N8N Response:', n8nResponse);
      console.log('🔍 Success check:', n8nResponse.success, n8nResponse.status);
      
      if (n8nResponse.success === true || n8nResponse.status === 'success') {
        addDebugLog('n8n response received successfully');
        
        // Update session info from n8n response
        setSessionInfo(prev => ({
          ...prev,
            phase: n8nResponse.session_info?.phase || n8nResponse.phase,
            progress: n8nResponse.session_info?.progress || n8nResponse.progress,
            step_info: n8nResponse.session_info?.step_info || n8nResponse.step_info,
            tool_recommendation: n8nResponse.session_info?.tool_recommendation || n8nResponse.tool_recommendation,
            tool_execution: n8nResponse.session_info?.tool_execution || n8nResponse.tool_execution
        }));
        
        // Add bot response
          const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          message: n8nResponse.message || 'I understand. Let me help you with that.',
            sender: 'bot',
            timestamp: new Date().toISOString(),
          sessionId: currentSessionId
        };
        
          setMessages(prev => [...prev, botMessage]);
        
        // Store messages
        const updatedMessages = [...messages, userMessage, botMessage];
        storeMessages(currentSessionId, updatedMessages);
        
        // Save to database if user is authenticated
        if (user) {
          try {
            await SupabaseAPI.messages.sendMessage({
              session_id: currentSessionId,
              message: userInput,
              sender: 'user',
              message_type: 'text'
            });
            await SupabaseAPI.messages.sendMessage({
              session_id: currentSessionId,
              message: n8nResponse.message || 'I understand. Let me help you with that.',
              sender: 'bot',
              message_type: 'text'
            });
          } catch (dbError) {
            console.error('Error saving messages to database:', dbError);
          }
        }
        
        // Check for conversation completion after bot response
        // Also check if n8n workflow indicates completion
        if (n8nResponse.should_complete || n8nResponse.progress >= 100 || n8nResponse.phase === 'completed') {
          setTimeout(() => {
            handleConversationComplete(n8nResponse);
          }, 1000);
        } else {
          setTimeout(() => {
            checkConversationCompletion();
          }, 1000);
        }
        
      } else {
        addDebugLog('n8n failed, using fallback AI');
        throw new Error('n8n response failed');
      }
      
      } catch (n8nError) {
      addDebugLog(`n8n error: ${n8nError instanceof Error ? n8nError.message : 'Unknown error'}`);
      
      // Fallback to local AI
      try {
        // Create conversation history for AI context
        const conversationHistory = messages.map(m => `${m.sender}: ${m.message}`).join('\n');
        const fullContext = `${conversationHistory}\nuser: ${userInput}`;
        
        const fallbackResponse = await ChatbotService.sendMessage(currentSessionId, userInput);
        
        const botMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          message: fallbackResponse.message || 'I understand. Let me help you with that.',
          sender: 'bot',
          timestamp: new Date().toISOString(),
          sessionId: currentSessionId
        };
        
        setMessages(prev => [...prev, botMessage]);
        
        // Store messages
        const updatedMessages = [...messages, userMessage, botMessage];
        storeMessages(currentSessionId, updatedMessages);
        
        // Save to database if user is authenticated
        if (user) {
          try {
            await SupabaseAPI.messages.sendMessage({
              session_id: currentSessionId,
              message: userInput,
              sender: 'user',
              message_type: 'text'
            });
            await SupabaseAPI.messages.sendMessage({
              session_id: currentSessionId,
              message: fallbackResponse.message || 'I understand. Let me help you with that.',
              sender: 'bot',
              message_type: 'text'
            });
          } catch (dbError) {
            console.error('Error saving messages to database:', dbError);
          }
        }
        
        addDebugLog('Fallback AI response generated');
        
      } catch (fallbackError) {
        addDebugLog(`Fallback AI error: ${fallbackError instanceof Error ? fallbackError.message : 'Unknown error'}`);
        
        const errorMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          message: 'I apologize, but I\'m having trouble processing your request right now. Please try again.',
          sender: 'bot',
          timestamp: new Date().toISOString(),
          sessionId: currentSessionId
        };
        
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsTyping(false);
      setSaving(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Handle unsaved changes and page leave
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && !user) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Sign in to save your progress.';
        return 'You have unsaved changes. Sign in to save your progress.';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges, user]);

  // Track message changes for unsaved changes
  useEffect(() => {
    if (messages.length > 1) { // More than just the welcome message
      setHasUnsavedChanges(true);
    }
  }, [messages]);

  // Initialize session
  useEffect(() => {
    const initializeSession = async () => {
      setLoading(true);
      setError(null);
      
      try {
        addDebugLog('Initializing chat session...');
        
        // Check if we have a session ID from URL parameters (resuming a session)
        if (sessionId) {
          addDebugLog(`Resuming session from URL: ${sessionId}`);
          setCurrentSessionIdState(sessionId);
          
          // Load session messages from database (only if user is authenticated)
          if (user) {
            try {
              const sessionMessages = await SupabaseAPI.sessions.getSessionMessages(sessionId);
              if (sessionMessages.success && sessionMessages.data) {
                const chatMessages: ChatMessage[] = sessionMessages.data.map(msg => ({
                  id: msg.id,
                  message: msg.content,
                  sender: msg.role as 'user' | 'bot',
                  timestamp: msg.created_at,
                  sessionId: sessionId
                }));
                setMessages(chatMessages);
                addDebugLog(`Loaded ${chatMessages.length} messages from database`);
    } else {
                // Fallback to stored messages
                const storedMessages = getStoredMessages(sessionId);
                if (storedMessages && storedMessages.length > 0) {
                  setMessages(storedMessages);
                  addDebugLog(`Loaded ${storedMessages.length} stored messages`);
                }
              }
            } catch (error) {
              console.error('Error loading session messages:', error);
              // Fallback to stored messages
              const storedMessages = getStoredMessages(sessionId);
              if (storedMessages && storedMessages.length > 0) {
                setMessages(storedMessages);
                addDebugLog(`Loaded ${storedMessages.length} stored messages as fallback`);
              }
            }
          } else {
            // Guest mode - load from localStorage
            const storedMessages = getStoredMessages(sessionId);
            if (storedMessages && storedMessages.length > 0) {
              setMessages(storedMessages);
              addDebugLog(`Loaded ${storedMessages.length} stored messages from localStorage`);
            }
          }
          
          setLoading(false);
          return;
        }
        
        // Check if we should resume an existing session
        const existingSessionId = getCurrentSessionId();
        const shouldResume = shouldResumeSession();
        
        if (existingSessionId && shouldResume) {
          addDebugLog(`Resuming existing session: ${existingSessionId}`);
          setCurrentSessionIdState(existingSessionId);
          
          // Load stored messages
          const storedMessages = getStoredMessages(existingSessionId);
          if (storedMessages && storedMessages.length > 0) {
            setMessages(storedMessages);
            addDebugLog(`Loaded ${storedMessages.length} stored messages`);
          }
          
          setLoading(false);
          return;
        }
        
        // Create new session
        addDebugLog('Creating new session...');
        
        let newSessionId: string;
        
        if (user) {
          // Authenticated user - create session in database
          const sessionResponse = await SupabaseAPI.sessions.createSession({
            user_id: user.id,
            project_id: projectId ? parseInt(projectId) : undefined
          });
          
          if (sessionResponse.success && sessionResponse.data) {
            newSessionId = sessionResponse.data.session_id;
            addDebugLog(`New session created: ${newSessionId}`);
          } else {
            throw new Error(sessionResponse.error || 'Failed to create session');
          }
        } else {
          // Guest mode - create local session
          newSessionId = `guest_${Date.now()}`;
          addDebugLog(`New guest session created: ${newSessionId}`);
        }
        
        setCurrentSessionId(newSessionId);
        setCurrentSessionIdState(newSessionId);
        
        // Add welcome message
        const welcomeMessage: ChatMessage = {
          id: Date.now().toString(),
          message: 'I understand you are looking for marketing help. What\'s your biggest marketing challenge right now?',
          sender: 'bot',
          timestamp: new Date().toISOString(),
          sessionId: newSessionId
        };
        
        setMessages([welcomeMessage]);
        storeMessages(newSessionId, [welcomeMessage]);
        
        // Save welcome message to database if user is authenticated
        if (user) {
          try {
            await SupabaseAPI.messages.sendMessage({
              session_id: newSessionId,
              message: welcomeMessage.message,
              sender: 'bot',
              message_type: 'text'
            });
          } catch (error) {
            console.error('Error saving welcome message:', error);
          }
        }
        
        // Update session info
        setSessionInfo(prev => ({
          ...prev,
          phase: 'discovery',
          progress: 0,
          step_info: 'Understanding your marketing challenge'
        }));
        
      } catch (error) {
        addDebugLog(`Session initialization error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        
        // Fallback: create a local session
        const fallbackSessionId = `fallback_${Date.now()}`;
        setCurrentSessionId(fallbackSessionId);
        setCurrentSessionIdState(fallbackSessionId);
        
        const welcomeMessage: ChatMessage = {
          id: Date.now().toString(),
          message: 'I understand you are looking for marketing help. What\'s your biggest marketing challenge right now?',
          sender: 'bot',
          timestamp: new Date().toISOString(),
          sessionId: fallbackSessionId
        };
        
        setMessages([welcomeMessage]);
        storeMessages(fallbackSessionId, [welcomeMessage]);
        
        setError('Connected in offline mode. Some features may be limited.');
      } finally {
        setLoading(false);
      }
    };

    initializeSession();
  }, [sessionId, projectId, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Initializing your strategy session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Session Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="space-y-3">
          <button
            onClick={() => window.location.reload()}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
          >
            Try Again
          </button>
            <button
              onClick={() => {
                clearCurrentSessionId();
                window.location.reload();
              }}
              className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Start New Session
          </button>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            If the problem persists, the AI coach will work in offline mode.
          </p>
        </div>
      </div>
    );
  }

  // Show conversation completion screen if conversation is complete
  if (isConversationComplete && conversationSummary && finalOutput) {
  return (
      <ConversationComplete
        summary={conversationSummary}
        finalOutput={finalOutput}
        onStartNew={handleStartNewSession}
        onSaveToProject={handleSaveToProject}
        onSaveToAccount={handleSaveToAccount}
        userProjects={userProjects}
        isAuthenticated={!!user}
      />
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100"
    >
      <div className="max-w-6xl mx-auto h-screen flex flex-col">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white/90 backdrop-blur-sm border-b border-gray-200/50 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gradient-from to-gradient-to rounded-2xl flex items-center justify-center shadow-lg">
                <Bot className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">USECMO AI</h1>
                <p className="text-sm text-gray-600">
                  {sessionInfo.step_info || 'AI Marketing Strategy Coach'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
                {!user && messages.length > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSaveToAccount}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-blue-600 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save to Account</span>
                  </motion.button>
                )}
                {user && messages.length > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSaveModal(true)}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-green-600 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Conversation</span>
                  </motion.button>
                )}
                <button
                  onClick={() => {
                    clearCurrentSessionId();
                    window.location.reload();
                  }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                New Session
                </button>
                <button
                  onClick={() => setShowDebugPanel(!showDebugPanel)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                Debug
                </button>
              </div>
            </div>
          
          {/* Progress Bar */}
          {sessionInfo.progress && sessionInfo.progress > 0 && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                <span>Tool Progress</span>
                <span>{sessionInfo.tool_in_use ? `${sessionInfo.tool_step || 1}/${sessionInfo.tool_in_use === 'customer_clarity_canvas' ? '6' : '5'}` : 'Not Started'}</span>
                  </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                  className="bg-gradient-to-r from-gradient-from to-gradient-to h-2 rounded-full transition-all duration-500"
                  style={{ width: sessionInfo.tool_in_use ? `${((sessionInfo.tool_step || 1) / (sessionInfo.tool_in_use === 'customer_clarity_canvas' ? 6 : 5)) * 100}%` : '0%' }}
              />
                  </div>
              </div>
          )}

          {/* Demo Notice for Non-Authenticated Users */}
          {!user && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg"
            >
              <div className="flex items-center space-x-2 text-blue-800">
                <Sparkles className="w-4 h-4" />
                <span className="text-sm font-medium">Demo Mode</span>
              </div>
              <p className="text-xs text-blue-600 mt-1">
                You're trying the chatbot for free! Create an account to save your conversations and organize them into projects.
              </p>
            </motion.div>
          )}

          {/* Phase Indicator */}
          {sessionInfo && sessionInfo.phase && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-lg"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-gradient-to-r from-gradient-from to-gradient-to rounded-full animate-pulse"></div>
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      {sessionInfo.phase === 'discovery' && '🔍 Discovery Phase'}
                      {sessionInfo.phase === 'tool_execution' && '🛠️ Tool Execution'}
                      {sessionInfo.phase === 'analysis' && '📊 Analysis & Completion'}
                      {sessionInfo.phase === 'completed' && '✅ Strategy Complete'}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {sessionInfo.step_info && sessionInfo.step_info.replace(/_/g, ' ')}
                    </p>
                </div>
            </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-700">
                    {sessionInfo.tool_in_use ? `${sessionInfo.tool_step || 1}/${sessionInfo.tool_in_use === 'customer_clarity_canvas' ? '6' : '5'}` : 'Not Started'}
          </div>
                  <div className="w-16 bg-gray-200 rounded-full h-2 mt-1">
                    <div 
                      className="bg-gradient-to-r from-gradient-from to-gradient-to h-2 rounded-full transition-all duration-500"
                      style={{ width: sessionInfo.tool_in_use ? `${((sessionInfo.tool_step || 1) / (sessionInfo.tool_in_use === 'customer_clarity_canvas' ? 6 : 5)) * 100}%` : '0%' }}
                    ></div>
            </div>
          </div>
        </div>
            </motion.div>
          )}
        </motion.div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Chat Container with Blue Background */}
          <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-3xl p-6 shadow-lg backdrop-blur-sm">
          <AnimatePresence>
            {messages.map((message, index) => (
              <motion.div
              key={message.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ 
                  duration: 0.3, 
                  delay: index * 0.1,
                  type: "spring",
                  stiffness: 100
                }}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
                <div className={`flex items-start space-x-3 max-w-3xl ${message.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  {/* Avatar */}
                  <motion.div 
                    whileHover={{ scale: 1.1 }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-md ${
                  message.sender === 'user'
                        ? 'bg-blue-600 border-2 border-blue-200' 
                        : 'bg-white border-2 border-blue-200'
                    }`}
                  >
                    {message.sender === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-blue-600" />
                    )}
                  </motion.div>
                  
                  {/* Message Content */}
                  <div className={`flex-1 ${message.sender === 'user' ? 'text-right' : 'text-left'}`}>
                    <motion.div 
                      whileHover={{ scale: 1.02 }}
                      className={`inline-block px-6 py-4 rounded-2xl shadow-md ${
                        message.sender === 'user'
                          ? 'bg-white text-blue-600 border border-blue-200'
                          : 'bg-white text-gray-900 border border-gray-200'
                      }`}
                    >
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.message}</p>
                    </motion.div>
                    <p className={`text-xs mt-2 ${
                      message.sender === 'user' ? 'text-gray-500' : 'text-gray-400'
                    }`}>
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </motion.div>
          ))}
          </AnimatePresence>
          
          {/* Typing Indicator */}
          <AnimatePresence>
          {isTyping && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="flex justify-start"
              >
                <div className="flex items-start space-x-3 max-w-3xl">
                  <div className="w-10 h-10 rounded-full bg-white border-2 border-blue-200 flex items-center justify-center flex-shrink-0 shadow-md">
                    <Bot className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-2xl px-6 py-4 shadow-md">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                        <motion.div 
                          className="w-2 h-2 bg-blue-400 rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                        />
                        <motion.div 
                          className="w-2 h-2 bg-blue-400 rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                        />
                        <motion.div 
                          className="w-2 h-2 bg-blue-400 rounded-full"
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                        />
                  </div>
                      <span className="text-sm text-gray-500">AI is thinking...</span>
                </div>
              </div>
            </div>
              </motion.div>
          )}
          </AnimatePresence>
          
          <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white/90 backdrop-blur-sm border-t border-gray-200/50 p-6 shadow-lg"
        >
          <div className="flex items-end space-x-4">
            <div className="flex-1">
              <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
                placeholder="Describe your marketing challenge or ask a question..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-white text-gray-900 placeholder-gray-500"
                rows={1}
              disabled={isTyping || saving}
                style={{ minHeight: '48px', maxHeight: '120px' }}
            />
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping || saving}
              className="w-12 h-12 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 disabled:from-gray-300 disabled:to-gray-400 text-white rounded-xl flex items-center justify-center transition-all duration-200 disabled:cursor-not-allowed shadow-md"
            >
              {isTyping || saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </motion.button>
          </div>
          
          {/* Status Bar */}
          <div className="flex items-center justify-between mt-4 text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-orange-500" />
                )}
                <span>{isOnline ? 'Online' : 'Offline'}</span>
              </div>
              {saving && (
                <div className="flex items-center space-x-1">
                  <Save className="w-4 h-4 animate-pulse text-blue-500" />
                  <span>Saving...</span>
            </div>
          )}
        </div>
            <div className="text-gray-400">
              Press Enter to send, Shift+Enter for new line
              </div>
          </div>
        </motion.div>
      </div>

      {/* Save Conversation Modal */}
      <AnimatePresence>
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-gray-100"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                  <Save className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Save Conversation</h3>
              </div>
              
              <div className="space-y-4">
                {/* Save Option Toggle */}
                <div className="flex space-x-4">
            <button
                    onClick={() => setSaveToNewProject(true)}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      saveToNewProject 
                        ? 'bg-blue-100 text-blue-700 border-2 border-blue-300' 
                        : 'bg-gray-100 text-gray-600 border-2 border-transparent'
                    }`}
                  >
                    New Project
                  </button>
                  <button
                    onClick={() => setSaveToNewProject(false)}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                      !saveToNewProject 
                        ? 'bg-blue-100 text-blue-700 border-2 border-blue-300' 
                        : 'bg-gray-100 text-gray-600 border-2 border-transparent'
                    }`}
                  >
                    Existing Project
            </button>
          </div>

                {saveToNewProject ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Project Name
                      </label>
                      <input
                        type="text"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        placeholder="Enter project name"
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        💡 Choose a unique name - you can't have two projects with the same name
                      </p>
              </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description (Optional)
                      </label>
                      <textarea
                        value={newProjectDescription}
                        onChange={(e) => setNewProjectDescription(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                        placeholder="Enter project description"
                        rows={3}
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Project
                    </label>
                    <select
                      value={selectedProjectId || ''}
                      onChange={(e) => setSelectedProjectId(parseInt(e.target.value) || null)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    >
                      <option value="">Choose a project...</option>
                      {userProjects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.project_name}
                        </option>
                      ))}
                    </select>
        </div>
      )}
              </div>
              
              <div className="flex items-center justify-end space-x-3 mt-8">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveConversation}
                  disabled={saveToNewProject ? !newProjectName.trim() : !selectedProjectId}
                  className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save Conversation
                </button>
    </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};

export default Chat;