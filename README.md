# React + Vite

## HOURY administration

Run the API and frontend in two terminals:

```bash
npm run server
npm run dev
```

Open `/admin` to manage plates. The development login defaults to `admin` / `houry2026`.
For deployment, set `ADMIN_USERNAME` and `ADMIN_PASSWORD` environment variables (see `.env.example`).

The basic backend stores every plate record in `server/data/plates.json`. Admin sessions reset whenever the server restarts. The website and admin page receive live inventory update events, so changes appear without a manual refresh.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
