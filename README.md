# NEXISA

The website of Nexisa, an IT services and training company in Kolkata, and a small server for its contact and careers forms.

- **Project website:** https://codersahel.github.io/NEXISA/
- **The company's current site:** https://nexisa.co.in (a newer site, not this code)

## What is where

| Folder | Contents |
|---|---|
| `website/` | The company website. Plain HTML, CSS and JavaScript, no build step |
| `docs/` | The page that explains this project |
| `Server/` | Express and MongoDB server for the forms |

## How the forms work

- The **contact form** goes through [Web3Forms](https://web3forms.com), which emails it to the company. The access key in the page is meant to be public.
- The **careers form** goes to the server, if `website/config.js` has its address. That setting is empty now, so the form prepares an email that the applicant sends. It never says "sent" unless a server confirmed it.

## Run it

Website, at `http://localhost:5500`:

```bash
python3 -m http.server 5500 -d website
```

Server, with Node.js 20.19 or newer:

```bash
cd Server
npm install
npm run demo   # temporary database, wiped when you stop it
```

The first run downloads a copy of MongoDB. The server uses port 5000, which AirPlay often holds on a Mac: use `PORT=5050 npm run demo` there. To connect the two, set `NEXISA_API_URL` in `website/config.js` to the server's address.

Run the tests with `npm test`.

## Host the server

`render.yaml` has settings for [Render](https://render.com). Any Node.js host works. You need a MongoDB database, such as MongoDB Atlas. Then put the server's address in `website/config.js`.

| Variable | Purpose | Default |
|---|---|---|
| `MONGO_URI` | MongoDB address | None, required |
| `CORS_ALLOWED_ORIGINS` | Websites allowed to use the API, comma-separated | None allowed |
| `PORT` | Server port | `5000` |
| `TRUST_PROXY` | Number of proxies in front of the server | `0` |

## Endpoints

| Method and path | Fields |
|---|---|
| `POST /api/register/create-register` | `fullName`, `email`, `department`, `yop`, `domain`, `driveLink` |
| `POST /api/contact/create-contact` | `fullName`, `email`, `subject`, `message` |
| `GET /healthz` | None. Says whether the database is connected |

The rules are in `Server/validation.js`. The website uses a copy, `website/validation.js`. A test fails if they differ.

## Limits

- There is no admin page. Read applications in the database, where they are deleted after 90 days.
- Email addresses are checked for their form only, not confirmed.
- The limit of 10 submissions an hour is counted in memory and starts again when the server restarts.

## Credits

Made by Sahel Bej, Omkar Abhishek Jha and Md. Asham Imad. The website is based on the [Techie](https://bootstrapmade.com/techie-free-skin-bootstrap-3/) template by [BootstrapMade](https://bootstrapmade.com/license/). Keep its credit in the footer.
