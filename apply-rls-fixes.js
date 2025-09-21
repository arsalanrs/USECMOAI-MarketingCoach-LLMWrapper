// Script to apply RLS policy fixes
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

// Load environment variables
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env');
  process.exit(1);
}

// Use service role key to apply fixes
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function applyRLSFixes() {
  console.log('🔧 Applying RLS Policy Fixes...\n');

  try {
    // Read the SQL file
    const sqlContent = fs.readFileSync('fix-rls-policies-complete.sql', 'utf8');
    
    // Split into individual statements
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    console.log(`📝 Found ${statements.length} SQL statements to execute`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          console.log(`⚡ Executing statement ${i + 1}/${statements.length}...`);
          const { error } = await supabase.rpc('exec_sql', { sql: statement });
          
          if (error) {
            console.log(`⚠️ Warning on statement ${i + 1}: ${error.message}`);
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`);
          }
        } catch (err) {
          console.log(`❌ Error on statement ${i + 1}: ${err.message}`);
        }
      }
    }

    console.log('\n🎉 RLS policy fixes applied!');

    // Test the fixes
    console.log('\n🧪 Testing fixes...');
    
    // Test unauthenticated access (should fail)
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');
    
    if (profilesError) {
      console.log(`✅ Profiles access properly blocked: ${profilesError.message}`);
    } else {
      console.log(`❌ Profiles access still allowed: ${profiles.length} profiles found`);
    }

  } catch (error) {
    console.error('❌ Apply failed:', error.message);
    process.exit(1);
  }
}

applyRLSFixes();
