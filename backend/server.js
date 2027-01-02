require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./src/config/db');

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', require('./src/routes/authRoutes'));


app.get('/', (req, res) => {
  res.json({ success: true, message: 'LMS API is running' });
});

app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/resources', require('./src/routes/resourceRoutes'));
app.use('/api/loans', require('./src/routes/loanRoutes'));
app.use('/api/visits', require('./src/routes/visitRoutes'));
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use('/api/docs', require('./src/routes/docsRoutes'));
app.use(require('./src/middleware/errorHandler'));


const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
