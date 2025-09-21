// Profile interface for the profiles table
export interface Profile {
  user_id: string;
  full_name: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
}

export interface StrategyTool {
  id: string;
  name: string;
  description: string;
  category: string;
  icon_name: string;
  color_scheme: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Legacy fields for backward compatibility
  icon?: string;
  color?: string;
}

export interface ToolStep {
  id: string;
  tool_id: string;
  step_number: number;
  question: string;
  input_type: 'text' | 'textarea' | 'select' | 'multiselect';
  options?: string[];
  is_required: boolean;
  created_at: string;
}

export interface StrategySession {
  session_id: string;
  user_id: string;
  project_id?: number;
  status: 'active' | 'completed' | 'paused';
  phase: string;
  progress: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string;
}

export interface SessionMessage {
  id: string;
  session_id: string;
  role: 'user' | 'bot';
  content: string;
  message_type: 'text' | 'system' | 'tool_response';
  metadata?: any;
  created_at: string;
}

export interface SessionExport {
  id: string;
  session_id: string;
  export_type: 'pdf' | 'docx' | 'json';
  file_url: string;
  file_size: number;
  created_at: string;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface CreateSessionRequest {
  user_id?: string;
  project_id?: number;
}

export interface UpdateSessionRequest {
  status?: 'active' | 'completed' | 'paused';
  phase?: string;
  progress?: number;
}

export interface SendMessageRequest {
  session_id: string;
  message: string;
  sender: 'user' | 'bot';
  message_type?: 'text' | 'system' | 'tool_response';
  metadata?: any;
}

// Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface UserProject {
  id: number;
  user_id: string;
  project_name: string;
  project_description?: string;
  session_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  needsVerification?: boolean;
  created_at?: string;
  email_confirmed_at?: string;
  last_sign_in_at?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface PasswordResetRequest {
  email: string;
}

export interface CreateProjectRequest {
  project_name: string;
  project_description?: string;
  session_ids?: string[];
}
