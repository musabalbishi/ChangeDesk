# Change Desk

A local, login-free change request tracker for capturing a CR from intake through deployment.

## Requirements

- Node.js 22 LTS (20.9 or newer is the minimum for the current Next.js version)
- npm

## Run locally

```powershell
npm install
npm run dev
```

Open http://localhost:3000. The SQLite database is created at `data/change-requests.sqlite`; uploaded files are saved under `uploads/`. Both folders are created automatically and are excluded from Git. Back up both folders to preserve your records and attachments.

## First version

- CR register with search, status filters and summary metrics
- CR overview, status workflow and status history
- BRD/SRS and supporting document uploads (25 MB maximum)
- BA clarifications and recorded answers
- Work breakdown and versioned effort estimates
- Application/module impact tracking
- Deployment plans, steps, rollback plan and post-deployment checks

The app currently has no login and is intended for one person on one computer. Do not expose it to a network until authentication and shared database/file storage are added.
