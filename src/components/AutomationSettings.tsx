import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Zap, 
  Mail, 
  MessageSquare, 
  FileText, 
  ToggleLeft, 
  ToggleRight,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { N8nService } from '../services/n8n';
import { n8nConfig, defaultAutomationRules, AutomationRule } from '../config/n8n';

interface AutomationSettingsProps {
  onClose: () => void;
}

const AutomationSettings: React.FC<AutomationSettingsProps> = ({ onClose }) => {
  const [config, setConfig] = useState(n8nConfig);
  const [rules, setRules] = useState<AutomationRule[]>(defaultAutomationRules);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  const handleConfigChange = (field: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRuleToggle = (ruleId: string) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule
    ));
  };

  const testConnection = async () => {
    setLoading(true);
    setTestResult(null);
    
    try {
      // Initialize n8n service with current config
      N8nService.initialize({
        baseUrl: config.baseUrl,
        apiKey: config.apiKey
      });

      // Test with a simple webhook call
      const result = await N8nService.triggerWebhook('session_created', 'test-session', 'test-user', {
        test: true,
        timestamp: new Date().toISOString()
      });

      if (result.success) {
        setTestResult('✅ Connection successful! n8n is responding correctly.');
      } else {
        setTestResult(`❌ Connection failed: ${result.error}`);
      }
    } catch (error) {
      setTestResult(`❌ Connection error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      // Save configuration to localStorage
      localStorage.setItem('n8n_config', JSON.stringify(config));
      localStorage.setItem('automation_rules', JSON.stringify(rules));
      
      // Initialize n8n service with new config
      N8nService.initialize({
        baseUrl: config.baseUrl,
        apiKey: config.apiKey
      });

      setTestResult('✅ Settings saved successfully!');
    } catch (error) {
      setTestResult(`❌ Failed to save settings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  const getRuleIcon = (rule: AutomationRule) => {
    switch (rule.trigger) {
      case 'session_created':
        return <Zap className="w-4 h-4" />;
      case 'session_completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'message_sent':
        return <MessageSquare className="w-4 h-4" />;
      case 'tool_completed':
        return <FileText className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'notification':
        return <Mail className="w-4 h-4" />;
      case 'report':
        return <FileText className="w-4 h-4" />;
      case 'workflow':
        return <Zap className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
              <Zap className="w-6 h-6 text-teal-600" />
              <span>n8n Automation Settings</span>
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          {/* Configuration Section */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">n8n Configuration</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  n8n Base URL
                </label>
                <input
                  type="url"
                  value={config.baseUrl}
                  onChange={(e) => handleConfigChange('baseUrl', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="http://localhost:5678"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  API Key
                </label>
                <input
                  type="password"
                  value={config.apiKey}
                  onChange={(e) => handleConfigChange('apiKey', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  placeholder="Your n8n API key"
                />
              </div>
            </div>
            
            <div className="mt-4">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={config.enabled}
                  onChange={(e) => handleConfigChange('enabled', e.target.checked)}
                  className="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                />
                <span className="text-sm font-medium text-gray-700">Enable n8n Automation</span>
              </label>
            </div>

            <div className="mt-4 flex space-x-3">
              <button
                onClick={testConnection}
                disabled={loading}
                className="btn-secondary inline-flex items-center space-x-2"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span>Test Connection</span>
              </button>
              <button
                onClick={saveSettings}
                disabled={saving}
                className="btn-primary inline-flex items-center space-x-2"
              >
                {saving ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>Save Settings</span>
              </button>
            </div>

            {testResult && (
              <div className={`mt-3 p-3 rounded-lg flex items-center space-x-2 ${
                testResult.includes('✅') ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
              }`}>
                {testResult.includes('✅') ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  <AlertCircle className="w-4 h-4" />
                )}
                <span className="text-sm">{testResult}</span>
              </div>
            )}
          </div>

          {/* Automation Rules Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Automation Rules</h3>
            <div className="space-y-4">
              {rules.map((rule) => (
                <div key={rule.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        {getRuleIcon(rule)}
                        <h4 className="font-medium text-gray-900">{rule.name}</h4>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          rule.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {rule.enabled ? 'Enabled' : 'Disabled'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                      
                      <div className="text-sm text-gray-500 mb-2">
                        <strong>Trigger:</strong> {rule.trigger}
                      </div>
                      
                      <div className="text-sm text-gray-500 mb-2">
                        <strong>Actions:</strong>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {rule.actions.map((action, index) => (
                            <span key={index} className="inline-flex items-center space-x-1 px-2 py-1 bg-teal-100 text-teal-800 rounded text-xs">
                              {getActionIcon(action.type)}
                              <span>{action.type}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleRuleToggle(rule.id)}
                      className="ml-4"
                    >
                      {rule.enabled ? (
                        <ToggleRight className="w-6 h-6 text-teal-600" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-gray-400" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutomationSettings;


