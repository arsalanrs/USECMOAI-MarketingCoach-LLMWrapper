import React from 'react';
import { Target, ArrowRight } from 'lucide-react';
import { StrategyTool } from '../types/supabase';

interface ToolCategorySectionProps {
  title: string;
  description: string;
  tools: StrategyTool[];
  categoryType: 'core' | 'advanced' | 'specialized';
  onToolSelect?: (tool: StrategyTool) => void;
}

const ToolCategorySection: React.FC<ToolCategorySectionProps> = ({
  title,
  description,
  tools,
  categoryType,
  onToolSelect
}) => {
  const iconMap: { [key: string]: React.ComponentType<any> } = {
    Target,
    // Add more icons as needed
  };

  const getCategoryColor = (type: string) => {
    switch (type) {
      case 'core':
        return {
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800',
          accent: 'bg-blue-100'
        };
      case 'advanced':
        return {
          bg: 'bg-purple-50',
          border: 'border-purple-200',
          text: 'text-purple-800',
          accent: 'bg-purple-100'
        };
      case 'specialized':
        return {
          bg: 'bg-teal-50',
          border: 'border-teal-200',
          text: 'text-teal-800',
          accent: 'bg-teal-100'
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800',
          accent: 'bg-gray-100'
        };
    }
  };

  const colors = getCategoryColor(categoryType);

  if (tools.length === 0) {
    return null;
  }

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-xl p-6`}>
      <div className="mb-6">
        <h3 className={`text-xl font-bold ${colors.text} mb-2`}>
          {title}
        </h3>
        <p className="text-gray-600">
          {description}
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => {
          const Icon = iconMap[tool.icon_name || tool.icon || 'Target'] || Target;
          const toolColor = tool.color_scheme || tool.color || '#0d9488';
          
          return (
            <div
              key={tool.id}
              className={`bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow duration-200 ${
                onToolSelect ? 'cursor-pointer' : ''
              }`}
              onClick={() => onToolSelect?.(tool)}
            >
              <div className="flex items-start space-x-3">
                <div 
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${toolColor}20` }}
                >
                  <Icon 
                    className="w-5 h-5" 
                    style={{ color: toolColor }} 
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">
                    {tool.name}
                  </h4>
                  <p className="text-gray-600 text-xs mb-2 line-clamp-2">
                    {tool.description}
                  </p>
                  <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${colors.accent} ${colors.text}`}>
                    {tool.category.charAt(0).toUpperCase() + tool.category.slice(1)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {onToolSelect && (
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              // Select the first tool in this category
              if (tools.length > 0) {
                onToolSelect(tools[0]);
              }
            }}
            className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${colors.accent} ${colors.text} hover:opacity-80`}
          >
            <span>Start with {title}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ToolCategorySection;


