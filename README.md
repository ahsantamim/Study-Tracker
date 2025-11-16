# Tracker - Premium Syllabus & Roadmap Dashboard

A beautiful, production-ready single-page application for tracking your learning progress. Built with Next.js, Firebase, and a premium dark UI.

## Features

- 🔐 **Google OAuth Authentication** - Secure login with Firebase Auth
- 📚 **Syllabus Management** - Organize modules, topics, and subtopics
- ✅ **Progress Tracking** - Visual progress bars and completion tracking
- 📊 **Dashboard Overview** - Beautiful stats and progress visualization
- 📝 **Study Logs** - Track daily study sessions with notes
- 🤖 **AI Automations** - (Placeholder) Break down syllabus, recommend topics
- 💾 **Data Export/Import** - Backup and restore your syllabus data
- 🎨 **Premium Dark UI** - Glassmorphism design with smooth animations

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **UI Components**: shadcn/ui + Radix UI
- **State Management**: Zustand
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth (Google OAuth)
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Charts**: react-bits (integration ready)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project with Authentication and Firestore enabled

### Installation

1. Clone the repository:

```bash
git clone <your-repo-url>
cd tracker
```

2. Install dependencies:

```bash
npm install
```

3. Set up Firebase:

   - Create a Firebase project at [Firebase Console](https://console.firebase.google.com)
   - Enable Google Authentication
   - Enable Firestore Database
   - Get your Firebase configuration

4. Configure environment variables:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

5. Run the development server:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
/app                 # Next.js app router pages
  /dashboard         # Dashboard page
  /syllabus          # Syllabus management
  /logs              # Study logs
  /settings          # Settings page
  layout.tsx         # Root layout
  page.tsx           # Home/login page
  globals.css        # Global styles

/components          # React components
  /ui                # shadcn/ui components
  /auth              # Authentication components
  /layout            # Layout components (Sidebar, etc.)
  /dashboard         # Dashboard components
  /syllabus          # Syllabus components

/lib                 # Utilities and stores
  /firebase          # Firebase configuration
  /stores            # Zustand stores (auth, syllabus, logs)
  /utils             # Helper functions

/public              # Static assets
```

## Firebase Setup

### Firestore Rules

Set up your Firestore security rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;

      match /syllabus/{moduleId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }

      match /studyLogs/{logId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

### Authentication Setup

1. Go to Firebase Console > Authentication
2. Enable Google Sign-in provider
3. Add your authorized domains

## Usage

1. **Sign In**: Click "Continue with Google" on the login page
2. **Add Syllabus**: Go to Syllabus page and click "Add Syllabus"
3. **Track Progress**: Check off topics as you complete them
4. **Log Study Sessions**: Add study logs with duration and notes
5. **View Dashboard**: See your overall progress and stats
6. **Export Data**: Backup your syllabus in Settings

## Customization

### Adding AI Features

The AI automation functions are placeholders in `/lib/utils/ai-automations.ts`. To add real AI functionality:

1. Add your API key (OpenAI, Anthropic, etc.)
2. Implement the functions with actual API calls
3. Update the components that use these functions

### Styling

- Edit `app/globals.css` for global styles
- Customize Tailwind config in `tailwind.config.ts`
- Modify component styles in individual component files

## Build for Production

```bash
npm run build
npm start
```

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
