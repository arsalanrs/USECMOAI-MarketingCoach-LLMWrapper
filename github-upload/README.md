# USECMO.AI Marketing Strategy Coach

A comprehensive AI-powered marketing strategy coaching platform that provides personalized marketing strategies, project management, and conversation tracking.

## 🚀 **Features**

- **User Authentication**: Secure registration, login, and email verification
- **Project Management**: Create and manage multiple marketing projects
- **AI-Powered Coaching**: Real-time conversation with AI marketing coach
- **Conversation History**: Save and resume conversations linked to projects
- **Responsive Design**: Modern, intuitive interface that works on all devices
- **Secure Data**: Enterprise-grade security with Row Level Security (RLS)

## 🛠️ **Tech Stack**

- **Frontend**: React.js, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **AI Integration**: N8N + OpenAI
- **Deployment**: Vercel (recommended)

## 📋 **Prerequisites**

- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- N8N instance (for AI processing)

## 🚀 **Quick Start**

### 1. Clone the Repository
```bash
git clone https://github.com/arsalanrs/Marketing-LLM--wrapper-USECMO.git
cd Marketing-LLM--wrapper-USECMO
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_N8N_WEBHOOK_URL=your_n8n_webhook_url
```

### 4. Database Setup
1. Go to your Supabase dashboard
2. Run the SQL scripts in this order:
   - `supabase-ai-solution.sql`
   - `simplify-to-auth-users.sql`

### 5. Run the Application
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## 🗄️ **Database Schema**

The application uses the following main tables:
- `profiles` - User profiles linked to Supabase Auth
- `user_projects` - Marketing projects created by users
- `strategy_sessions` - Conversation sessions
- `strategy_messages` - Individual messages in conversations
- `session_exports` - Final reports and documents

## 🔐 **Authentication**

The application uses Supabase Auth with:
- Email/password authentication
- Email verification
- Password reset functionality
- Row Level Security (RLS) for data isolation

## 🤖 **AI Integration**

The AI coaching is powered by:
- N8N workflow automation
- OpenAI GPT integration
- Conversation memory and context
- Tool-specific processing for 18 marketing tools

## 📱 **User Flow**

1. **Registration/Login**: Users create accounts and verify email
2. **Project Creation**: Users create marketing projects
3. **AI Coaching**: Start conversations with the AI marketing coach
4. **Save Conversations**: Link conversations to projects
5. **Project Management**: View and manage all projects and conversations

## 🎨 **UI/UX Features**

- Modern, responsive design
- Smooth animations with Framer Motion
- Intuitive navigation
- Professional color scheme
- Mobile-friendly interface

## 🔧 **Development**

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Project Structure
```
src/
├── components/     # Reusable UI components
├── contexts/       # React contexts (Auth, etc.)
├── lib/           # External library configurations
├── pages/         # Main application pages
├── services/      # API and business logic
└── types/         # TypeScript type definitions
```

## 🚀 **Deployment**

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Other Platforms
The application can be deployed to any platform that supports Node.js applications.

## 📊 **Project Status**

- ✅ User Authentication System
- ✅ Project Management
- ✅ Chat Interface
- ✅ Database Integration
- ✅ AI Integration Framework
- ✅ Responsive UI/UX
- ✅ Security Implementation

## 🤝 **Contributing**

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 **License**

This project is proprietary software. All rights reserved.

## 📞 **Support**

For support and questions, please contact the development team.

---

**Built with ❤️ for USECMO.AI**