import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  FolderOpen, 
  Calendar, 
  MessageCircle, 
  TrendingUp, 
  MoreVertical,
  Edit,
  Trash2,
  Play,
  Loader2,
  AlertCircle,
  Wifi,
  WifiOff,
  RefreshCw,
  Save,
  Clock,
  User,
  Bot,
  ArrowRight,
  Gamepad2
} from 'lucide-react';
import { SupabaseAPI } from '../services/supabase';
import { UserProjectsService } from '../services/userProjects';
import { useAuth } from '../contexts/AuthContext';
import { StrategySession, UserProject } from '../types/supabase';

const Projects: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<UserProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Fetch user projects from Supabase
  useEffect(() => {
    const fetchData = async () => {
      if (!user) {
        console.log('🔍 Projects: No user, redirecting to auth');
        // Redirect to auth if no user
        window.location.href = '/auth';
        return;
      }
      
      console.log('🔍 Projects: Starting fetch for user:', user.id);
      setLoading(true);
      setError(null);
      
      try {
        // Fetch user projects
        console.log('🔍 Projects: Calling UserProjectsService.getUserProjects...');
        const projectsResponse = await UserProjectsService.getUserProjects(user.id);
        console.log('🔍 Projects: Response:', projectsResponse);
        
        if (projectsResponse.success && projectsResponse.data) {
          console.log('🔍 Projects: Success, setting projects:', projectsResponse.data);
          setProjects(projectsResponse.data);
        } else {
          console.error('🔍 Projects: Failed to fetch projects:', projectsResponse.error);
          setError('Failed to load projects');
        }
        
        setError(null);
      } catch (err) {
        console.error('🔍 Projects: Error fetching data:', err);
        setError('Failed to load data');
      } finally {
        console.log('🔍 Projects: Setting loading to false');
        setLoading(false);
      }
    };

    fetchData();

    // Listen for online/offline events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user]);

  const handleRefresh = async () => {
    if (!user) return;
    
    setRefreshing(true);
    setError(null);
    
    try {
      const projectsResponse = await UserProjectsService.getUserProjects(user.id);
      
      if (projectsResponse.success && projectsResponse.data) {
        setProjects(projectsResponse.data);
      } else {
        console.error('Failed to refresh projects:', projectsResponse.error);
        setError('Failed to refresh projects');
      }
      
      setError(null);
    } catch (err) {
      console.error('Error refreshing data:', err);
      setError('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  const handleResumeSession = (sessionId: string) => {
    // Navigate to chat with the specific session ID
    navigate(`/chat?session=${sessionId}`);
  };

  const handleCreateProject = async () => {
    if (!user || !newProjectName.trim()) return;

    try {
      const response = await UserProjectsService.createProject({
        project_name: newProjectName.trim(),
        project_description: newProjectDescription.trim(),
      }, user.id);

      if (response.success && response.data) {
        setProjects(prev => [response.data!, ...prev]);
        setNewProjectName('');
        setNewProjectDescription('');
        setShowNewProjectModal(false);
      } else {
        setError(response.error || 'Failed to create project');
      }
    } catch (err) {
      console.error('Error creating project:', err);
      setError('Failed to create project');
    }
  };

  const handleDeleteProject = async (projectId: number) => {
    if (!user) return;

    try {
      const response = await UserProjectsService.deleteProject(projectId, user.id);
      if (response.success) {
        setProjects(prev => prev.filter(p => p.id !== projectId));
      } else {
        setError(response.error || 'Failed to delete project');
      }
    } catch (err) {
      console.error('Error deleting project:', err);
      setError('Failed to delete project');
    }
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading your conversation saves...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-100 py-8"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">My Projects</h1>
              <p className="text-gray-600">Manage and continue your marketing strategy conversations</p>
            </div>
            
            <div className="flex items-center space-x-4 mt-4 sm:mt-0">
              {/* Connection Status */}
              {isOnline ? (
                <div className="flex items-center space-x-1 text-green-600 bg-green-50 px-3 py-1 rounded-full">
                  <Wifi className="w-4 h-4" />
                  <span className="text-sm font-medium">Live</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                  <WifiOff className="w-4 h-4" />
                  <span className="text-sm font-medium">Offline</span>
                </div>
              )}
              
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="text-sm">Refresh</span>
              </button>
            </div>
          </div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2 text-red-800">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {/* Create New Project Card - Always First */}
            <motion.div 
              key="create-new"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              whileHover={{ 
                y: -4,
                transition: { duration: 0.2 }
              }}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group cursor-pointer border-2 border-dashed border-gray-300 hover:border-blue-400"
              onClick={() => setShowNewProjectModal(true)}
            >
              <div className="flex flex-col items-center justify-center h-full min-h-[200px] text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-gradient-from to-gradient-to rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Plus className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  Create New Project
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Start a new marketing strategy project
                </p>
                <div className="text-xs text-gray-400">
                  Click to get started
                </div>
              </div>
            </motion.div>

            {/* Existing Projects */}
            {projects.map((project, index) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ 
                  duration: 0.3, 
                  delay: (index + 1) * 0.1
                }}
                whileHover={{ 
                  y: -4,
                  transition: { duration: 0.2 }
                }}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-gradient-from to-gradient-to rounded-lg flex items-center justify-center">
                      <FolderOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                        {project.project_name}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {project.session_ids?.length || 0} conversations
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteProject(project.id);
                    }}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                {/* Project Description */}
                {project.project_description && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {project.project_description}
                    </p>
                  </div>
                )}
                
                {/* Project Info */}
                <div className="space-y-2 mb-6">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Created: {new Date(project.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <MessageCircle className="w-4 h-4" />
                    <span>{project.session_ids?.length || 0} conversations</span>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="space-y-2">
                  <button
                    onClick={() => navigate(`/chat?project=${project.id}`)}
                    className="w-full bg-gradient-to-r from-gradient-from to-gradient-to text-white py-3 rounded-lg font-medium hover:shadow-lg transition-all duration-300 inline-flex items-center justify-center space-x-2 group-hover:scale-105"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Start New Chat</span>
                  </button>
                  
                  {project.session_ids && project.session_ids.length > 0 && (
                    <button
                      onClick={() => {
                        // Navigate to the most recent session in this project
                        const latestSessionId = project.session_ids[project.session_ids.length - 1];
                        navigate(`/chat?session=${latestSessionId}`);
                      }}
                      className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-200 transition-colors inline-flex items-center justify-center space-x-2"
                    >
                      <Play className="w-4 h-4" />
                      <span>Continue Latest Chat</span>
                    </button>
                  )}
                  
                  {project.session_ids && project.session_ids.length > 1 && (
                    <button
                      onClick={() => {
                        // Show all sessions in this project
                        navigate(`/projects/${project.id}/sessions`);
                      }}
                      className="w-full bg-blue-50 text-blue-700 py-2 rounded-lg font-medium hover:bg-blue-100 transition-colors inline-flex items-center justify-center space-x-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>View All Sessions</span>
                    </button>
                  )}
                </div>
              </motion.div>
            ))}

            {/* Empty Project Slots */}
            {Array.from({ length: Math.max(0, 7 - projects.length) }).map((_, index) => (
              <motion.div 
                key={`empty-${index}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ 
                  duration: 0.3, 
                  delay: (projects.length + index + 1) * 0.1
                }}
                className="bg-gray-50 rounded-xl p-6 border-2 border-dashed border-gray-200 min-h-[200px] flex items-center justify-center"
              >
                <div className="text-center text-gray-400">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <FolderOpen className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm">Empty Project Slot</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* New Project Modal */}
        <AnimatePresence>
          {showNewProjectModal && (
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
                  <div className="w-10 h-10 bg-gradient-to-r from-gradient-from to-gradient-to rounded-lg flex items-center justify-center">
                    <FolderOpen className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Create New Project</h3>
                </div>
                
                <div className="space-y-4">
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
                </div>
                
                <div className="flex items-center justify-end space-x-3 mt-8">
                  <button
                    onClick={() => setShowNewProjectModal(false)}
                    className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateProject}
                    disabled={!newProjectName.trim()}
                    className="bg-gradient-to-r from-gradient-from to-gradient-to text-white px-6 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Create Project
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Projects;