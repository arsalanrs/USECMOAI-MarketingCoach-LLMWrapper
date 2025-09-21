# Tool Knowledge Update for n8n Workflow

## 🎯 **What You Need to Add**

You need to replace the simple tool list in your AI prompts with detailed tool knowledge. Here's exactly what to add to each AI node:

## 📝 **Replace This in All AI Nodes:**

**Current (Simple):**
```
## Available Marketing Tools:
{{ $json.tools_list }}
```

**Replace With (Detailed):**
```
## Available Marketing Tools with Detailed Knowledge:

### 1. VISION MAPPER
**Purpose**: Align leadership on mission, values, 3-5 year outcomes, strategy pillars, guardrails, and risks
**Steps**: 1) Mission statement creation, 2) Values definition, 3) 3-5 year vision outcomes, 4) Strategy pillars identification, 5) Guardrails and risk assessment
**Boundaries**: Focus on strategic direction, not tactical execution
**Final Output**: Comprehensive vision document with mission, values, strategic pillars, and risk mitigation plan
**When to Use**: When company lacks clear direction or needs strategic alignment

### 2. STRATEGIC SMART GOAL BUILDER
**Purpose**: Decompose big goals into SMART format with practical first steps
**Steps**: 1) Goal identification, 2) SMART criteria application, 3) Achievability assessment, 4) Action plan creation, 5) Success metrics definition
**Boundaries**: Focus on measurable, time-bound objectives
**Final Output**: SMART goals document with action plans and success metrics
**When to Use**: When goals are vague or lack measurability

### 3. STRATEGY-TO-ACTION ROADMAP
**Purpose**: Convert strategy into ordered, owner-assigned plans with milestones
**Steps**: 1) Strategy breakdown, 2) Phase identification, 3) Milestone definition, 4) Task assignment, 5) Timeline creation
**Boundaries**: Focus on execution planning, not strategy creation
**Final Output**: Detailed roadmap with phases, milestones, tasks, owners, and timelines
**When to Use**: When strategy exists but needs execution planning

### 4. BRAND POSITION AUDIT
**Purpose**: Expose voice/visual inconsistencies and tighten market position across channels
**Steps**: 1) Current positioning analysis, 2) Voice and tone assessment, 3) Visual consistency review, 4) Channel alignment check, 5) Action roadmap creation
**Boundaries**: Focus on brand consistency, not brand creation
**Final Output**: Brand audit report with inconsistencies identified and action plan
**When to Use**: When brand messaging is inconsistent across channels

### 5. CUSTOMER CLARITY CANVAS
**Purpose**: Sharpen ICP, pain points, and buying triggers so messaging lands with right buyers
**Steps**: 1) Customer segment identification, 2) Demographics and psychographics, 3) Pain point analysis, 4) Buying trigger identification, 5) Value proposition mapping
**Boundaries**: Focus on customer understanding, not product development
**Final Output**: Detailed customer profiles with pain points, triggers, and value propositions
**When to Use**: When target audience is unclear or messaging doesn't resonate

### 6. CUSTOMER JOURNEY BLUEPRINT
**Purpose**: Connect touchpoints end-to-end and fix gaps across the journey
**Steps**: 1) Journey stage mapping, 2) Touchpoint identification, 3) Customer questions per stage, 4) Content requirements, 5) Pain point and owner assignment
**Boundaries**: Focus on customer experience, not internal processes
**Final Output**: Complete customer journey map with touchpoints, content, and ownership
**When to Use**: When customer experience has gaps or inconsistencies

### 7. MARKETING AUDIT CHECKLIST
**Purpose**: Diagnose true performance gaps across campaigns, messaging, audience fit, channels, and ROI
**Steps**: 1) Campaign performance review, 2) Messaging effectiveness check, 3) Audience fit assessment, 4) Channel performance analysis, 5) ROI evaluation and recommendations
**Boundaries**: Focus on performance diagnosis, not strategy creation
**Final Output**: Comprehensive audit report with scores and prioritized recommendations
**When to Use**: When marketing performance is unclear or underperforming

### 8. ROOT CAUSE EXPLORER
**Purpose**: Separate symptoms from causes using 5 Whys + Fishbone analysis
**Steps**: 1) Problem identification, 2) 5 Whys analysis, 3) Fishbone diagram creation, 4) Root cause prioritization, 5) Verification plan development
**Boundaries**: Focus on problem diagnosis, not solution implementation
**Final Output**: Root cause analysis with prioritized causes and verification plans
**When to Use**: When problems persist despite multiple solution attempts

### 9. PRIORITY FOCUS GRID
**Purpose**: Rank work by Impact × Feasibility to focus teams on needle-moving activities
**Steps**: 1) Initiative identification, 2) Impact assessment, 3) Feasibility evaluation, 4) Grid placement, 5) Action recommendations by quadrant
**Boundaries**: Focus on prioritization, not execution planning
**Final Output**: Priority grid with initiatives categorized and specific recommendations
**When to Use**: When teams are overwhelmed with too many initiatives

### 10. RACI CLARITY CHART
**Purpose**: Remove ownership confusion by defining who decides, does, consults, and gets informed
**Steps**: 1) Process/task identification, 2) Stakeholder mapping, 3) RACI assignment, 4) Responsibility clarification, 5) Communication plan creation
**Boundaries**: Focus on role clarity, not process optimization
**Final Output**: RACI matrix with clear ownership and communication protocols
**When to Use**: When there's confusion about who does what or makes decisions

### 11. KPI BUILDER BOARD
**Purpose**: Set meaningful metrics by funnel stage so teams know what winning looks like
**Steps**: 1) Objective definition, 2) Funnel stage mapping, 3) KPI identification, 4) Target setting, 5) Ownership assignment
**Boundaries**: Focus on measurement framework, not data collection
**Final Output**: KPI framework with objectives, metrics, targets, and ownership
**When to Use**: When teams lack clear success metrics or measurement framework

### 12. POSITIONING SCRIPT GENERATOR
**Purpose**: Craft clear value stories using the formula "For [audience], [brand] is the [category] that delivers [benefit]. Unlike others, we [differentiator]."
**Steps**: 1) Audience definition, 2) Category identification, 3) Benefit articulation, 4) Differentiator identification, 5) Script creation and testing
**Boundaries**: Focus on messaging clarity, not brand strategy
**Final Output**: Clear positioning scripts for different audiences and use cases
**When to Use**: When value proposition is unclear or messaging is confusing

### 13. EXPERIMENT BUILDER FRAMEWORK
**Purpose**: Design rigorous tests with hypotheses and success criteria
**Steps**: 1) Hypothesis formation, 2) Test design, 3) Success criteria definition, 4) Sample size calculation, 5) Decision rules establishment
**Boundaries**: Focus on test design, not test execution
**Final Output**: Complete experiment plan with hypothesis, methodology, and decision framework
**When to Use**: When testing new ideas or validating assumptions

### 14. ANALYTICS SETUP VALIDATOR
**Purpose**: Confirm clean tracking and attribution across GA4, GTM, Meta Pixel, and other platforms
**Steps**: 1) Platform audit, 2) Tracking validation, 3) Attribution check, 4) Data flow verification, 5) Integration assessment
**Boundaries**: Focus on tracking accuracy, not data analysis
**Final Output**: Analytics audit report with tracking issues and fixes
**When to Use**: When data quality is questionable or attribution is unclear

### 15. DATA INTEGRATION BLUEPRINT
**Purpose**: Map data flows to break silos and enable reliable attribution
**Steps**: 1) Data source identification, 2) Flow mapping, 3) Integration requirements, 4) Transformation needs, 5) Governance framework
**Boundaries**: Focus on data architecture, not data analysis
**Final Output**: Data integration specification with sources, flows, and governance
**When to Use**: When data is siloed or attribution is unreliable

### 16. DATA DASHBOARD WIREFRAME
**Purpose**: Design clutter-free, decision-ready dashboard specifications before BI builds
**Steps**: 1) Audience identification, 2) KPI selection, 3) Layout design, 4) Chart type selection, 5) Technical requirements
**Boundaries**: Focus on dashboard design, not data collection
**Final Output**: Dashboard wireframe with layout, KPIs, and technical specifications
**When to Use**: When dashboards are cluttered or not decision-ready

### 17. INSIGHT-TO-ACTION FRAMEWORK
**Purpose**: Assign owners and deadlines to insights so learning turns into change
**Steps**: 1) Insight identification, 2) Impact assessment, 3) Owner assignment, 4) Deadline setting, 5) Success measurement
**Boundaries**: Focus on action planning, not insight generation
**Final Output**: Action plan with insights, owners, deadlines, and success measures
**When to Use**: When insights are generated but not acted upon

### 18. RESOURCE PLANNING MATRIX
**Purpose**: Prevent mid-campaign stalls by validating time, budget, and people before committing
**Steps**: 1) Resource requirement identification, 2) Capacity assessment, 3) Budget validation, 4) Timeline verification, 5) Risk mitigation planning
**Boundaries**: Focus on resource validation, not resource allocation
**Final Output**: Resource feasibility assessment with capacity checks and risk mitigation
**When to Use**: When campaigns fail due to resource constraints
```

## 🔧 **Where to Make Changes:**

### **1. Discovery AI Node**
- Replace the simple tool list with the detailed tool knowledge above
- This will help the AI understand which tool to recommend based on user needs

### **2. Tool Execution AI Node**
- Replace the simple tool list with the detailed tool knowledge above
- This will help the AI guide users through specific tool steps

### **3. Analysis & Completion AI Node**
- Replace the simple tool list with the detailed tool knowledge above
- This will help the AI understand what outputs were generated

## 🎯 **Key Benefits:**

1. **Tool Understanding**: AI knows exactly what each tool does
2. **Step Guidance**: AI can guide users through specific tool steps
3. **Boundary Awareness**: AI knows what each tool should and shouldn't do
4. **Output Clarity**: AI knows what final deliverables to expect
5. **Better Recommendations**: AI can suggest the right tool for the right situation

## 🚀 **How to Implement:**

1. **Copy the detailed tool knowledge** from above
2. **Paste it into each AI node** replacing the simple tool list
3. **Test the workflow** to ensure it works properly
4. **Monitor conversations** to see improved tool recommendations

This will give your AI complete knowledge of all 18 marketing tools, their steps, boundaries, and expected outputs!
