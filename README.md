<div align="center">

<img src="client/src/assets/logo.svg" alt="CoursesLive logo" width="96" />

# CoursesLive

**A full-stack MERN e-learning platform: teachers publish video courses with quizzes, students subscribe, watch, comment and test what they learned.**

![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%206-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-ESM-339933?logo=nodedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-2-646CFF?logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)

</div>

---

## Features

**For students**
- Sign up and log in with JWT (JSON Web Token) authentication; new accounts start with the `student` role
- Browse the course catalog, search by name and filter by level (Beginner, Mid Level, Senior)
- Subscribe to and unsubscribe from courses
- Watch episodes in a custom video player (play/pause, seek bar, volume control); views are tracked per user
- Like episodes and join the discussion with comments (create, edit, delete)
- Take the multiple-choice test attached to an episode; results are saved and each test can be solved once
- Profile page to edit name, last name, email and profile picture

**For teachers**
- Create, edit and delete courses with a cover image, level and tags
- Upload episodes (video + thumbnail) with title and description, edit or remove them
- Build a multiple-choice test for any episode with custom questions and a correct answer per question

**Security**

- Passwords hashed with bcrypt; login gives the same error for unknown email and wrong password
- JWT auth with `student` / `teacher` / `admin` roles checked by middleware

**For admins**
- Everything a teacher can do
- Users panel: list and filter users by role, promote/demote between `student`, `teacher` and `admin`, delete accounts

Access control is enforced on the API through role middleware (`isUser`, `isUserAdminOrTeacher`, `isUserAdmin`), not only in the UI.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, React Router 6, Vite 2, Material UI 5 (MUI), Sass, Axios, react-dropzone, react-time-ago |
| Backend | Node.js (ES modules), Express 4, Mongoose 6, jsonwebtoken, Multer (file uploads), CORS, dotenv, nodemon |
| Database | MongoDB |
| Tooling | npm workspaces (monorepo with `client` and `server`) |

## Architecture

```
React SPA (Vite)  --Axios/REST-->  Express API  --Mongoose-->  MongoDB
                                       |
                                       +--> local disk: server/storage/ (covers, videos, thumbnails, avatars)
```

The client talks to the API at `http://localhost:3002/` (hard-coded in `client/src/services/config.js`). Uploaded media is stored on disk under `server/storage/` and streamed back through the `/media` and `/images` routes.

### Data models

| Model | Purpose |
| --- | --- |
| `User` | name, last name, email, password, role (`student` / `teacher` / `admin`), profile image, courses |
| `Course` | name, level, tags, cover, creator, episodes, subscribers, storage folder |
| `Episode` | title, description, video, thumbnail, views, likes, comments, optional test |
| `Comment` | content, author, episode, course, edited flag, date |
| `Test` | title, episode, questions, test takers |
| `Question` | title, options, correct option |
| `Result` | test, user, selected options, solved date |

### API routes

