# Service Monitor Dashboard

A web dashboard for monitoring services with real-time metrics, logs, and alerts.

## Setup

Install dependencies:
```bash
npm install
```

Create a `.env` file with your Supabase credentials:
```
VITE_SUPABASE_URL=your-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Run the development server:
```bash
npm run dev
```

## Tech Stack

- React + TypeScript
- Tailwind CSS
- Supabase for backend
- Recharts for visualizations

## Features

- User authentication with role-based access
- Service management (add/edit/delete services)
- Real-time metrics tracking
- Log viewer with filtering
- Alert monitoring
- Analytics dashboard

## Build

```bash
npm run build
```