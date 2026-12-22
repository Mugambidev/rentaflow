# RentaFlow

A web app where landlords and tenants keep track of rent, contracts, messages and visitors.

<img src="docs/dashboard.png" alt="A landlord's dashboard showing rent to collect, payments to confirm and two properties" width="700">

## What it does

| | Landlord | Tenant |
| --- | --- | --- |
| Contracts | Adds, edits and ends them | Joins one with an invite code |
| Payments | Confirms or rejects reported payments | Reports a payment and its transaction code |
| Messages | Writes to their tenants | Writes to their landlord |
| Visitors | Sees and updates the log | Sees and updates the log |

RentaFlow records payments but doesn't move money. Tenants pay by M-Pesa, bank or cash as usual, and the rent counts as paid once the landlord confirms it.

## Try the demo

You need [Node.js](https://nodejs.org) 20 or newer. No database setup is needed: the first run downloads a temporary copy of MongoDB.

```bash
cd rentaflow-backend
npm install
npm run demo
```

Open http://localhost:5000 and log in with the password `demo-password` as:

- `landlord@example.com`
- `tenant@example.com`

Sample data is reset each time the demo starts.

## Run it with your own database

1. In `rentaflow-backend`, copy `.env.example` to `.env`.
2. Set `MONGO_URI` to your MongoDB database, and `JWT_SECRET` to a long random value. The file shows how to make one.
3. Run `npm start`.

| Setting | Default | What it does |
| --- | --- | --- |
| `MONGO_URI` | none, required | MongoDB connection address |
| `JWT_SECRET` | none, required | Signs logins; at least 32 characters |
| `PORT` | `5000` | Port for the website and API |
| `TIME_ZONE` | `Africa/Nairobi` | Decides today's date and the current rent month |

## How it's built

- **Frontend:** plain JavaScript modules, HTML and CSS, with no build step
- **Backend:** Node.js, Express and MongoDB (Mongoose)
- **Access:** the server takes the user's identity from their login token, never from the request, and checks they belong to a contract before showing or changing anything in it

```text
index.html, css/, js/      Website
rentaflow-backend/
  routes/                  API, one file per feature
  models/                  Data stored in MongoDB
  middleware/auth.js       Login and contract checks
  test/                    API tests
```

Run the tests with `npm test` in `rentaflow-backend`.

## Not included yet

- Password reset and email verification
- Payments through the M-Pesa API
- Unpaid rent from earlier months: the dashboard covers the current month only

Before putting it online, serve it over HTTPS and set up database backups.
