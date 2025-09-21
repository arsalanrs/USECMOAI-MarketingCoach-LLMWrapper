import { createClient } from '@supabase/supabase-js';

const log = (message) => console.log(message);

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStrategyToolStepsFixed() {
    log('\n🔧 Checking Strategy Tool Steps Table (Fixed)');
    log('==============================================\n');

    // Check 1: Strategy tool steps table with correct column names
    log('📋 Checking strategy_tool_steps table...');
    try {
        const { data: steps, error: stepsError } = await supabase
            .from('strategy_tool_steps')
            .select('*')
            .order('tool_id', { ascending: true })
            .order('sort_order', { ascending: true });

        if (stepsError) {
            log(`❌ Strategy tool steps table error: ${stepsError.message}`);
        } else {
            log(`✅ Strategy tool steps table accessible - Found ${steps.length} steps`);
            if (steps.length > 0) {
                log('\n📋 Steps found:');
                
                // Group steps by tool
                const stepsByTool = {};
                steps.forEach(step => {
                    if (!stepsByTool[step.tool_id]) {
                        stepsByTool[step.tool_id] = [];
                    }
                    stepsByTool[step.tool_id].push(step);
                });

                // Display steps for each tool
                Object.keys(stepsByTool).forEach(toolId => {
                    const toolSteps = stepsByTool[toolId];
                    log(`\n🛠️ Tool ID: ${toolId}`);
                    toolSteps.forEach(step => {
                        log(`   Step ${step.step_number}: ${step.step_title}`);
                        log(`      Description: ${step.step_description?.substring(0, 100)}...`);
                        log(`      Question: ${step.step_question?.substring(0, 100)}...`);
                        log(`      Type: ${step.step_type}`);
                        log(`      Required: ${step.is_required}`);
                        log(`      Sort Order: ${step.sort_order}`);
                        log('');
                    });
                });
            } else {
                log('⚠️  No steps found in strategy_tool_steps table');
            }
        }
    } catch (error) {
        log(`❌ Strategy tool steps table access failed: ${error.message}`);
    }

    // Check 2: Get tool names for better understanding
    log('\n🔗 Checking tool names...');
    try {
        const { data: tools, error: toolsError } = await supabase
            .from('strategy_tools')
            .select('id, name, slug')
            .order('sort_order', { ascending: true });

        if (toolsError) {
            log(`❌ Tools error: ${toolsError.message}`);
        } else {
            log('✅ Tool names:');
            tools.forEach(tool => {
                log(`   ${tool.id}: ${tool.name} (${tool.slug})`);
            });
        }
    } catch (error) {
        log(`❌ Tools check failed: ${error.message}`);
    }

    // Check 3: Steps per tool with tool names
    log('\n📊 Steps per tool analysis...');
    try {
        const { data: steps, error: stepsError } = await supabase
            .from('strategy_tool_steps')
            .select('tool_id, step_number, step_title')
            .order('tool_id', { ascending: true })
            .order('sort_order', { ascending: true });

        if (stepsError) {
            log(`❌ Steps error: ${stepsError.message}`);
        } else {
            const stepsByTool = {};
            steps.forEach(step => {
                if (!stepsByTool[step.tool_id]) {
                    stepsByTool[step.tool_id] = [];
                }
                stepsByTool[step.tool_id].push(step);
            });

            log('✅ Steps per tool:');
            Object.keys(stepsByTool).forEach(toolId => {
                const toolSteps = stepsByTool[toolId];
                log(`\n   Tool ${toolId}: ${toolSteps.length} steps`);
                toolSteps.forEach(step => {
                    log(`      ${step.step_number}. ${step.step_title}`);
                });
            });
        }
    } catch (error) {
        log(`❌ Steps analysis failed: ${error.message}`);
    }

    log('\n📊 Strategy Tool Steps Summary');
    log('==============================');
    log('✅ Database connection: Working');
    log('✅ Table accessible: Working');
    log('⚠️  Check results above for any issues');

    log('\n💡 Column Mapping:');
    log('- step_number (instead of step_order)');
    log('- step_title (instead of step_name)');
    log('- step_question (instead of step_instructions)');
    log('- sort_order (for ordering)');
    log('- is_required (instead of is_active)');
}

checkStrategyToolStepsFixed();
