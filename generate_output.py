#!/usr/bin/env python3
"""
USECMO.AI Output Generator
Generates final outputs (PDF, reports, summaries) based on OpenAI's tool completion results.
"""

import json
import sys
from datetime import datetime
from typing import Dict, Any, List
import argparse

class OutputGenerator:
    def __init__(self):
        self.tools_outputs = {
            'vision_mapper': {
                'output_type': 'pdf',
                'template': 'vision_statement_template',
                'sections': ['vision_statement', 'mission_statement', 'values', 'goals']
            },
            'smart_goal_builder': {
                'output_type': 'pdf',
                'template': 'smart_goals_template',
                'sections': ['goals', 'objectives', 'metrics', 'timeline']
            },
            'strategy_roadmap': {
                'output_type': 'pdf',
                'template': 'roadmap_template',
                'sections': ['phases', 'milestones', 'actions', 'resources']
            },
            'brand_audit': {
                'output_type': 'report',
                'template': 'audit_report_template',
                'sections': ['current_state', 'gaps', 'recommendations', 'action_plan']
            },
            'customer_canvas': {
                'output_type': 'pdf',
                'template': 'customer_profile_template',
                'sections': ['personas', 'journey_map', 'pain_points', 'opportunities']
            },
            'customer_journey': {
                'output_type': 'pdf',
                'template': 'journey_map_template',
                'sections': ['touchpoints', 'emotions', 'pain_points', 'optimization']
            },
            'marketing_audit': {
                'output_type': 'report',
                'template': 'audit_report_template',
                'sections': ['current_performance', 'gaps', 'recommendations', 'priority_matrix']
            },
            'root_cause_analysis': {
                'output_type': 'report',
                'template': 'analysis_report_template',
                'sections': ['root_causes', 'impact_analysis', 'solutions', 'implementation']
            }
        }

    def generate_output(self, tool_name: str, conversation_data: Dict[str, Any], final_output: str) -> Dict[str, Any]:
        """Generate the appropriate output based on tool completion."""
        
        if tool_name not in self.tools_outputs:
            return self._generate_generic_output(conversation_data, final_output)
        
        tool_config = self.tools_outputs[tool_name]
        output_type = tool_config['output_type']
        
        if output_type == 'pdf':
            return self._generate_pdf_output(tool_name, conversation_data, final_output, tool_config)
        elif output_type == 'report':
            return self._generate_report_output(tool_name, conversation_data, final_output, tool_config)
        else:
            return self._generate_generic_output(conversation_data, final_output)

    def _generate_pdf_output(self, tool_name: str, conversation_data: Dict[str, Any], final_output: str, config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate PDF output for tools like Vision Mapper, SMART Goals, etc."""
        
        sections = config['sections']
        template = config['template']
        
        # Extract structured data from conversation
        structured_data = self._extract_structured_data(conversation_data, sections)
        
        return {
            'output_type': 'pdf',
            'tool_name': tool_name,
            'template': template,
            'title': f"{tool_name.replace('_', ' ').title()} - Marketing Strategy",
            'sections': structured_data,
            'final_output': final_output,
            'generated_at': datetime.now().isoformat(),
            'metadata': {
                'conversation_length': len(conversation_data.get('messages', [])),
                'completion_percentage': conversation_data.get('progress', 100)
            }
        }

    def _generate_report_output(self, tool_name: str, conversation_data: Dict[str, Any], final_output: str, config: Dict[str, Any]) -> Dict[str, Any]:
        """Generate report output for audit and analysis tools."""
        
        sections = config['sections']
        template = config['template']
        
        # Extract structured data from conversation
        structured_data = self._extract_structured_data(conversation_data, sections)
        
        return {
            'output_type': 'report',
            'tool_name': tool_name,
            'template': template,
            'title': f"{tool_name.replace('_', ' ').title()} - Analysis Report",
            'sections': structured_data,
            'final_output': final_output,
            'executive_summary': self._generate_executive_summary(structured_data, final_output),
            'generated_at': datetime.now().isoformat(),
            'metadata': {
                'conversation_length': len(conversation_data.get('messages', [])),
                'completion_percentage': conversation_data.get('progress', 100)
            }
        }

    def _generate_generic_output(self, conversation_data: Dict[str, Any], final_output: str) -> Dict[str, Any]:
        """Generate a generic summary output."""
        
        return {
            'output_type': 'summary',
            'title': 'Marketing Strategy Summary',
            'content': final_output,
            'conversation_summary': self._generate_conversation_summary(conversation_data),
            'generated_at': datetime.now().isoformat(),
            'metadata': {
                'conversation_length': len(conversation_data.get('messages', [])),
                'completion_percentage': conversation_data.get('progress', 100)
            }
        }

    def _extract_structured_data(self, conversation_data: Dict[str, Any], sections: List[str]) -> Dict[str, Any]:
        """Extract structured data from conversation based on tool sections."""
        
        structured_data = {}
        
        # Extract data based on conversation context
        messages = conversation_data.get('messages', [])
        
        for section in sections:
            if section == 'vision_statement':
                structured_data[section] = self._extract_vision_statement(messages)
            elif section == 'goals':
                structured_data[section] = self._extract_goals(messages)
            elif section == 'personas':
                structured_data[section] = self._extract_personas(messages)
            elif section == 'current_state':
                structured_data[section] = self._extract_current_state(messages)
            elif section == 'root_causes':
                structured_data[section] = self._extract_root_causes(messages)
            else:
                structured_data[section] = self._extract_generic_section(messages, section)
        
        return structured_data

    def _extract_vision_statement(self, messages: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract vision statement from conversation."""
        # This would parse the conversation to extract vision-related content
        return {
            'vision': 'Extracted from conversation',
            'mission': 'Extracted from conversation',
            'values': ['Value 1', 'Value 2', 'Value 3']
        }

    def _extract_goals(self, messages: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract SMART goals from conversation."""
        return {
            'specific_goals': ['Goal 1', 'Goal 2'],
            'measurable_metrics': ['Metric 1', 'Metric 2'],
            'achievable_timeline': '3-6 months',
            'relevant_objectives': ['Objective 1', 'Objective 2']
        }

    def _extract_personas(self, messages: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract customer personas from conversation."""
        return {
            'primary_persona': {
                'name': 'Primary Customer',
                'demographics': 'Extracted from conversation',
                'pain_points': ['Pain 1', 'Pain 2'],
                'goals': ['Goal 1', 'Goal 2']
            },
            'secondary_persona': {
                'name': 'Secondary Customer',
                'demographics': 'Extracted from conversation',
                'pain_points': ['Pain 1', 'Pain 2'],
                'goals': ['Goal 1', 'Goal 2']
            }
        }

    def _extract_current_state(self, messages: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract current state analysis from conversation."""
        return {
            'strengths': ['Strength 1', 'Strength 2'],
            'weaknesses': ['Weakness 1', 'Weakness 2'],
            'opportunities': ['Opportunity 1', 'Opportunity 2'],
            'threats': ['Threat 1', 'Threat 2']
        }

    def _extract_root_causes(self, messages: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Extract root cause analysis from conversation."""
        return {
            'primary_causes': ['Cause 1', 'Cause 2'],
            'contributing_factors': ['Factor 1', 'Factor 2'],
            'impact_assessment': 'High/Medium/Low',
            'solution_priorities': ['Priority 1', 'Priority 2']
        }

    def _extract_generic_section(self, messages: List[Dict[str, Any]], section: str) -> Dict[str, Any]:
        """Extract generic section data from conversation."""
        return {
            'content': f'Extracted {section} from conversation',
            'key_points': ['Point 1', 'Point 2', 'Point 3'],
            'recommendations': ['Recommendation 1', 'Recommendation 2']
        }

    def _generate_executive_summary(self, structured_data: Dict[str, Any], final_output: str) -> str:
        """Generate executive summary for reports."""
        return f"""
        Executive Summary:
        
        This analysis provides a comprehensive overview of the marketing strategy development process.
        Key findings include {len(structured_data)} main areas of focus, with specific recommendations
        for implementation and optimization.
        
        {final_output[:200]}...
        """

    def _generate_conversation_summary(self, conversation_data: Dict[str, Any]) -> str:
        """Generate a summary of the conversation."""
        messages = conversation_data.get('messages', [])
        return f"""
        Conversation Summary:
        - Total messages: {len(messages)}
        - Duration: {conversation_data.get('duration', 'Unknown')}
        - Key topics discussed: {', '.join(conversation_data.get('topics', []))}
        """

def main():
    parser = argparse.ArgumentParser(description='Generate output from OpenAI tool completion')
    parser.add_argument('--tool', required=True, help='Tool name that was completed')
    parser.add_argument('--conversation', required=True, help='Path to conversation data JSON file')
    parser.add_argument('--output', required=True, help='Path to final output JSON file')
    parser.add_argument('--result', required=True, help='Path to save generated result')
    
    args = parser.parse_args()
    
    # Load conversation data
    with open(args.conversation, 'r') as f:
        conversation_data = json.load(f)
    
    # Load final output
    with open(args.output, 'r') as f:
        final_output = json.load(f)
    
    # Generate output
    generator = OutputGenerator()
    result = generator.generate_output(args.tool, conversation_data, final_output)
    
    # Save result
    with open(args.result, 'w') as f:
        json.dump(result, f, indent=2)
    
    print(f"Generated {result['output_type']} output for {args.tool}")
    print(f"Result saved to {args.result}")

if __name__ == '__main__':
    main()
