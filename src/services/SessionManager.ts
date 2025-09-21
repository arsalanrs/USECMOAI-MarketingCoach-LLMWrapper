// Session Management Service
// Handles the flow between guest sessions and authenticated user sessions

import { SupabaseAPI } from './supabase';

export interface SessionData {
  sessionId: string;
  messages: any[];
  userId?: string;
  projectId?: number;
  isGuest: boolean;
  createdAt: string;
}

export class SessionManager {
  // Create a new session
  static async createSession(userId?: string, projectId?: number): Promise<{ success: boolean; sessionId?: string; error?: string }> {
    try {
      if (userId) {
        // Authenticated user - create in database
        const response = await SupabaseAPI.sessions.createSession({
          user_id: userId,
          project_id: projectId
        });
        
        if (response.success && response.data) {
          return { success: true, sessionId: response.data.session_id };
        } else {
          return { success: false, error: response.error || 'Failed to create session' };
        }
      } else {
        // Guest user - create local session
        const sessionId = `guest_${Date.now()}`;
        return { success: true, sessionId };
      }
    } catch (error) {
      console.error('SessionManager: Error creating session:', error);
      return { success: false, error: 'Failed to create session' };
    }
  }

  // Save guest session to user account
  static async saveGuestSessionToUser(guestSessionId: string, userId: string, projectName: string): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('SessionManager: Saving guest session to user account...');
      
      // 1. Get guest session messages from localStorage
      const guestMessages = this.getStoredMessages(guestSessionId);
      console.log('SessionManager: Found', guestMessages.length, 'guest messages');
      
      if (guestMessages.length === 0) {
        return { success: false, error: 'No messages found in guest session' };
      }

      // 2. Create new project for the user
      const projectResponse = await SupabaseAPI.projects.createProject({
        user_id: userId,
        name: projectName,
        description: `Marketing strategy session - ${new Date().toLocaleDateString()}`,
        session_id: null // Will be updated after session creation
      });

      if (!projectResponse.success || !projectResponse.data) {
        return { success: false, error: 'Failed to create project' };
      }

      const projectId = projectResponse.data.id;
      console.log('SessionManager: Created project with ID:', projectId);

      // 3. Create new authenticated session
      const sessionResponse = await SupabaseAPI.sessions.createSession({
        user_id: userId,
        project_id: projectId
      });

      if (!sessionResponse.success || !sessionResponse.data) {
        return { success: false, error: 'Failed to create authenticated session' };
      }

      const newSessionId = sessionResponse.data.session_id;
      console.log('SessionManager: Created authenticated session:', newSessionId);

      // 4. Save all messages to the new session
      for (const message of guestMessages) {
        try {
          await SupabaseAPI.messages.sendMessage({
            session_id: newSessionId,
            message: message.message,
            sender: message.sender,
            message_type: 'text'
          });
        } catch (error) {
          console.error('SessionManager: Error saving message:', error);
        }
      }

      // 5. Update project with session ID
      await SupabaseAPI.projects.updateProject(projectId, {
        session_id: newSessionId
      });

      // 6. Clean up guest session
      this.clearGuestSession(guestSessionId);

      console.log('SessionManager: Successfully saved guest session to user account');
      return { success: true };

    } catch (error) {
      console.error('SessionManager: Error saving guest session:', error);
      return { success: false, error: 'Failed to save guest session' };
    }
  }

  // Get stored messages from localStorage
  static getStoredMessages(sessionId: string): any[] {
    try {
      const stored = localStorage.getItem(`strategybot_messages_${sessionId}`);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('SessionManager: Error getting stored messages:', error);
      return [];
    }
  }

  // Store messages in localStorage
  static storeMessages(sessionId: string, messages: any[]): void {
    try {
      localStorage.setItem(`strategybot_messages_${sessionId}`, JSON.stringify(messages));
    } catch (error) {
      console.error('SessionManager: Error storing messages:', error);
    }
  }

  // Clear guest session data
  static clearGuestSession(sessionId: string): void {
    try {
      localStorage.removeItem(`strategybot_messages_${sessionId}`);
      localStorage.removeItem('strategybot_current_session_id');
      localStorage.removeItem('strategybot_should_resume');
    } catch (error) {
      console.error('SessionManager: Error clearing guest session:', error);
    }
  }

  // Get current session ID from localStorage
  static getCurrentSessionId(): string | null {
    return localStorage.getItem('strategybot_current_session_id');
  }

  // Set current session ID in localStorage
  static setCurrentSessionId(sessionId: string): void {
    localStorage.setItem('strategybot_current_session_id', sessionId);
  }

  // Check if session should be resumed
  static shouldResumeSession(): boolean {
    return localStorage.getItem('strategybot_should_resume') === 'true';
  }

  // Set session resume flag
  static setShouldResumeSession(shouldResume: boolean): void {
    localStorage.setItem('strategybot_should_resume', shouldResume.toString());
  }
}
