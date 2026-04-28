# 🧠 DMLA Web App Setup Guide

This document provides a complete guide to setting up and running the **DMLA Web Application**, including frontend, backend, and database configuration.

The system is a full-stack application built using **React (frontend)**, **Flask (backend)**, and **PostgreSQL (database)**, with secure authentication and email-based multi-factor authentication (MFA).

---

## ⚙️ Requirements

Before running the project, ensure the following are installed:

* Python (3.8+)
* Node.js & npm
* PostgreSQL

---

## 🧱 System Overview

The application follows a three-tier architecture:

```
React Frontend → Flask Backend → PostgreSQL Database
```

---

## 🗄️ Database Setup (PostgreSQL)

### 1. Install PostgreSQL

Download and install from: [https://www.postgresql.org/download/](https://www.postgresql.org/download/)

### 2. Create Database

Open PostgreSQL (pgAdmin) and run:

```sql
CREATE DATABASE dmla_db;
```

---

### 3. Configure Backend Environment

Create a `.env` file inside the backend folder:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dmla_db
DB_USER=postgres
DB_PASSWORD=your_password

SECRET_KEY=your_secret_key
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

###

---

## 💻 Frontend Setup (React)

Run the frontend in a terminal:

```bash
cd dmla
npm install
npm start
```

The frontend will run at:

```
http://localhost:3000
```

---

## 🔧 Backend Setup (Flask API)

Run the backend in a separate terminal:

```bash
cd backend
virtualenv venv
python app.py
```

The backend will run at:

```
http://localhost:5000
```

---

## 🔐 Authentication & Security Features

### 👤 User Authentication

* Secure login and registration system
* Passwords hashed using **bcrypt**
* Prevents storage of plaintext credentials

---

### 📧 Multi-Factor Authentication (MFA)

The system uses **email-based OTP authentication** powered by SMTP email delivery.

#### 🔁 Authentication Flow

1. User logs in with username and password
2. System generates a One-Time Password (OTP)
3. OTP is sent to the user’s registered email address
4. User enters the OTP to complete authentication

This adds an additional security layer beyond password authentication.

---

### 🔐 Gmail SMTP Setup (App Password Configuration)

If using Gmail as the email provider, you must use an **App Password** instead of your normal Gmail password.

#### 1. Enable 2-Step Verification

* Open your Google Account → Security
* Under “How you sign in to Google”, enable **2-Step Verification**
* Complete the setup process
* This must be enabled before creating an App Password

#### 2. Create an App Password

* Go to Security → App passwords
* Sign in again if prompted
* Select:

* App: Mail
* Device: Other (custom name, e.g. DMLA)
* Click Generate
* Google will display a 16-character password

⚠️ Important:

* Copy this password once (it will not be shown again)
* Use this as `EMAIL_PASS` in your `.env` file
* Do NOT use your normal Gmail password

#### 3. Add to `.env`

```env
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password
```

---

### 📊 Audit Logging

The system records important security events such as:

* Login attempts
* Authentication actions
* System activity logs

These are stored in the `audit_logs` table for traceability and monitoring.

---

## 👤 Initial Setup on Web Interface

Once the system is running:

### 1. Create an Admin User

* Username: `admin`
* Role: Superuser / Admin

### 2. Create a Normal User

* Register any standard user account through the UI

---

## 🧠 Key Design Notes

* PostgreSQL is used for structured relational data storage
* Flask handles API logic and authentication
* React provides a responsive frontend interface
* MFA improves system security against credential compromise
* Audit logs provide system accountability and traceability

---

## 🚀 You are now ready!

Once all services are running:

* Frontend: React UI available at port 3000
* Backend: Flask API running on port 5000
* Database: PostgreSQL managing persistent data

The system is fully operational.