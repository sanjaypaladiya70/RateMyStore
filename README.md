# 🏬 RateMyStore

RateMyStore is a **Full-Stack Web Application** where users can rate and review stores, store owners can manage their stores, and admins can manage users and stores with detailed dashboards.  
This project was built as part of an internship assignment.

---

## 🚀 Tech Stack
**Frontend**  
- React (JavaScript)  
- TailwindCSS (for styling)  

**Backend**  
- Node.js + Express.js (TypeScript)  
- PostgreSQL (database)  
- JWT Authentication + Role-based access
- DB Connection: pg (node-postgres client)

---

## ✨ Features
- 👤 **User**
  - Sign up / Login
  - View list of stores
  - Submit ratings for stores  

- 🏪 **Store Owner**
  - Manage owned stores
  - View ratings & feedback  

- 🔑 **Admin**
  - Manage users (add/list)
  - Manage stores (list all stores with ratings)
  - View system summary (total users, stores, ratings)

---

## ⚙️ Installation & Setup

### 1. Clone the Repository
git clone https://github.com/sanjaypaladiya70/RateMyStore.git
cd RateMyStore

### 2. Setup Backend

cd backend
npm install


Create a .env file inside backend/ with:
PORT=5000
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/ratemystore
JWT_SECRET=your_jwt_secret


Run database migrations (create tables manually or via SQL).
PostgresSQL Query for tables

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  address VARCHAR(400),
  role VARCHAR(10) CHECK (role IN ('ADMIN','USER','OWNER')) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  address VARCHAR(400) NOT NULL,
  owner_id INT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ratings (
  id SERIAL PRIMARY KEY,
  store_id INT REFERENCES stores(id) ON DELETE CASCADE,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(store_id, user_id)  -- one rating per user per store
);


### Start backend:
npm run dev

### 3. Setup Frontend

cd frontend
npm install

Start frontend:
npm start

### 4. Access App

Frontend: http://localhost:3000

Backend API: http://localhost:5000

📂 Project Structure

RateMyStore/
│── backend/         # Express + TypeScript + PostgreSQL
│   ├── src/
│   ├── package.json
│   └── tsconfig.json
│
│── frontend/        # React + Tailwind
│   ├── src/
│   ├── package.json
│   └── tailwind.config.js
│
└── README.md

🛠 Scripts

Backend
npm run dev → start backend in dev mode

Frontend
npm start → start frontend app

👨‍💻 Author
Sanjay Paladiya
