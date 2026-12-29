# 🌱 EcoPulse – Secure Community Waste Management

EcoPulse is a smart, multilingual community waste management platform designed to encourage responsible waste disposal, recycling, and reuse. It helps communities manage waste pickup requests and give reusable items a second life through a shared community space.

## 🌐 Live Demo

**[Visit EcoPulse – Live on Vercel](https://ecopulse-weld-five.vercel.app/)**

## ✨ Key Features

- 🔐 **Authentication** – User registration, login, and logout.
- 👤 **User Accounts** – User profiles and account-specific information.
- ♻️ **Waste Pickup** – Submit and manage waste collection requests.
- 🛍️ **Community Treasures** – Share, explore, and claim reusable items.
- 🖼️ **Image Uploads** – Add images to supported requests and community listings.
- 🌍 **Multilingual Support** – Switch languages using the translated interface.
- 🤖 **AI Integration** – AI-powered functionality through the project’s Gemini service.
- 📍 **Location Support** – Pickup location information.
- 📱 **Responsive UI** – Responsive layouts for desktop, tablet, and mobile screens.

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite |
| Styling | CSS, Tailwind CSS |
| Backend & Database | Supabase |
| Database Engine | PostgreSQL |
| Authentication | Supabase Auth |
| File Storage | Supabase Storage |
| AI Service | Google Gemini |
| Deployment | Vercel |
| Version Control | Git & GitHub |

## 📂 Project Structure

```text
ECOPULSE-Website/
├── .github/
│   └── workflows/          # GitHub Actions CI workflow
├── components/             # React UI components
├── services/               # Supabase, database, AI and image services
├── supabase/
│   └── migrations/         # Database schema and migrations
├── netlify/
│   └── functions/          # Existing Netlify function source
├── .env.example            # Environment variable template
├── App.tsx                 # Main application component
├── index.tsx               # Application entry point
├── index.html              # HTML template
├── i18n.ts                 # Internationalization configuration
├── translations.ts         # Language translations
├── types.ts                # TypeScript type definitions
├── styles.css              # Global styles
├── vite.config.ts          # Vite configuration
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript configuration
├── LICENSE                 # Project license
└── README.md               # Project documentation
```

## 🗄️ Backend & Database

EcoPulse uses Supabase for its backend services:

- PostgreSQL database.
- Supabase Authentication.
- User profile and application data.
- Waste pickup and community item data.
- Row Level Security (RLS) policies.
- Supabase Storage for supported image uploads.
- Database schema and migrations maintained in the `supabase/migrations` directory.

## 🌍 Multilingual Support

- Language selection within the application.
- Centralized translation management.
- Internationalization configuration.
- Translated application interface content.

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/kamalesh06-tech/ECOPULSE-Website.git
```

### 2. Navigate to the project directory

```bash
cd ECOPULSE-Website
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Replace the placeholders with the public project URL and publishable/anon key from your Supabase project settings.

**Security:** Never commit your `.env` file or expose a Supabase `service_role` key or other private credentials in frontend code.

### 5. Start the development server

```bash
npm run dev
```

### 6. Create a production build

```bash
npm run build
```

Optional TypeScript check:

```bash
npm run typecheck
```

## 🚀 Deployment

EcoPulse is deployed on **Vercel** and connected to its GitHub repository.

- **Production URL:** https://ecopulse-weld-five.vercel.app/
- **Deployment platform:** Vercel
- **Source repository:** https://github.com/kamalesh06-tech/ECOPULSE-Website
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project settings for the required deployment environments.

When changes are pushed to the connected GitHub branch, Vercel can automatically create a new deployment.

## 🔒 Security

- Supabase Row Level Security (RLS).
- User-specific access policies.
- Environment-based public client configuration.
- Private credentials kept out of source control.
- Database access managed through Supabase policies.

## 🎯 Project Objective

- Encourage responsible waste disposal.
- Promote recycling and reuse.
- Reduce unnecessary waste.
- Connect communities through sustainable technology.

## 👨‍💻 Developer

**Kamalesh N**

- [GitHub Profile](https://github.com/kamalesh06-tech)
- [Project Repository](https://github.com/kamalesh06-tech/ECOPULSE-Website)
- [Live Project](https://ecopulse-weld-five.vercel.app/)

---

*Built to support cleaner communities and a more sustainable future.* 
