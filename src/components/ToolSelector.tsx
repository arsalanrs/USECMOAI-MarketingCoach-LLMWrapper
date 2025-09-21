import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Search, 
  Users, 
  FileText, 
  Layers, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  ArrowUpRight,
  Award,
  Share2,
  Mail,
  MousePointer,
  Handshake,
  Shield,
  Calculator,
  Bot,
  ArrowRight,
  CheckCircle,
  Loader2,
  AlertCircle,
  Wifi,
  WifiOff,
  X,
  Filter,
  Grid,
  List
} from 'lucide-react';
import { SupabaseAPI } from '../services/supabase';
import { StrategyTool } from '../types/supabase';
import { getToolsFromN8n } from '../utils/n8nApi';

interface ToolSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (tool: StrategyTool) => void;
  currentTool?: StrategyTool | null;
}

const ToolSelector: React.FC<ToolSelectorProps> = ({ 
  isOpen, 
  onClose, 
  onSelectTool, 
  currentTool 
}) => {
  const [tools, setTools] = useState<StrategyTool[]>([]);
  const [groupedTools, setGroupedTools] = useState<{ [category: string]: StrategyTool[] }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const iconMap: { [key: string]: React.ComponentType<any> } = {
    Target,
    Search,
    Users,
    FileText,
    Layers,
    Calendar,
    DollarSign,
    TrendingUp,
    ArrowUpRight,
    Award,
    Share2,
    Mail,
    MousePointer,
    Handshake,
    Shield,
    Calculator,
    Bot,
  };

  // Fetch tools from n8n or Supabase
  useEffect(() => {
    const fetchTools = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Try n8n first, fallback to Supabase
        let response;
        try {
          const n8nResponse = await getToolsFromN8n();
          if (n8nResponse.tools && n8nResponse.tools.length > 0) {
            // Group tools by category
            const grouped = n8nResponse.tools.reduce((acc, tool) => {
              const category = tool.category || 'other';
              if (!acc[category]) {
                acc[category] = [];
              }
              acc[category].push(tool);
              return acc;
            }, {} as { [category: string]: StrategyTool[] });
            
            setGroupedTools(grouped);
            setTools(n8nResponse.tools);
            return;
          }
        } catch (n8nError) {
          console.warn('n8n tools fetch failed, falling back to Supabase:', n8nError);
        }

        // Fallback to Supabase
        response = await SupabaseAPI.tools.getToolsByCategory();
        
        if (response.success && response.data) {
          setGroupedTools(response.data);
          // Flatten for all tools view
          const allTools = Object.values(response.data).flat();
          setTools(allTools);
        } else {
          setError(response.error || 'Failed to load tools');
        }
      } catch (err) {
        console.error('Error fetching tools:', err);
        setError('Failed to load tools');
      } finally {
        setLoading(false);
      }
    };

    if (isOpen) {
      fetchTools();
    }
  }, [isOpen]);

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

  const getCategoryInfo = (category: string) => {
    const categoryMap: { [key: string]: { name: string; description: string; color: string } } = {
      'discovery': { 
        name: 'Discovery', 
        description: 'Tools to understand your market and customers', 
        color: 'blue' 
      },
      'analysis': { 
        name: 'Analysis', 
        description: 'Analyze competitors and market opportunities', 
        color: 'green' 
      },
      'strategy': { 
        name: 'Strategy', 
        description: 'Develop comprehensive marketing strategies', 
        color: 'purple' 
      },
      'execution': { 
        name: 'Execution', 
        description: 'Implement and execute marketing campaigns', 
        color: 'orange' 
      },
      'optimization': { 
        name: 'Optimization', 
        description: 'Optimize and improve marketing performance', 
        color: 'teal' 
      },
      'measurement': { 
        name: 'Measurement', 
        description: 'Track and measure marketing results', 
        color: 'red' 
      },
      'automation': { 
        name: 'Automation', 
        description: 'Automate marketing processes and workflows', 
        color: 'indigo' 
      },
      'integration': { 
        name: 'Integration', 
        description: 'Integrate with external tools and platforms', 
        color: 'pink' 
      },
      'custom': { 
        name: 'Custom', 
        description: 'Custom tools and specialized solutions', 
        color: 'gray' 
      }
    };
    
    return categoryMap[category] || { 
      name: category.charAt(0).toUpperCase() + category.slice(1), 
      description: 'Marketing strategy tools', 
      color: 'gray' 
    };
  };

  const getCategoryColorClasses = (color: string) => {
    const colorMap: { [key: string]: { bg: string; text: string; border: string } } = {
      blue: { bg: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
      green: { bg: 'bg-green-50', text: 'text-green-800', border: 'border-green-200' },
      purple: { bg: 'bg-purple-50', text: 'text-purple-800', border: 'border-purple-200' },
      orange: { bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-200' },
      teal: { bg: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200' },
      red: { bg: 'bg-red-50', text: 'text-red-800', border: 'border-red-200' },
      indigo: { bg: 'bg-indigo-50', text: 'text-indigo-800', border: 'border-indigo-200' },
      pink: { bg: 'bg-pink-50', text: 'text-pink-800', border: 'border-pink-200' },
      gray: { bg: 'bg-gray-50', text: 'text-gray-800', border: 'border-gray-200' }
    };
    
    return colorMap[color] || colorMap.gray;
  };

  const renderToolCard = (tool: StrategyTool) => {
    const Icon = iconMap[tool.icon_name || tool.icon || 'Target'] || Target;
    const isSelected = currentTool?.id === tool.id;
    
    return (
      <div
        key={tool.id}
        className={`card cursor-pointer transition-all duration-200 hover:shadow-lg ${
          isSelected ? 'ring-2 ring-teal-500 bg-teal-50' : 'hover:shadow-md'
        }`}
        onClick={() => onSelectTool(tool)}
      >
        <div className="flex items-start space-x-4">
          <div 
            className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: `${tool.color_scheme || tool.color || '#0d9488'}20` }}
          >
            <Icon 
              className="w-6 h-6" 
              style={{ color: tool.color_scheme || tool.color || '#0d9488' }} 
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{tool.name}</h3>
              {isSelected && <CheckCircle className="w-5 h-5 text-teal-600" />}
            </div>
            <p className="text-gray-600 text-sm mb-3">{tool.description}</p>
            <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
              tool.category === 'discovery' ? 'bg-blue-100 text-blue-800' :
              tool.category === 'analysis' ? 'bg-green-100 text-green-800' :
              tool.category === 'strategy' ? 'bg-purple-100 text-purple-800' :
              tool.category === 'execution' ? 'bg-orange-100 text-orange-800' :
              tool.category === 'optimization' ? 'bg-teal-100 text-teal-800' :
              tool.category === 'measurement' ? 'bg-red-100 text-red-800' :
              tool.category === 'automation' ? 'bg-indigo-100 text-indigo-800' :
              tool.category === 'integration' ? 'bg-pink-100 text-pink-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {getCategoryInfo(tool.category).name}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const categories = Object.keys(groupedTools);
  const displayTools = selectedCategory === 'all' 
    ? tools 
    : groupedTools[selectedCategory] || [];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
                <Target className="w-6 h-6 text-teal-600" />
                <span>Select Marketing Tool</span>
              </h2>
              <p className="text-gray-600 mt-1">
                Choose a tool to start your marketing strategy session
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Connection Status */}
        <div className="px-6 py-3 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-green-600" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-600" />
              )}
              <span className={`text-sm ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
                {isOnline ? 'Connected to Supabase' : 'Offline - using cached data'}
              </span>
            </div>
            
            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-teal-100 text-teal-600' : 'text-gray-400'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-teal-100 text-teal-600' : 'text-gray-400'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2 mb-3">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by Category:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === 'all' 
                  ? 'bg-teal-100 text-teal-800' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All Tools ({tools.length})
            </button>
            {categories.map(category => {
              const categoryInfo = getCategoryInfo(category);
              const toolCount = groupedTools[category]?.length || 0;
              return (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category 
                      ? `${getCategoryColorClasses(categoryInfo.color).bg} ${getCategoryColorClasses(categoryInfo.color).text}` 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {categoryInfo.name} ({toolCount})
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex items-center space-x-2 text-gray-600">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading marketing tools...</span>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to Load Tools</h3>
                <p className="text-gray-600 mb-4">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="btn-primary"
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : displayTools.length === 0 ? (
            <div className="text-center py-12">
              <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Tools Found</h3>
              <p className="text-gray-600">
                {selectedCategory === 'all' 
                  ? 'No marketing tools are available at the moment.' 
                  : `No tools found in the ${getCategoryInfo(selectedCategory).name} category.`}
              </p>
            </div>
          ) : (
            <div className={`${
              viewMode === 'grid' 
                ? 'grid md:grid-cols-2 lg:grid-cols-3 gap-6' 
                : 'space-y-4'
            }`}>
              {displayTools.map(renderToolCard)}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {displayTools.length} tool{displayTools.length !== 1 ? 's' : ''} available
            </div>
            <button
              onClick={onClose}
              className="btn-secondary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToolSelector;
