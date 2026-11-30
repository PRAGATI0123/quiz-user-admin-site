# QuizApp

A full-stack quiz app built with **Next.js (App Router) + React + TypeScript + Tailwind CSS**, with **MongoDB** (via Mongoose) as the database. There are no API routes: each page folder has an `action.ts` with **Server Actions** that talk to MongoDB directly.

## Features so far

- Home page: **Sign up / Login** buttons when logged out, **Go to Dashboard** when logged in
- Signup → Login → Dashboard flow
- Dashboard with the profile (username, email, member since) and an **Edit profile** button
- Edit Profile page to change **username**, **email** and **password**
- **Logout** button on both the Dashboard and Edit Profile pages
- Same navbar on every page; it changes based on whether you are logged in
- Passwords hashed with bcrypt; login kept in an httpOnly JWT cookie
- **Admins**: log in at the hidden page **`/admin/login`** (not linked anywhere; type the URL) with a username and password. There is no admin signup page; create admins with `npm run create-admin`. The admin dashboard has the same profile / edit profile (username, password) / logout features. Admins are stored in a separate `admins` collection with their own login cookie, and logged-out visitors to admin pages are sent to the home page so the login URL stays hidden.
- `/dashboard` and `/dashboard/edit-profile` are protected; `/login` and `/signup` send logged-in users to the dashboard

## Getting started

1. Install dependencies

   ```bash
   npm install
   ```

2. Set up environment variables. `.env.local` (not committed) needs:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/quiz-app
   JWT_SECRET=a-long-random-string
   ```

   Use a local MongoDB, or paste a MongoDB Atlas connection string into `MONGODB_URI`. See `.env.example`.

3. Run the dev server and open http://localhost:3000

   ```bash
   npm run dev
   ```

4. Create an admin (asks for a username and password), then log in at http://localhost:3000/admin/login

   ```bash
   npm run create-admin
   ```

5. (Optional) Import the sample question bank: 7 categories × 30 questions from `data/questions.csv`

   ```bash
   npm run import-questions
   # or another file:  npm run import-questions -- path/to/file.csv
   ```

   CSV columns: `category,question,option_a,option_b,option_c,option_d,correct` (`correct` is A, B, C or D).
   Missing categories are created, questions that already exist are skipped (safe to run twice),
   and if any row is invalid nothing is imported and each problem is listed with its line number.

## Project structure

```
src/
├── app/
│   ├── layout.tsx              # Bare HTML shell (no navbar)
│   ├── globals.css             # Tailwind
│   ├── (site)/                 # User site. Route group: not part of the URL
│   │   ├── layout.tsx          # User Navbar (only knows about users, never admins)
│   │   ├── page.tsx            # Home page  (/)
│   │   ├── login/
│   │   │   ├── page.tsx
│   │   │   ├── action.ts       # login()
│   │   │   └── components/LoginForm.tsx
│   │   ├── signup/
│   │   │   ├── page.tsx
│   │   │   ├── action.ts       # signup()
│   │   │   └── components/SignupForm.tsx
│   │   └── dashboard/
│   │       ├── page.tsx
│   │       ├── action.ts       # logout()
│   │       ├── components/     # ProfileCard
│   │       └── edit-profile/   # /dashboard/edit-profile
│   │           ├── page.tsx
│   │           ├── action.ts   # updateUsername(), updateEmail(), changePassword(), logout()
│   │           └── components/ # EditEmailForm (users only)
│   └── admin/                  # Admin area: only reachable via /admin/login
│       ├── layout.tsx          # Admin header (no user navbar, no links to the user site)
│       ├── components/AdminHeader.tsx
│       ├── login/              # /admin/login (hidden, not linked)
│       │   ├── page.tsx
│       │   ├── action.ts       # adminLogin()
│       │   └── components/AdminLoginForm.tsx
│       └── (panel)/            # route group: shared sidebar layout, not part of the URL
│           ├── layout.tsx      # checks the admin, renders AdminSidebar
│           ├── components/AdminSidebar.tsx   # Dashboard, Users, Categories, Questions, Logout
│           ├── dashboard/      # /admin/dashboard
│           │   ├── page.tsx
│           │   ├── action.ts   # logout(), deleteAdmin()
│           │   ├── components/ # StatsCards, AdminProfileCard, AdminsList
│           │   ├── admins/[adminId]/   # /admin/dashboard/admins/<id>: edit another admin
│           │   │   ├── page.tsx
│           │   │   ├── action.ts       # updateAdminUsername(), resetAdminPassword()
│           │   │   └── components/ResetPasswordForm.tsx
│           │   └── edit-profile/   # /admin/dashboard/edit-profile
│           │       ├── page.tsx
│           │       └── action.ts   # updateUsername(), changePassword()
│           ├── users/          # /admin/users
│           │   ├── page.tsx
│           │   ├── action.ts   # deleteUser()
│           │   └── components/UsersTable.tsx
│           ├── categories/     # /admin/categories
│           │   ├── page.tsx    # add form + list of categories with question counts
│           │   ├── action.ts   # createCategory(), deleteCategory() (also deletes its questions)
│           │   ├── components/ # CategoryForm (add + edit), CategoryList
│           │   └── [categoryId]/   # /admin/categories/<id>: edit a category
│           │       ├── page.tsx
│           │       └── action.ts   # updateCategory()
│           └── questions/      # /admin/questions?category=<id>
│               ├── page.tsx    # list with category filter
│               ├── action.ts   # deleteQuestion()
│               ├── components/ # QuestionForm (add + edit), QuestionList
│               ├── new/        # /admin/questions/new?category=<id>
│               │   ├── page.tsx
│               │   └── action.ts   # createQuestion()
│               └── [questionId]/   # /admin/questions/<id>: edit / move a question
│                   ├── page.tsx
│                   └── action.ts   # updateQuestion()
├── components/                 # Shared across pages
│   ├── Navbar.tsx, NavLink.tsx, LogoutButton.tsx, AuthCard.tsx
│   ├── profile/                # EditUsernameForm, ChangePasswordForm, SettingsSection (user + admin)
│   └── ui/                     # Button, SubmitButton, Input, Alert, Avatar, ConfirmDeleteButton
├── lib/                        # db, JWT, sessions, validation, errors, quiz-data, question-form, quiz-constants
├── models/                     # User.ts, Admin.ts, Category.ts, Question.ts (Mongoose models)
├── types/                      # user.ts, admin.ts, form.ts, quiz.ts
└── proxy.ts                    # Redirects logged-out users away from protected pages
```