| Base path | Main endpoints | Access |
| --- | --- | --- |
| `/auth` | `POST /login`, `POST /signup` | Public |
| `/courses` | `GET /`, `GET /course/:courseId`, `POST /create`, `PATCH /:courseId/:courseFolder/edit`, `DELETE /:courseId/remove`, `PATCH /:courseId/suscribe`, `PATCH /:courseId/unsuscribe` | Read: public. Write: teacher/admin. Subscribe: any user |
| `/course` | `GET /:courseId/episodes`, `GET /:courseId/episode/:episodeId`, create/edit/delete episodes, `GET .../like`, `GET .../unlike` | Read: public. Write: teacher/admin. Like: any user |
| `/episode` | Comments: `GET /:episodeId/comments`, create/edit/remove. Tests: `GET /:episodeId/test`, create/edit/remove, `POST /:testId/save-results`, `GET /:testId/results` | Mixed, per endpoint |
| `/users` | `GET /`, `GET /user/:id`, `PATCH /:userId/edit`, `PATCH /edit/range/:userId/:rank`, `DELETE /:userId/remove` | List/promote/delete: admin. Get one: public. Edit: any logged-in user |
| `/media` | `GET /video/...`, `GET /miniature/...`, `GET /cover/...` | Public |
| `/images` | `POST /upload`, `GET /:fileName` | Public |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) with npm 7+ (required for npm workspaces)
- A MongoDB instance (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone and install

```bash
git clone https://github.com/bl4tcz/CoursesLive.git
cd CoursesLive
npm install
```

Running `npm install` at the root installs both the `client` and `server` workspaces.

### 2. Configure the server

Copy the example env file and fill it in:

```bash
cp server/.env.example server/.env
```

| Variable | Description |
| --- | --- |
| `PORT` | Port the API listens on. Use `3002`, which is the URL the client expects |
| `MONGODB_URL` | MongoDB connection string, e.g. `mongodb://localhost:27017/courseslive` |
| `JWT_SECRET` | Any long random string used to sign tokens |
| `ALLOW_ADMIN_BOOTSTRAP` | `true` only locally, to enable the first-admin endpoint below. Leave `false` anywhere else |

```env
PORT=3002
MONGODB_URL=mongodb://localhost:27017/courseslive
JWT_SECRET=change-me-to-a-long-random-string
ALLOW_ADMIN_BOOTSTRAP=true
```

### 3. Create the upload folder

Course media is written to `server/storage/courses-content/`, which is git-ignored and must exist before you create the first course:

```bash
mkdir -p server/storage/courses-content
```

### 4. Run it

Open two terminals at the project root:

```bash
# Terminal 1: API (nodemon, auto-reload)
npm run server

# Terminal 2: React client (Vite dev server)
npm run client
```

Then open the URL Vite prints (Vite 2 defaults to `http://localhost:3000`).

### 5. Get an admin account

Every new account is a `student`. To bootstrap the first admin during local development, set `ALLOW_ADMIN_BOOTSTRAP=true`, sign up, and call this endpoint with your user id (it returns 404 when the flag is off):

```
GET http://localhost:3002/auth/admin?user=<your-user-id>
```

Log out and back in so your token carries the new role. From then on you can promote other users to `teacher` or `admin` from the Users panel.

> This endpoint is unauthenticated and exists only for local development. Remove it before deploying anywhere.

### Other client scripts

```bash
npm run build --workspace=client     # production build
npm run preview --workspace=client   # preview the production build
```

## Project structure

```
CoursesLive/
├── package.json            # npm workspaces + root scripts (server, client)
├── client/                 # React + Vite SPA
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx         # route definitions
│       ├── views/          # pages: home, login, signup, courses, episode, test, user, users, 404
│       ├── components/     # UI grouped by feature (courses, episode, home, users, common...)
│       ├── contexts/       # React context for auth, courses, episode, users
│       ├── services/       # Axios API clients + API base URL (config.js)
│       ├── hooks/          # useForm, useDocumentTitle, useScrollTop
│       └── global/         # Sass variables and global styles
└── server/                 # Express REST API
    ├── index.js            # app setup, routers, MongoDB connection
    ├── .env.example
    ├── routes/             # auth, courses, episodes, comments, tests, users, media, images
    ├── controllers/        # request handlers
    ├── models/             # Mongoose schemas
    ├── middlewares/        # JWT validation, role checks, error handler
    ├── dtos/               # request body validation
    └── storage/            # uploaded images and course media
```

## Known limitations

This is a learning/portfolio project, not production-ready:

- The API URL is hard-coded in `client/src/services/config.js`
- Media is stored on the local filesystem, not in object storage
- No automated tests

Pull requests that tackle any of these are welcome.

## License

Distributed under the MIT License. See [`LICENSE`](LICENSE) for details.

## Author

**Bryant Caballero** — full stack developer

- Website: [dev.criollolabs.com](https://dev.criollolabs.com)
- GitHub: [@eynort](https://github.com/bl4tcz)

---

<div align="center">

If this project helped you learn something about the MERN stack, consider giving it a star. It really helps.

</div>
