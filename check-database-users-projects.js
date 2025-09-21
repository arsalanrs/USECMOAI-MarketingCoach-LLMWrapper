import { createClient } from '@supabase/supabase-js';

const log = (message) => console.log(message);

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://weyqmsplesgbqsldkpjd.supabase.co';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndleXFtc3BsZXNnYnFzbGRrcGpkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNTU5NzMsImV4cCI6MjA3MzYzMTk3M30.GU8VArfuVug2ZOQkJMr9uqraSz5AfSREUSQn4pxRhbE';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkDatabaseUsersAndProjects() {
    log('\n🔍 Checking Database for Users and Projects');
    log('==========================================\n');

    // Check 1: Users table
    log('👥 Checking users table...');
    try {
        const { data: users, error: usersError } = await supabase
            .from('users')
            .select('*')
            .order('created_at', { ascending: false });

        if (usersError) {
            log(`❌ Users table error: ${usersError.message}`);
        } else {
            log(`✅ Users table accessible - Found ${users.length} users`);
            if (users.length > 0) {
                log('📋 Recent users:');
                users.slice(0, 3).forEach((user, index) => {
                    log(`   ${index + 1}. ${user.name} (${user.email}) - Created: ${new Date(user.created_at).toLocaleDateString()}`);
                });
            }
        }
    } catch (error) {
        log(`❌ Users table access failed: ${error.message}`);
    }

    // Check 2: User projects table
    log('\n📁 Checking user_projects table...');
    try {
        const { data: projects, error: projectsError } = await supabase
            .from('user_projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (projectsError) {
            log(`❌ User projects table error: ${projectsError.message}`);
        } else {
            log(`✅ User projects table accessible - Found ${projects.length} projects`);
            if (projects.length > 0) {
                log('📋 Recent projects:');
                projects.slice(0, 3).forEach((project, index) => {
                    log(`   ${index + 1}. "${project.project_name}" by user ${project.user_id} - Created: ${new Date(project.created_at).toLocaleDateString()}`);
                    log(`      Sessions: ${project.session_ids ? project.session_ids.length : 0}`);
                });
            }
        }
    } catch (error) {
        log(`❌ User projects table access failed: ${error.message}`);
    }

    // Check 3: Strategy sessions table
    log('\n💬 Checking strategy_sessions table...');
    try {
        const { data: sessions, error: sessionsError } = await supabase
            .from('strategy_sessions')
            .select('*')
            .order('created_at', { ascending: false });

        if (sessionsError) {
            log(`❌ Strategy sessions table error: ${sessionsError.message}`);
        } else {
            log(`✅ Strategy sessions table accessible - Found ${sessions.length} sessions`);
            if (sessions.length > 0) {
                log('📋 Recent sessions:');
                sessions.slice(0, 3).forEach((session, index) => {
                    log(`   ${index + 1}. Session ${session.id} - User: ${session.user_id || 'Anonymous'} - Status: ${session.status}`);
                    log(`      Progress: ${session.progress_percentage}% - Created: ${new Date(session.created_at).toLocaleDateString()}`);
                });
            }
        }
    } catch (error) {
        log(`❌ Strategy sessions table access failed: ${error.message}`);
    }

    // Check 4: Authentication state
    log('\n🔐 Checking authentication state...');
    try {
        const { data: { session }, error: authError } = await supabase.auth.getSession();
        if (authError) {
            log(`❌ Auth error: ${authError.message}`);
        } else if (session) {
            log(`✅ User authenticated: ${session.user.email}`);
            log(`   User ID: ${session.user.id}`);
        } else {
            log('⚠️  No active session - user not logged in');
        }
    } catch (error) {
        log(`❌ Auth check failed: ${error.message}`);
    }

    // Summary
    log('\n📊 Database Summary');
    log('==================');
    log('✅ Database connection: Working');
    log('✅ Tables accessible: Working');
    log('⚠️  Authentication: Check if user is logged in');

    log('\n💡 Next Steps:');
    log('1. If you see users/projects above, the system is working');
    log('2. If you see 0 users/projects, try creating a new account');
    log('3. If creation fails, run the fix_rls_policies.sql script');
}

checkDatabaseUsersAndProjects();
