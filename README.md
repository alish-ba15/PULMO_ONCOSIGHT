# PulmoOncoScan

AI-assisted lung CT analysis. Upload a patient's CT scan (a ZIP of DICOM files) and get a patient-level prediction (**Normal**, **Benign**, or **Malignant**) with per-class confidence scores.

> **Disclaimer:** For research use only. Not for clinical diagnosis.

---

## Demo

### Video walkthrough


https://github.com/user-attachments/assets/fde0a4c4-94ec-445a-a79f-ebe07cc43f45





### Live app

[pulmo-1-pulmo-onco-scan.vercel.app](https://pulmo-1-pulmo-onco-scan.vercel.app/)

### Screenshots

| Malignant example | 
|---|
| <img width="959" height="440" alt="Vit_Res1" src="https://github.com/user-attachments/assets/d2f8c1c9-c0d0-4350-8464-b638d496f92b" />
| Normal example |
|---|
 | <img width="959" height="434" alt="Vit_Kiran" src="https://github.com/user-attachments/assets/cea186f1-51f7-487f-bd39-903c47a902bb" />


---

## How it works

1. A ZIP of DICOM files is uploaded through the web interface.
2. Files are validated and converted to Hounsfield Units, then lung-window normalized.
3. Slices with too little lung area are filtered out.
4. An Attention U-Net segments the lungs.
5. A Vision Transformer (ViT-Small/16) classifies each slice.
6. Slice predictions are combined by majority vote into one patient-level result.

**Stack:** React + Vite (frontend), Express + TypeScript (backend), PostgreSQL (results storage), Python service for model inference.

---

## Local setup (Windows)

### Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Node.js | 18 or newer | Download the LTS build from https://nodejs.org |
| pnpm | latest | Install with `npm install -g pnpm` in PowerShell |
| PostgreSQL | any recent | https://www.postgresql.org/download/windows/ |

During the PostgreSQL install, set a password for the `postgres` user and remember it. Then create the database in pgAdmin or psql:

```sql
CREATE DATABASE pulmo_onco_scan;
```

### 1. Create the `.env` file

Create a file named `.env` in the project root:

```env
DATABASE_URL=postgresql://postgres:YOURPASSWORD@localhost:5432/pulmo_onco_scan
SESSION_SECRET=replace-with-a-long-random-string
```

- Replace `YOURPASSWORD` with your PostgreSQL password.
- Generate a random secret instead of using a guessable one:

  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

- Never commit `.env`. Make sure it is listed in `.gitignore`.

### 2. Apply the Windows config files

From the project root in PowerShell:

```powershell
Move-Item -Force pnpm-workspace-windows.yaml pnpm-workspace.yaml
Copy-Item -Force artifacts\pulmo-onco-scan\vite.config.windows.ts artifacts\pulmo-onco-scan\vite.config.ts
```

This renames `pnpm-workspace-windows.yaml` to `pnpm-workspace.yaml` (overwriting the existing file) and replaces `vite.config.ts` with the contents of `vite.config.windows.ts`.

### 3. Install dependencies

```powershell
pnpm install
```

### 4. Push the database schema

```powershell
pnpm --filter @workspace/db run push
```

### 5. Start the backend

Open a new PowerShell window:

```powershell
.\start-backend.ps1
```

Or run it manually:

```powershell
$env:PORT="8080"; $env:NODE_ENV="development"; pnpm --filter @workspace/api-server run dev
```

### 6. Start the frontend

Open another PowerShell window:

```powershell
.\start-frontend.ps1
```

Or run it manually:

```powershell
pnpm --filter @workspace/pulmo-onco-scan run dev
```

Then open **http://localhost:3000**.

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `pnpm` is not recognized | Close and reopen PowerShell after installing, or re-run `npm install -g pnpm`. |
| `.ps1` script is blocked ("running scripts is disabled") | Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`, then run the script again in the same window. |
| `password authentication failed` | The password in `DATABASE_URL` does not match your PostgreSQL password. |
| `database "pulmo_onco_scan" does not exist` | Create it with the `CREATE DATABASE` command in the prerequisites. |
| `ECONNREFUSED` on port 5432 | The PostgreSQL service is not running. Start it from Windows Services. |
| `EADDRINUSE` (port already in use) | Another process is using port 8080 or 3000. Close it or change the port. |

---

## Disclaimer

PulmoOncoScan is intended for research use only and must not be used for clinical diagnosis or treatment decisions.
