# CIT OutpassX

A hostel outpass management system. A student's request to leave campus passes through a five-stage approval chain, and each role works from its own dashboard.

```
Student → Parent (OTP) → Class Advisor → HOD → Floor Incharge → Approved
```

**Live demo:** https://outpassx.vercel.app

## Features

- Passwordless login with an email OTP for five roles: Student, Parent, Advisor, HOD and Floor Incharge
- Parents approve with a one-time code emailed to them when the request is raised
- Each approver sees only the requests waiting at their stage; a step that's out of order is rejected
- Bulk approval for the HOD (selected requests) and the Floor Incharge (all pending requests on their floor)
- HOD can filter requests by class advisor
- Floor Incharge sees only students from their own hostel and floor
- Students can track every request's status through each stage

## Tech stack

- **Backend:** Node.js, Express 5, MySQL (`mysql2`), Nodemailer (Gmail SMTP)
- **Frontend:** HTML, CSS, vanilla JavaScript
- **Deployment:** Vercel (app) and Aiven (managed MySQL)

## Try the demo

On the login page, click any role under **Try a demo account**. Demo accounts use `@example.com` addresses, so the OTP is shown on screen instead of being emailed.

1. **Student:** submit an outpass request. The alert shows the parent's approval OTP.
2. **Parent:** approve it with that OTP.
3. **Advisor**, then **HOD**, then **Floor Incharge:** approve it in turn.
4. **Student:** the request now shows as Approved.

## Run locally

```bash
npm install
cp .env.example .env          # fill in MySQL and Gmail credentials
mysql -u root -p -e "CREATE DATABASE cit_outpassx"
mysql -u root -p cit_outpassx < sql/schema.sql
mysql -u root -p cit_outpassx < sql/seed.sql
npm start                     # http://localhost:3000
```

## Project structure

```
server.js          Express app (also serves public/)
db.js              MySQL connection pool
routes/            auth, student, parent, advisor, hod, floor APIs
utils/mailer.js    OTP email
public/            login page, the five dashboards, and their scripts
sql/               schema and demo seed data
```
