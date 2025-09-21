# USECMO.AI Marketing Strategy Coach

A comprehensive React-based marketing strategy coaching application with Supabase authentication, AI-powered chat functionality, and project management capabilities.

## 🚀 Features

### Authentication & User Management
- ✅ **Supabase Authentication** - Secure email/password login with proper error handling
- ✅ **User Profile Management** - Display user names from metadata with fallback to email
- ✅ **Profile Updates** - Users can update their display names
- ✅ **Session Persistence** - Login state persists across page reloads
- ✅ **Protected Routes** - Secure access to user-specific pages

### Chat & AI Integration
- ✅ **AI-Powered Chat** - Intelligent marketing strategy conversations
- ✅ **Session Management** - Save and resume chat sessions
- ✅ **Guest Mode** - Try the chat without signing up
- ✅ **Project Integration** - Save chat sessions as projects

### Project Management
- ✅ **Project Creation** - Create and manage marketing strategy projects
- ✅ **Session Linking** - Link chat sessions to specific projects
- ✅ **Project History** - View and resume previous projects
- ✅ **Grid Layout** - Clean, organized project display

### UI/UX
- ✅ **Responsive Design** - Works on desktop, tablet, and mobile
- ✅ **Modern UI** - Clean, professional interface with Tailwind CSS
- ✅ **Smooth Animations** - Framer Motion animations throughout
- ✅ **Loading States** - Proper feedback during async operations
- ✅ **Error Handling** - User-friendly error messages

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Authentication**: Supabase Auth
- **Database**: Supabase (PostgreSQL)
- **Routing**: React Router DOM
- **Icons**: Lucide React

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/arsalanrs/Marketing-LLM--wrapper-USECMO.git
   cd Marketing-LLM--wrapper-USECMO
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_N8N_WEBHOOK_URL=your_n8n_webhook_url
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🔧 Configuration

### Supabase Setup
1. Create a new Supabase project
2. Set up the database schema (see `supabase-ai-solution.sql`)
3. Configure RLS policies
4. Add your Supabase URL and anon key to environment variables

### N8N Workflow
1. Import the provided N8N workflow
2. Configure Supabase and OpenAI nodes
3. Set up webhook endpoints
4. Add webhook URL to environment variables

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navigation.tsx   # Main navigation bar
│   ├── LoginForm.tsx    # Authentication forms
│   ├── ProfileUpdateModal.tsx # User profile updates
│   └── ...
├── contexts/            # React contexts
│   ├── AuthContext.tsx  # Authentication state
│   └── ThemeContext.tsx # Theme management
├── pages/               # Main application pages
│   ├── Landing.tsx      # Home page
│   ├── Auth.tsx         # Authentication page
│   ├── Chat.tsx         # Chat interface
│   ├── Projects.tsx     # Project management
│   └── Settings.tsx     # User settings
├── services/            # API and business logic
│   ├── supabase.ts      # Supabase client
│   ├── auth.ts          # Authentication service
│   └── ...
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
└── lib/                 # Configuration files
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Netlify
1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `dist`
4. Add environment variables

### Manual Deployment
1. Build the project: `npm run build`
2. Upload the `dist` folder to your hosting provider
3. Configure environment variables

## 🔐 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_SUPABASE_URL` | Your Supabase project URL | Yes |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |
| `VITE_N8N_WEBHOOK_URL` | Your N8N webhook endpoint | Yes |

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/arsalanrs/Marketing-LLM--wrapper-USECMO/issues) page
2. Create a new issue with detailed information
3. Contact the development team

## 🎯 Roadmap

- [ ] Advanced AI conversation features
- [ ] Export functionality for projects
- [ ] Team collaboration features
- [ ] Advanced analytics dashboard
- [ ] Mobile app development

---

**Built with ❤️ for marketing professionals worldwide**
