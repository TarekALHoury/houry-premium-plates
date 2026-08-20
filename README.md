# HOURY Premium Plates

React and Vite storefront with a Firebase-powered plate inventory.

## Development

Copy `.env.example` to `.env`, enter the Firebase web configuration, then run:

```bash
npm install
npm run dev
```

Open `/admin` and sign in using the authorized Firebase Authentication account. Plate records are stored in the Firestore `plates` collection and update in real time on both the storefront and admin page.

## Firebase services

- Firebase Authentication: email/password admin login
- Cloud Firestore: public plate reads and admin-only writes
- The authorized admin UID is enforced in both the application and Firestore Security Rules
