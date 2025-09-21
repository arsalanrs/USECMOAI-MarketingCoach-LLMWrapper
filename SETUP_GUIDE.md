# USECMO.AI StrategyBot - Complete Setup Guide

## 🚀 Overview

This guide will help you set up the complete USECMO.AI StrategyBot application with user authentication, project management, and conversation completion features.

## 📋 Prerequisites

- Node.js (version 16 or higher)
- A Supabase account
- Git (optional, for version control)

## 🗄️ Database Setup

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note down your project URL and anon key

### 2. Run Database Schema

1. Open your Supabase project dashboard
2. Go to the SQL Editor
3. Copy and paste the contents of `database_schema.sql` into the editor
4. Click "Run" to execute the schema

This will create:
- `users` table for authentication
- `user_projects` table for project management
- Updated `strategy_sessions` table with user and project links
- Row Level Security (RLS) policies
- Proper indexes and triggers

### 3. Configure Authentication

1. In Supabase dashboard, go to Authentication > Settings
2. Enable email authentication
3. Configure email templates if needed
4. Set up password reset redirect URL: `http://localhost:3000/reset-password`

## 🔧 Application Setup

### 1. Environment Variables

Create a `.env` file in the project root with:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🎯 Features Implemented

### ✅ User Authentication System

- **Registration**: Users can create accounts with email and password
- **Login**: Secure authentication with Supabase Auth
- **Password Reset**: Email-based password reset functionality
- **Protected Routes**: Chat and Projects pages require authentication
- **User Context**: Global authentication state management

### ✅ Project Management

- **User Projects**: Each user can create and manage their own projects
- **Project-Session Linking**: Conversations can be saved to specific projects
- **Project CRUD**: Create, read, update, and delete projects
- **Session Organization**: Group related conversations under projects

### ✅ Conversation Completion

- **Smart Detection**: Automatically detects when conversations are complete
- **Summary Generation**: Creates comprehensive conversation summaries
- **Final Output**: Generates detailed analysis and recommendations
- **Export Options**: PDF, Word, and JSON export capabilities
- **Project Integration**: Save completed conversations to projects

### ✅ Enhanced UI/UX

- **Framer Motion Animations**: Smooth transitions and interactions
- **Responsive Design**: Works on all device sizes
- **Modern UI**: Clean, professional interface
- **Loading States**: Proper loading indicators and error handling
- **User Feedback**: Success/error messages and confirmations

## 🔐 Security Features

- **Row Level Security**: Database-level security policies
- **User Isolation**: Users can only access their own data
- **Secure Authentication**: Supabase Auth with JWT tokens
- **Input Validation**: Form validation and sanitization
- **Error Handling**: Graceful error handling and user feedback

## 📱 User Flow

### 1. First Time User
1. Visit the application
2. Click "Sign In" in navigation
3. Switch to "Sign up here" to create account
4. Fill in registration form
5. Verify email (if email verification is enabled)
6. Start using the application

### 2. Existing User
1. Click "Sign In" in navigation
2. Enter email and password
3. Access protected features (Chat, Projects)

### 3. Creating a Project
1. Go to Projects page
2. Click "New Project"
3. Enter project name and description
4. Project is created and ready for conversations

### 4. Starting a Conversation
1. Go to Chat page
2. Start typing to begin conversation
3. AI will guide through strategy development
4. Conversation is automatically saved

### 5. Completing a Conversation
1. When conversation reaches completion criteria:
   - Progress reaches 100%
   - Completion keywords detected
   - Sufficient conversation data
2. Completion screen appears with:
   - Executive summary
   - Key insights
   - Recommendations
   - Implementation plan
   - Export options
3. Option to save to project or start new session

## 🛠️ Technical Architecture

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation

### Backend
- **Supabase** for database and authentication
- **Row Level Security** for data protection
- **Real-time subscriptions** for live updates

### State Management
- **React Context** for authentication
- **Local State** for component state
- **Local Storage** for session persistence

## 🔧 Customization

### Adding New Features

1. **New Database Tables**: Add to `database_schema.sql`
2. **New Services**: Create in `src/services/`
3. **New Components**: Add to `src/components/`
4. **New Pages**: Add to `src/pages/`

### Styling

- Modify `tailwind.config.js` for theme changes
- Update `src/index.css` for global styles
- Component-specific styles use Tailwind classes

### Authentication

- Modify `src/services/auth.ts` for auth logic changes
- Update `src/contexts/AuthContext.tsx` for state management
- Customize auth forms in `src/components/`

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check Supabase URL and key in `.env`
   - Verify database schema is installed
   - Check network connectivity

2. **Authentication Issues**
   - Verify Supabase Auth settings
   - Check email templates configuration
   - Ensure RLS policies are correct

3. **Build Errors**
   - Run `npm install` to ensure dependencies
   - Check for TypeScript errors
   - Verify all imports are correct

4. **Runtime Errors**
   - Check browser console for errors
   - Verify environment variables
   - Check Supabase logs

### Debug Mode

Enable debug mode in Chat page by clicking the debug button to see:
- API calls and responses
- Session state changes
- Error logs
- Performance metrics

## 📈 Performance Optimization

- **Code Splitting**: Automatic with Vite
- **Lazy Loading**: Components loaded on demand
- **Caching**: Supabase handles query caching
- **Optimistic Updates**: UI updates before API confirmation

## 🔄 Deployment

### Production Build

```bash
npm run build
```

### Environment Variables (Production)

```env
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_supabase_anon_key
```

### Hosting

The built application can be deployed to:
- Vercel
- Netlify
- AWS S3 + CloudFront
- Any static hosting service

## 📞 Support

For technical support or questions:
1. Check this setup guide
2. Review the code comments
3. Check Supabase documentation
4. Review browser console for errors

## 🎉 Success!

Once setup is complete, you'll have a fully functional USECMO.AI StrategyBot with:
- User authentication and management
- Project organization
- AI-powered strategy conversations
- Conversation completion and export
- Modern, responsive UI
- Secure data handling

The application is ready for production use and can be customized further based on your specific needs.