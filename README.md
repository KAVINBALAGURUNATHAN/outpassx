# CIT OutpassX

A hostel outpass management system. A student's request to leave campus passes through a three-stage approval chain, and each role works from its own dashboard.

```
Student → Class Advisor → HOD → Floor Incharge → Approved
```

**Live demo:** https://outpassx.vercel.app

## Features

- Passwordless login with an email OTP for four roles: Student, Class Advisor, HOD and Floor Incharge
- Signed session token (8 hours) after login; every API route checks the caller's role and only allows their own records (an advisor's students, the HOD's department, the incharge's hostel floor)
- Parents confirm by phone with the class advisor; they don't sign in to the app
- Each approver sees only the requests waiting at their stage; a step that's out of order is rejected
- Bulk approval for the HOD (selected requests) and the Floor Incharge (all pending requests on their floor)
- HOD can filter requests by class advisor
- Floor Incharge sees only students from their own hostel and floor
- Students can track every request's status through each stage

## Tech stack

- **Backend:** Node.js, Express 5, MySQL (`mysql2`), Nodemailer (Gmail SMTP)
- **Frontend:** React 19 and Vite (`client/`), React Router, built into `public/`
- **Deployment:** Vercel (app) and Aiven (managed MySQL)

## Try the demo

On the sign-in page, choose a role, then click **Use the demo account**. Demo accounts use `@example.com` addresses, so the OTP is shown on screen instead of being emailed.

1. **Student:** submit an outpass request. Each browser tab keeps its own sign-in, so use one tab per role.
2. **Advisor**, then **HOD**, then **Floor Incharge:** approve it in turn.
3. **Student:** the request now shows as Approved.

## Run locally

```bash
npm install
cp .env.example .env          # fill in MySQL and Gmail credentials, and a random JWT_SECRET
mysql -u root -p -e "CREATE DATABASE cit_outpassx"
mysql -u root -p cit_outpassx < sql/schema.sql
mysql -u root -p cit_outpassx < sql/seed.sql
npm run build                 # builds the React app in client/ into public/
npm start                     # http://localhost:3000
# while editing the frontend: npm run dev:client (http://localhost:5173, API proxied to :3000)
```

## Project structure

```
server.js          Express app (also serves the built frontend from public/)
db.js              MySQL connection pool
routes/            auth, student, advisor, hod, floor APIs
utils/mailer.js    OTP email
client/            React app: sign-in, the four dashboards and shared components
middleware/        session token check for each role
sql/               schema and demo seed data
```
