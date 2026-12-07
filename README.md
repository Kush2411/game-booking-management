# GodGreek

GodGreek is a full-stack gaming booking and membership platform. It provides a Vue 3 customer/admin interface and a Node.js/Express REST API for managing games, booking slots, categories, memberships, purchases, users, galleries, payments, and rewards.

## Project Structure

```text
godgreek/
├── frontend/       # Vue 3 web application
├── backend/        # Express REST API and AWS Lambda/Serverless handler
├── .gitignore
└── README.md
```

## Technology Stack

### Frontend

- Vue 3
- Vue Router
- Vuex
- Axios
- PrimeVue / PrimeIcons / PrimeFlex
- Chart.js
- Vuelidate
- jsPDF and jsPDF-AutoTable
- Moment.js
- Sass
- Vue CLI

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JWT authentication
- bcrypt/bcryptjs
- Multer
- AWS S3
- Brevo email API / Nodemailer
- PhonePe Payment Gateway
- Serverless Framework and serverless-http
- CORS and Morgan
- EJS templates

## Main Features

- User registration, login, phone login, OTP, password reset, and profile management
- Game category and game management
- Booking slots, game bookings, and duplicate-slot checks
- Ticket, membership, and plan booking
- User-specific bookings and purchased plans
- Membership administration
- Payment creation and verification
- Gallery and image management
- Dashboard statistics and reports
- Reward management
- Rules, policies, contact, and account pages
- AWS S3 image uploads

## API Modules

The backend exposes modules for:

- `/auth` – authentication
- `/user` – users and rewards
- `/category` – game categories
- `/general` – general operations and image upload
- `/game` – games and game payments
- `/booking` – bookings and slot availability
- `/membership` – memberships and membership payments
- `/purchaseplan` – purchase plans
- `/managemembership` – user membership management
- `/gallery` – gallery content
- `/bookingslot` – booking-slot management

## Prerequisites

Install the following before setup:

- Node.js 18 or later
- npm
- MongoDB connection (local or hosted)
- AWS account and S3 bucket for uploads
- Brevo account/API key for email delivery
- PhonePe merchant credentials for payments
- AWS CLI and Serverless Framework if deploying to AWS Lambda

## Installation

Clone the repository and install dependencies in both applications:

```powershell
cd frontend
npm install

cd ..\backend
npm install
```

## Backend Environment Variables

Create `backend/.env` with the required values:

```env
NODE_ENV=local
PORT=9005

DB_NAME=your_database_name
DB_CONNECTION_STRING=your_connection_string
CORS_ORIGIN=http://localhost:8080

JWT_SECRET_KEY=your_jwt_secret

AWS_S3_BUCKET_NAME=your_s3_bucket
AWS_IMAGE_URL=https://your-image-url
REGION=ap-south-1

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=help@godgreekgaming.com

PHONEPE_ENV=SANDBOX
PHONEPE_CLIENT_ID=your_phonepe_client_id
PHONEPE_CLIENT_SECRET=your_phonepe_client_secret
PHONEPE_CLIENT_VERSION=1
MERCHANT_REDIRECT_URL=https://your-domain/payment/result
MEMBERSHIP_MERCHANT_REDIRECT_URL=https://your-domain/membership/result
```


## Frontend Environment Variables

Create or update `frontend/.env`:

```env
VUE_APP_API_URL=http://localhost:9005/
```

The current repository file uses port `9005`. If you keep `PORT=5000` in `backend/.env`, set this value to `http://localhost:5000/` instead. The URL must include the trailing slash because API calls concatenate the base URL with route names.

For an HTTPS/deployed backend, set `VUE_APP_API_URL` to the deployed API URL, including the trailing slash.

## Running Locally

For the checked-in frontend configuration, set the backend port to `9005`:

```env
PORT=9005
NODE_ENV=local
```

### Start the backend

```powershell
cd backend
npm run local
```

The local API starts on `http://localhost:9005` when configured with `PORT=9005`, or on `http://localhost:5000` if `PORT` is omitted.

### Start the frontend

Open another terminal:

```powershell
cd frontend
npm run serve
```

The Vue development server is typically available at `http://localhost:8080`.

### Verify the API

Open:

```text
http://localhost:9005/hello
```

If `PORT=5000` is used, open `http://localhost:5000/hello` instead. A successful JSON response confirms that the Express application and database initialization are running:

```json
{"success":true,"message":"hello...!"}
```

## Production Build

### Frontend

```powershell
cd frontend
npm run build
```

The production frontend is generated in `frontend/dist/`.

### Backend

The backend includes AWS Lambda support through `app.js` and `serverless.yml`.

Example deployment commands:

```powershell
npm install -g serverless
cd backend
serverless deploy
```

The `serverless.yml` currently defines:

- AWS region: `ap-south-1`
- Runtime: `nodejs18.x`
- Timeout: `15` seconds
- Memory: `128 MB`
- Catch-all HTTP routes for the Express application

Before deployment, replace `_servicename_` in `serverless.yml` with the intended AWS Serverless service name and configure the required environment variables in AWS Lambda or your deployment configuration.

## Available Scripts

### Frontend

| Command | Purpose |
|---|---|
| `npm run serve` | Start the Vue development server |
| `npm run build` | Create a production build |
| `npm run lint` | Run ESLint and fix lint issues where configured |

### Backend

| Command | Purpose |
|---|---|
| `npm run local` | Start the backend locally with Nodemon |
| `npm test` | No test suite is configured currently |

## Notes

- Backend environment values are loaded with `dotenv`.
- The backend requires both `DB_CONNECTION_STRING` and `DB_NAME` to start.
- Uploaded and stored images depend on AWS S3 and `AWS_IMAGE_URL` configuration.
- JWT-protected routes use `JWT_SECRET_KEY`.
- CORS origins can be configured as a comma-separated list in `CORS_ORIGIN`; use `*` to allow all origins.

## Contributing

1. Create a feature branch.
2. Install dependencies in the relevant application.
3. Make and test your changes locally.
4. Submit a pull request with a clear summary and testing notes.
