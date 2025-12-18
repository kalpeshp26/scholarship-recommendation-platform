\# Scholarship Recommendation Platform



A full-stack MERN application that provides personalized scholarship, internship, and competition recommendations using intelligent matching algorithms.



\## Tech Stack



\- \*\*Frontend\*\*: React + Vite

\- \*\*Backend\*\*: Node.js + Express

\- \*\*Database\*\*: MongoDB + Mongoose

\- \*\*Authentication\*\*: JWT



\## Project Structure



```

scholarship-recommendation-platform/

├── backend/

│   ├── src/

│   │   ├── config/

│   │   │   └── db.js

│   │   ├── models/

│   │   ├── routes/

│   │   ├── controllers/

│   │   ├── middleware/

│   │   ├── services/

│   │   ├── jobs/

│   │   └── server.js

│   ├── .env

│   └── package.json

├── frontend/

│   ├── src/

│   │   ├── pages/

│   │   ├── components/

│   │   ├── services/

│   │   ├── utils/

│   │   ├── context/

│   │   ├── assets/

│   │   ├── App.jsx

│   │   └── main.jsx

│   ├── .env

│   └── package.json

└── README.md

```



\## Getting Started



\### Prerequisites



\- Node.js (v16 or higher)

\- MongoDB (local or Atlas)

\- npm or yarn



\### Installation



1\. Clone the repository

```bash

git clone <your-repo-url>

cd scholarship-recommendation-platform

```



2\. Setup Backend

```bash

cd backend

npm install

```



3\. Configure Backend Environment

\- Copy `.env.example` to `.env`

\- Update MongoDB URI and JWT secret



4\. Setup Frontend

```bash

cd ../frontend

npm install

```



5\. Configure Frontend Environment

\- Create `.env` file with `VITE\_API\_URL=http://localhost:5000/api`



\### Running the Application



1\. Start MongoDB (if running locally)

```bash

mongod

```



2\. Start Backend Server

```bash

cd backend

npm run dev

```

Backend will run on http://localhost:5000



3\. Start Frontend Development Server

```bash

cd frontend

npm run dev

```

Frontend will run on http://localhost:5173



\## Development Phases



\- \[x] Phase 1: Project Setup

\- \[ ] Phase 2: Database \& Models

\- \[ ] Phase 3: API Routes \& Controllers

\- \[ ] Phase 4: Recommender \& Explainability Logic

\- \[ ] Phase 5: Frontend React App

\- \[ ] Phase 6: Admin Frontend

\- \[ ] Phase 7: Background Jobs \& Scripts

\- \[ ] Phase 8: Deployment



\## Features (Planned)



\- User authentication and authorization

\- Personalized opportunity recommendations

\- Profile management with skills and preferences

\- Explainable AI recommendations

\- Admin panel for opportunity management

\- Real-time feedback tracking

\- Advanced filtering and search



\## License



MIT

