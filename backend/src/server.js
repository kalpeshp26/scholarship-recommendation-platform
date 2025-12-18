require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Scholarship Recommendation Platform API',
    status: 'running'
  });
});

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/profile', require('./routes/profileRoutes'));
app.use('/api/opportunities', require('./routes/opportunityRoutes'));
app.use('/api/recommendations', require('./routes/recommendationRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/app-feedback', require('./routes/appFeedbackRoutes'));
app.use('/api/sources', require('./routes/sourceRoutes'));
app.use('/api/chatbot', require('./routes/chatbotRoutes'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Try these URLs:`);
  console.log(`  - http://localhost:${PORT}`);
  console.log(`  - http://127.0.0.1:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Please close the other application or change the port in .env file`);
  } else {
    console.error('Server error:', err);
  }
});