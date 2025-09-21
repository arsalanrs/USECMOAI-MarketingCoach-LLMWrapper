import { supabase, TABLES } from '../lib/supabase';
import {
  UserProject,
  CreateProjectRequest,
  ApiResponse,
} from '../types/supabase';

export class UserProjectsService {
  // Create a new project
  static async createProject(request: CreateProjectRequest, userId: string): Promise<ApiResponse<UserProject>> {
    try {
      const projectData = {
        user_id: userId,
        project_name: request.project_name,
        project_description: request.project_description || '',
        session_ids: request.session_ids || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.USER_PROJECTS)
        .insert([projectData])
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      console.error('Create project error:', error);
      return { data: null, error: 'Failed to create project', success: false };
    }
  }

  // Get all projects for a user
  static async getUserProjects(userId: string): Promise<ApiResponse<UserProject[]>> {
    try {
      console.log('🔍 UserProjectsService: Getting projects for user:', userId);
      const { data, error } = await supabase
        .from(TABLES.USER_PROJECTS)
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      console.log('🔍 UserProjectsService: Query result:', { data, error });

      if (error) {
        console.error('🔍 UserProjectsService: Error:', error.message);
        return { data: null, error: error.message, success: false };
      }

      console.log('🔍 UserProjectsService: Success, returning data:', data);
      return { data, error: null, success: true };
    } catch (error) {
      console.error('🔍 UserProjectsService: Exception:', error);
      return { data: null, error: 'Failed to fetch projects', success: false };
    }
  }

  // Get a specific project
  static async getProject(projectId: number, userId: string): Promise<ApiResponse<UserProject>> {
    try {
      const { data, error } = await supabase
        .from(TABLES.USER_PROJECTS)
        .select('*')
        .eq('id', projectId)
        .eq('user_id', userId)
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      console.error('Get project error:', error);
      return { data: null, error: 'Failed to fetch project', success: false };
    }
  }

  // Update a project
  static async updateProject(
    projectId: number,
    userId: string,
    updates: Partial<CreateProjectRequest>
  ): Promise<ApiResponse<UserProject>> {
    try {
      const updateData = {
        ...updates,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from(TABLES.USER_PROJECTS)
        .update(updateData)
        .eq('id', projectId)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data, error: null, success: true };
    } catch (error) {
      console.error('Update project error:', error);
      return { data: null, error: 'Failed to update project', success: false };
    }
  }

  // Delete a project
  static async deleteProject(projectId: number, userId: string): Promise<ApiResponse<boolean>> {
    try {
      const { error } = await supabase
        .from(TABLES.USER_PROJECTS)
        .delete()
        .eq('id', projectId)
        .eq('user_id', userId);

      if (error) {
        return { data: null, error: error.message, success: false };
      }

      return { data: true, error: null, success: true };
    } catch (error) {
      console.error('Delete project error:', error);
      return { data: null, error: 'Failed to delete project', success: false };
    }
  }

  // Add session to project
  static async addSessionToProject(
    projectId: number,
    userId: string,
    sessionId: string
  ): Promise<ApiResponse<UserProject>> {
    try {
      // First get the current project
      const projectResponse = await this.getProject(projectId, userId);
      if (!projectResponse.success || !projectResponse.data) {
        return projectResponse as any;
      }

      const currentSessionIds = projectResponse.data.session_ids || [];
      if (!currentSessionIds.includes(sessionId)) {
        currentSessionIds.push(sessionId);
      }

      return await this.updateProject(projectId, userId, {
        session_ids: currentSessionIds,
      });
    } catch (error) {
      console.error('Add session to project error:', error);
      return { data: null, error: 'Failed to add session to project', success: false };
    }
  }

  // Remove session from project
  static async removeSessionFromProject(
    projectId: number,
    userId: string,
    sessionId: string
  ): Promise<ApiResponse<UserProject>> {
    try {
      // First get the current project
      const projectResponse = await this.getProject(projectId, userId);
      if (!projectResponse.success || !projectResponse.data) {
        return projectResponse as any;
      }

      const currentSessionIds = projectResponse.data.session_ids || [];
      const updatedSessionIds = currentSessionIds.filter(id => id !== sessionId);

      return await this.updateProject(projectId, userId, {
        session_ids: updatedSessionIds,
      });
    } catch (error) {
      console.error('Remove session from project error:', error);
      return { data: null, error: 'Failed to remove session from project', success: false };
    }
  }
}
