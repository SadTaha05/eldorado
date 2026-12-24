# El Dorado

**The second-hand trading platform for international students.**
Students of one campus buy and sell used things in English: books, bikes, lamps, kitchen items.
Buyer and seller meet at a campus meet-up point, check the item and pay in person.

**Live website:** https://eldorado-nuist.up.railway.app

Course project T-05, Software Project Development Training, Nanjing University of Information Science and Technology.

| Team member | Student ID | GitHub | Main area |
| --- | --- | --- | --- |
| SAD TAHA | 202353080075 | SadTaha05 | Project foundation, design, accounts, security, reports, dashboard, live updates |
| BOUGNI YAHYA | 202353080068 | Yahyabg21 | Items, pictures, search, favourites, reviews, price guide |
| OUSSA ABDELOUAHED | 202353080001 | abdelouahedoussa5-svg | Database, user approval, categories, orders, chat, notifications |

## Technology

| Part | Technology |
| --- | --- |
| Frontend | Vue 3 (Composition API), Vite, Element Plus, Pinia, Vue Router, Axios, ECharts |
| Backend | Node.js, Express 5, Sequelize (ORM), JWT, bcrypt, Zod, Multer and Sharp (pictures) |
| Live updates | Socket.IO: notifications arrive without a reload |
| Database | MySQL 8.4, 14 tables in third normal form, foreign keys enforced |
| Tests and checks | Vitest, Supertest, ESLint |
| Deployment | Docker, one image for API and website |
| API documentation | Swagger UI |

## Prerequisites

- [Git](https://git-scm.com)
- [Node.js](https://nodejs.org) 22.12 or newer (the LTS version is fine)
- [MySQL](https://dev.mysql.com/downloads/mysql/) 8.4 LTS, running on port 3306

## Setup

Open a terminal in the project folder.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env
```

Open `backend/.env`. Set `DB_PASSWORD` to your MySQL password and `JWT_SECRET` to a long random text. Then:

```bash
npm run db:setup
npm run dev
```

The API runs at http://localhost:3000 and the Swagger page at http://localhost:3000/api/docs

**2. Frontend** (in a second terminal)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

`npm run db:setup` deletes all data and creates the tables and the demo data again.

**Or everything with Docker:** one command starts the database, the API and the website, see [docs/deployment.md](docs/deployment.md).

## Real photos for the demo items

The demo items start with drawings. To show a real photo:

1. Take a photo yourself. Square photos look best. Do not copy photos from the internet.
2. Give it the same name as the drawing in `backend/uploads/demo`, for example `desk-lamp.jpg` for `desk-lamp.svg`. JPG and PNG work.
3. Put it into `backend/uploads/demo` and run `npm run db:setup` in the folder `backend`.

Users upload the photos of their own items in the form "Sell an item". The server checks each photo, makes it smaller, and removes the GPS position.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@eldorado.test | Admin123! |
| User, approved | amina@eldorado.test | Student123 |
| User, approved | daniel@eldorado.test | Student123 |
| User, waiting for approval | mei@eldorado.test | Student123 |

These accounts are only for the demo. All people and student IDs are invented.

## Features

- [x] Register, log in, log out, change password (JWT and bcrypt)
- [x] Only international students can trade: an admin approves each account
- [x] Admin: approve, reject, edit, block and unblock users, with a history of decisions
- [x] Admin: categories and meet-up points
- [x] Search with filters, sorting and pages
- [x] Item page with seller rating and similar items
- [x] Public profile with rating, own picture, closing the own account
- [x] Report an item or a user; an admin checks it, acts, and answers
- [x] Admin: correct or remove items, records of all decisions
- [x] Publish items with up to six photos, edit, hide and delete them
- [x] Favourites, with a message when a saved item becomes cheaper
- [x] Orders from the request to the finished trade, with a history of every step
- [x] Disputes: an admin reads the history and decides
- [x] Notifications with a bell in the header
- [x] Live updates: the bell rings, and an open order page changes by itself
- [x] Dashboard for admins: open tasks, activity per day, items by category, orders by status
- [x] Design for phone, tablet and computer, with animations that respect "reduce motion"
- [x] Reviews after a finished trade, and a price guide with the really paid prices of a category
- [x] Live chat between buyer and seller, with "is typing" and "read"

## Tests

```bash
cd backend
npm test            # all tests
npm run test:unit   # only the fast unit tests, without a database
npm run test:api    # only the API tests
npm run lint        # looks for mistakes in the code
```

```bash
cd frontend
npm test            # unit tests of the helpers
npm run lint
```

The tests use their own database (`eldorado_test`), so your data stays as it is.

## Documents

| Document | Content |
| --- | --- |
| [D-1 Software Requirements Specification](docs/D-1_Software_Requirements_Specification.pdf) | Roles, use cases, 82 functional and 28 non-functional requirements, data dictionary, glossary |
| [D-2 System Design Report](docs/D-2_System_Design_Report.pdf) | Architecture, database, 76 endpoints, wireframes, development, deployment |
| [D-3 Test Report](docs/D-3_Test_Report.pdf) | Test plan, 48 functional cases with evidence, 455 automatic tests, defects |
| [D-4 Presentation](docs/D-4_Presentation.pdf) | Slides of the defense |
| [Bug log](docs/bug-log.md) | 24 defects with steps, cause and repair |
| [Deployment](docs/deployment.md) | Own computer, Docker and Railway |

## Folders

```text
backend/     REST API: routes > controllers > services > models > MySQL
database/    schema.sql (tables), data.sql (demo data), demo-history.sql (finished trades for charts and ratings)
docs/        reports D-1 to D-4, bug log, deployment
frontend/    Vue app: one folder per module in src/modules
```

## Sources

Open-source packages: see `backend/package.json` and `frontend/package.json`.
Fonts: Bricolage Grotesque and Hanken Grotesk (SIL Open Font License).
The demo pictures and the logo were made for this project.

