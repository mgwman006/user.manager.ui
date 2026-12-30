# Welcome to React Router!

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

Set `VITE_MAIN_SITE_URL` for the header logo and `VITE_AGENT_APP_URL` for the
agent service link. The local defaults are `http://localhost:4173` and
`http://localhost:4180`, respectively.

### Authentication sessions

The UI checks the JWT expiry when an account is loaded and while the application
is open. Expired or malformed tokens and API 401 responses clear the local
session and redirect to the sign-in application. The backend remains responsible
for validating the token signature.

Set `VITE_AUTH_URL` to the sign-in application URL and
`VITE_USER_MANAGER_APP_URL` to this application's return URL. Both are required
for authentication redirects.

On the Organisations page, owners and admins can invite a user by phone number
and assign an admin or member role. Invitations default to member; accepting
one creates a membership. The backend enforces access and prevents duplicates.
Members can view their organisation's member names and roles.
The Invitations page lists invitations for the signed-in user and supports
accepting or declining them. The backend only lists pending invitations, so
completed responses remain visible only until the page is refreshed or left.

Run the membership regression tests with:

```bash
node --test tests/membership.test.mjs
```

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
