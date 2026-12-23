# Deployment

El Dorado runs as **one** program in production. Express delivers the API, the live connection and the finished website, so there is one address and no extra web server.

```text
Browser ──HTTPS──> Hosting service ──HTTP/WebSocket──> El Dorado (Node.js) ──> MySQL 8.4
```

## Way 1: Docker, on any computer or server

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, macOS) or Docker Engine (Linux).

1. Create a file `.env` in the main folder, next to `docker-compose.yml`. Git ignores it.

   ```text
   DB_PASSWORD=a_password_that_you_choose
   JWT_SECRET=a_long_random_text_with_40_characters_or_more
   ```

2. Start everything:

   ```bash
   docker compose up --build
   ```

3. Open http://localhost:3000

The first start creates the tables and the demo data. Later starts keep all data. `docker compose down` stops the project, and `docker compose down -v` also deletes the data.

## Way 2: without Docker

```bash
cd frontend
npm ci
npm run build
cd ../backend
npm ci
```

Add the line `NODE_ENV=production` to `backend/.env`. Then, in the folder `backend`:

```bash
npm run db:setup
npm start
```

The complete website runs at http://localhost:3000. Remove the line again to work with the two development servers.

## Way 3: a hosting service in the cloud

Every service that builds a `Dockerfile` and offers MySQL 8 works, for example Railway, or a small cloud server with Docker.

| Setting | Value |
| --- | --- |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | from the page of the database |
| `DB_TLS` | `true` if the database is reached over the internet |
| `DB_CA` | the certificate of the service, only if it has its own one |
| `DB_PRIVATE_NETWORK` | `true` if both programs are in one private network without TLS |
| `DB_WAIT_SECONDS` | how long the server waits for a database that starts or wakes up, normally 45 |
| `JWT_SECRET` | a new long random text, never the one from development |
| `FRONTEND_URL` | the public address, for example `https://el-dorado.example` |
| `PORT` | most services set it by themselves |

Uploaded pictures are saved in `/app/backend/uploads`. Connect a permanent disk ("volume") to this folder. Without it, the pictures disappear at the next update.

### The public website on Railway

El Dorado runs at https://eldorado-nuist.up.railway.app. The Railway project `el-dorado` has two services:

| Service | Source | Settings |
| --- | --- | --- |
| `MySQL` | image `mysql:8.4`, with a permanent disk of 500 MB | start command with little memory: `--performance_schema=0 --innodb-buffer-pool-size=64M --disable-log-bin` |
| `eldorado` | this repository, branch `main`, `Dockerfile` | the table above, health check `/api/health` |

Every merge into `main` builds and starts the new version by itself. If the health check fails, the old version stays online.

The free plan has three limits:

- **Sleep:** without visitors, both services stop after 5 to 10 minutes. The next visitor wakes them up and waits some seconds. `connectWithPatience.js` waits for the database, so nobody sees an error.
- **Pictures:** the plan has only one disk, and the database needs it. Uploaded pictures disappear at the next update. The demo pictures are part of the image and stay.
- **Distance:** the server is in the USA, so every request from China needs 0.2 to 0.5 seconds. The website loads the next pages ahead (`loadAhead.js`) and shows known answers at once (`knownAnswers.js`).

## Check after every deployment

1. `/api/health` answers with `"status":"up"`.
2. The home page shows the items and their pictures.
3. Two browsers, two users: a request to buy rings the bell of the seller at once. This proves that the live connection works.
4. Change the passwords of the demo accounts, or delete them, before real users come.
