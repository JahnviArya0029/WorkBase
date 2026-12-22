# WorkBase — Gemini-Powered CRM

A full-stack Customer Relationship Management (CRM) application that helps businesses manage leads, track sales activities, organize customer information, and gain actionable insights through Google Gemini-powered AI features.

**Live Demo:** [WorkBase](https://workbase-ivory.vercel.app/login)  
**GitHub Repository:** [WorkBase on GitHub](https://github.com/JahnviArya0029/WorkBase)

---

## Features

### Authentication & User Management
- User registration and login.
- Google OAuth authentication.
- JWT-based authentication.
- Protected application routes.
- User profile management.

### Lead Management
- Create, view, update, and delete leads.
- Keep lead information organised.
- Track leads throughout the sales process.
- Filter, sort, and manage lead records.
- Export lead data to CSV.

### Sales Pipeline
- Interactive drag-and-drop pipeline.
- Move leads between different sales stages.
- Save pipeline changes so they remain available after refreshing the page.

### Contacts Management
- Store and manage customer contact information.
- Organise contacts using tags and favourites.

### Tasks & Notes
- Create and manage tasks.
- Track task status, priority, and due dates.
- Add notes to keep important lead information and follow-ups organised.

### Dashboard & Analytics
- View CRM activity from a central dashboard.
- Track sales and business performance.
- Visualise important metrics through charts.
- View upcoming tasks and top deals.

### AI-Powered Features
- Generate summaries for individual leads.
- Get AI-generated lead health scores and risk assessments.
- Draft emails based on lead information.
- Get AI-generated sales insights, observations, and recommendations using Google Gemini.

### Email Integration
- Send emails using the Resend API.
- Handle email-sending requests through the backend.
- Generate AI-assisted email drafts.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| State Management | React Context API |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, Google OAuth, bcryptjs |
| AI Integration | Google Gemini API |
| Email Service | Resend API |
| Drag & Drop | dnd-kit |
| Charts | Recharts |
| HTTP Client | Axios |
| Forms | React Hook Form |
| Notifications | Sonner |
| Date Handling | date-fns |
| Icons | Lucide React |
| Deployment | Vercel, Render |

---

## Project Structure

```text
WorkBase/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   └── seed.js
│
├── frontend/
│   └── workbase-frontend/
│       ├── public/
│       ├── src/
│       │   ├── assets/
│       │   ├── components/
│       │   ├── context/
│       │   ├── lib/
│       │   ├── pages/
│       │   ├── App.jsx
│       │   └── main.jsx
│       ├── .env.example
│       ├── package.json
│       └── vite.config.js
│
└── README.md
```

---

## Getting Started

Follow these steps to run the project on your local machine.

### Prerequisites

You will need:

- Node.js and npm
- MongoDB database
- Google OAuth credentials
- Google Gemini API key
- Resend API key (for email functionality)

### 1. Clone the Repository

```bash
git clone https://github.com/JahnviArya0029/WorkBase.git

cd WorkBase
```

### 2. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory and add the required configuration:

```env
PORT=8000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_configured_gemini_model

RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=your_verified_sender_email
```

Start the backend:

```bash
npm run dev
```

The backend should now be running at:

`http://localhost:8000`

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend/workbase-frontend
npm install
```

Create a `.env` file inside `frontend/workbase-frontend`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

`http://localhost:5173`

---

## Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `NODE_ENV` | Application environment |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used for JWT authentication |
| `CLIENT_URL` | Frontend URL used for backend CORS configuration |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID for the backend |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model configuration |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM_EMAIL` | Sender email configuration |
| `VITE_API_URL` | Backend API base URL |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID for the frontend |

**Note:** Never upload actual `.env` files, API keys, database credentials, or JWT secrets to GitHub.

---

## API Modules

The backend provides REST API endpoints for the following modules:

| Module | Base Route | Purpose |
|---|---|---|
| Authentication | `/api/auth` | Registration, login, Google login, and profile |
| Leads | `/api/leads` | Lead management and pipeline operations |
| Contacts | `/api/contacts` | Contact management |
| Tasks | `/api/tasks` | Task management |
| Notes | `/api/notes` | Notes management |
| Analytics | `/api/analytics` | Dashboard analytics |
| AI | `/api/ai` | Lead summaries, email drafts, and sales insights |
| Emails | `/api/emails` | Email sending |

---

## Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB

**Live Application:** [Open WorkBase](https://workbase-ivory.vercel.app/login)

---

## What I Learned

Building WorkBase gave me a better understanding of how a full-stack application works beyond just writing frontend and backend code. While working on it, I got practical experience with:

- **Authentication:** Setting up JWT-based login, password hashing with bcrypt, Google login, and protected routes.
- **Working with APIs:** Building REST APIs with Express and connecting them to the React frontend.
- **Database:** Creating MongoDB models with Mongoose and handling data through CRUD operations.
- **React Development:** Building reusable components, managing application state, handling forms, and connecting different parts of the UI.
- **Sales Pipeline:** Working on drag-and-drop functionality and making sure lead stage changes are saved in the database.
- **AI and Email Integration:** Connecting Google Gemini for AI features and Resend for sending emails.
- **Dashboard:** Using Recharts to display sales data and other dashboard metrics.
- **Deployment:** Deploying the frontend and backend separately and configuring environment variables.

I also realised that getting a feature to work is only one part of development. There were times when things didn't work as expected, but figuring out the issues and fixing them helped me understand the code and how different parts of the application work together.

---

## Future Improvements

- More detailed sales reports and forecasting.
- Additional automation for lead follow-ups.
- More integrations with external business tools.
- Further improvements to analytics and reporting.

---

## Author

**Jahnvi Arya**  
Computer Science Student | Full-Stack Developer

- [GitHub Profile](https://github.com/JahnviArya0029)

---

*Built as a hands-on full-stack project to explore CRM workflows, application development, and AI integration.*