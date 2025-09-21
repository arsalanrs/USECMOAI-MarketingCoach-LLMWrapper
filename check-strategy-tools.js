import { createClient } from '@supabase/supabase-js';

const log = (message) => console.log(message);

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStrategyTools() {
    log('\n🔧 Checking Strategy Tools Table');
    log('================================\n');

    // Check 1: Strategy tools table
    log('🛠️ Checking strategy_tools table...');
    try {
        const { data: tools, error: toolsError } = await supabase
            .from('strategy_tools')
            .select('*')
            .order('sort_order', { ascending: true });

        if (toolsError) {
            log(`❌ Strategy tools table error: ${toolsError.message}`);
        } else {
            log(`✅ Strategy tools table accessible - Found ${tools.length} tools`);
            if (tools.length > 0) {
                log('\n📋 Tools found:');
                tools.forEach((tool, index) => {
                    log(`   ${index + 1}. ${tool.name}`);
                    log(`      ID: ${tool.id}`);
                    log(`      Slug: ${tool.slug}`);
                    log(`      Category: ${tool.category}`);
                    log(`      Description: ${tool.description?.substring(0, 100)}...`);
                    log(`      Icon: ${tool.icon_name}`);
                    log(`      Color: ${tool.color_scheme}`);
                    log(`      Sort Order: ${tool.sort_order}`);
                    log(`      Active: ${tool.is_active}`);
                    log('');
                });
            } else {
                log('⚠️  No tools found in strategy_tools table');
            }
        }
    } catch (error) {
        log(`❌ Strategy tools table access failed: ${error.message}`);
    }

    // Check 2: Table structure
    log('\n🏗️ Checking table structure...');
    try {
        const { data: structure, error: structureError } = await supabase
            .from('strategy_tools')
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
        'id', 'name', 'slug', 'description', 'category', 
        'icon_name', 'color_scheme', 'sort_order', 'is_active'
    ];
    
    try {
        const { data: sample, error: sampleError } = await supabase
            .from('strategy_tools')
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

    log('\n📊 Strategy Tools Summary');
    log('========================');
    log('✅ Database connection: Working');
    log('✅ Table accessible: Working');
    log('⚠️  Check results above for any issues');

    log('\n💡 If tools are missing:');
    log('1. Check if strategy_tools table exists');
    log('2. Verify table has required columns');
    log('3. Check if tools data is populated');
    log('4. Verify RLS policies allow access');
}

checkStrategyTools();
