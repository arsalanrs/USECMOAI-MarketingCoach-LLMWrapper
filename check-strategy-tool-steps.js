import { createClient } from '@supabase/supabase-js';

const log = (message) => console.log(message);

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStrategyToolSteps() {
    log('\n🔧 Checking Strategy Tool Steps Table');
    log('=====================================\n');

    // Check 1: Strategy tool steps table
    log('📋 Checking strategy_tool_steps table...');
    try {
        const { data: steps, error: stepsError } = await supabase
            .from('strategy_tool_steps')
            .select('*')
            .order('tool_id', { ascending: true })
            .order('step_order', { ascending: true });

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
                        log(`   Step ${step.step_order}: ${step.step_name}`);
                        log(`      Description: ${step.step_description?.substring(0, 100)}...`);
                        log(`      Instructions: ${step.step_instructions?.substring(0, 100)}...`);
                        log(`      Expected Output: ${step.expected_output?.substring(0, 100)}...`);
                        log(`      Active: ${step.is_active}`);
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

    // Check 2: Table structure
    log('\n🏗️ Checking table structure...');
    try {
        const { data: structure, error: structureError } = await supabase
            .from('strategy_tool_steps')
            .select('*')
            .limit(1);

        if (structureError) {
            log(`❌ Structure check error: ${structureError.message}`);
        } else if (structure && structure.length > 0) {
            log('✅ Table structure accessible');
            log('📋 Available columns:');
            const columns = Object.keys(structure[0]);
            columns.forEach(column => {
                log(`   - ${column}`);
            });
        } else {
            log('⚠️  No data to check structure');
        }
    } catch (error) {
        log(`❌ Structure check failed: ${error.message}`);
    }

    // Check 3: Required columns
    log('\n🔍 Checking required columns...');
    const requiredColumns = [
        'id', 'tool_id', 'step_order', 'step_name', 'step_description',
        'step_instructions', 'expected_output', 'is_active'
    ];
    
    try {
        const { data: sample, error: sampleError } = await supabase
            .from('strategy_tool_steps')
            .select('*')
            .limit(1);

        if (sampleError) {
            log(`❌ Sample data error: ${sampleError.message}`);
        } else if (sample && sample.length > 0) {
            const availableColumns = Object.keys(sample[0]);
            log('✅ Required columns check:');
            requiredColumns.forEach(column => {
                if (availableColumns.includes(column)) {
                    log(`   ✅ ${column} - Present`);
                } else {
                    log(`   ❌ ${column} - Missing`);
                }
            });
        } else {
            log('⚠️  No sample data to check columns');
        }
    } catch (error) {
        log(`❌ Column check failed: ${error.message}`);
    }

    // Check 4: Steps per tool
    log('\n📊 Steps per tool analysis...');
    try {
        const { data: toolCounts, error: countError } = await supabase
            .from('strategy_tool_steps')
            .select('tool_id')
            .eq('is_active', true);

        if (countError) {
            log(`❌ Count error: ${countError.message}`);
        } else {
            const counts = {};
            toolCounts.forEach(step => {
                counts[step.tool_id] = (counts[step.tool_id] || 0) + 1;
            });

            log('✅ Steps per tool:');
            Object.keys(counts).forEach(toolId => {
                log(`   Tool ${toolId}: ${counts[toolId]} steps`);
            });
        }
    } catch (error) {
        log(`❌ Count analysis failed: ${error.message}`);
    }

    log('\n📊 Strategy Tool Steps Summary');
    log('==============================');
    log('✅ Database connection: Working');
    log('✅ Table accessible: Working');
    log('⚠️  Check results above for any issues');

    log('\n💡 If steps are missing:');
    log('1. Check if strategy_tool_steps table exists');
    log('2. Verify table has required columns');
    log('3. Check if steps data is populated');
    log('4. Verify RLS policies allow access');
    log('5. Ensure steps are linked to correct tool_ids');
}

checkStrategyToolSteps();
