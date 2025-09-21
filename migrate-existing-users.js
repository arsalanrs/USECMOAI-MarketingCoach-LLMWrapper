// Script to migrate existing users from auth.users to profiles table
const { createClient } = require('@supabase/supabase-js');

// Load environment variables
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env');
  process.exit(1);
}

// Use service role key to access auth.users
const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function migrateExistingUsers() {
  console.log('🧪 Migrating Existing Users...\n');

  try {
    // Get all users from auth.users
    console.log('1️⃣ Fetching users from auth.users...');
    
    const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.log(`❌ Error fetching users: ${usersError.message}`);
      return;
    }

    console.log(`✅ Found ${users.length} users in auth.users:`);
    users.forEach(user => {
      console.log(`   - ${user.email} (${user.id}) - Confirmed: ${!!user.email_confirmed_at}`);
    });

    // Create profiles for each user
    console.log('\n2️⃣ Creating profiles for users...');
    
    for (const user of users) {
      if (user.email_confirmed_at) { // Only create profiles for confirmed users
        try {
          const { data: existingProfile, error: checkError } = await supabase
            .from('profiles')
            .select('user_id')
            .eq('user_id', user.id)
            .single();

          if (checkError && checkError.code === 'PGRST116') {
            // Profile doesn't exist, create it
            const { error: createError } = await supabase
              .from('profiles')
              .insert([{
                user_id: user.id,
                full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User'
              }]);

            if (createError) {
              console.log(`❌ Error creating profile for ${user.email}: ${createError.message}`);
            } else {
              console.log(`✅ Created profile for ${user.email}`);
            }
          } else if (existingProfile) {
            console.log(`✅ Profile already exists for ${user.email}`);
          } else {
            console.log(`❌ Error checking profile for ${user.email}: ${checkError.message}`);
          }
        } catch (error) {
          console.log(`❌ Error processing ${user.email}: ${error.message}`);
        }
      } else {
        console.log(`⏭️ Skipping unconfirmed user: ${user.email}`);
      }
    }

    // Check final profiles count
    console.log('\n3️⃣ Checking final profiles count...');
    
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('*');
    
    if (profilesError) {
      console.log(`❌ Profiles error: ${profilesError.message}`);
    } else {
      console.log(`✅ Final profiles count: ${profiles.length}`);
      profiles.forEach(profile => {
        console.log(`   - ${profile.full_name} (${profile.user_id})`);
      });
    }

    console.log('\n🎉 User migration completed!');

  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrateExistingUsers();
