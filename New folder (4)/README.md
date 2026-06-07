# AI-Powered Food Delivery Super App

A full-stack, AI-powered food delivery application with advanced features including real-time tracking, Razorpay integration, dynamic recommendations, and an administrative dashboard.

## 🚀 Features

- **User Authentication**: Secure JWT-based authentication with role-based access control (User, Restaurant, Admin, Rider).
- **Real-Time Tracking**: Live order and rider tracking powered by Socket.io and Google Maps integration.
- **Payment Gateway**: Seamless online payments using Razorpay integration.
- **AI Recommendations**: Personalized food and restaurant recommendations based on user history and preferences.
- **Admin & Restaurant Dashboards**: Comprehensive portals for managing menus, inventory, and reviewing analytics with Recharts.
- **Background Jobs**: Redis and BullMQ for reliable email notifications and asynchronous task processing.

## 🛠 Tech Stack

### Frontend
- **React 18** (Vite)
- **Redux Toolkit** (State Management)
- **Tailwind CSS** (Styling)
- **Framer Motion** (Animations)
- **Socket.io-client** (Real-time updates)
- **Recharts** (Data Visualization)
- **Google Maps API**

### Backend
- **Node.js & Express.js**
- **MongoDB** (Mongoose)
- **Redis & BullMQ** (Caching and Background Jobs)
- **Socket.io** (WebSockets)
- **Razorpay** (Payments)
- **Swagger UI** (API Documentation)
- **Jest** (Testing)

## 📦 Installation

### Prerequisites
Make sure you have Node.js, MongoDB, and Redis installed on your local machine.

### 1. Clone the repository
```bash
git clone https://github.com/NancyRose-AI/AI-Powered-Food-Delivery-App.git
cd AI-Powered-Food-Delivery-App
```

### 2. Setup Backend
```bash
cd backend
npm install
npm run setup:env
```
Make sure to fill out the `.env` file with your specific database URIs, Razorpay keys, and JWT secrets.

### 3. Setup Frontend
```bash
cd ../frontend
npm install
cp .env.example .env
```
Fill out the frontend `.env` with your backend URL and Google Maps API key.

## 🚦 Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```

### Start Frontend Server
```bash
cd frontend
npm run dev
```

## 🧪 Testing
The backend uses Jest for unit and integration testing.
```bash
cd backend
npm run test
```

## 📄 API Documentation
Once the backend server is running, the API documentation will be available at:
`http://localhost:5000/api-docs`

## 📄 License
This project is licensed under the MIT License.
