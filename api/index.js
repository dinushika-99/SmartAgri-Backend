import express from 'express';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import cropRouter from '../routes/cropRouter.js';
import UserRouter from '../routes/userRouter.js';
import OfficerRouter from '../routes/officerRouter.js';
import reviewRouter from '../routes/reviewRouter.js';
import faqRouter from '../routes/faqRouter.js';
import ticketRouter from '../routes/ticketRouter.js';
import contactUsRouter from '../routes/contactUsRouter.js';
import addControlPriceRouter from '../routes/ControlPriceRouter.js';
import videoRouter from '../routes/videoRouter.js';
import articleRouter from '../routes/articleRouter.js';
import orderRouter from '../routes/orderRouter.js';
import notificationRouter from '../routes/notificationRouter.js';
import driverRouter from '../routes/driverRouter.js';
import tipRouter from '../routes/tipRouter.js';
import aboutUsRouter from '../routes/aboutUsRouter.js';

dotenv.config();

const app = express();

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ['http://localhost:3000', 'http://localhost:5000'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// MongoDB Connection
const mongoUrl = process.env.MONGO_DB_URI;

if (!mongoUrl) {
  console.error('MONGO_DB_URI is not defined in environment variables');
}

mongoose.connect(mongoUrl, {
  serverSelectionTimeoutMS: 5000,
})
  .then(() => console.log('Database connected'))
  .catch(err => console.error('Database connection error:', err));

app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Routes
app.use('/api/crops', cropRouter);
app.use('/api/users', UserRouter);
app.use('/api/officers', OfficerRouter);
app.use('/api/reviews', reviewRouter);
app.use('/api/faqs', faqRouter);
app.use('/api/tickets', ticketRouter);
app.use('/api/contactUs', contactUsRouter);
app.use('/api/controlprice', addControlPriceRouter);
app.use('/api/videos', videoRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/drivers', driverRouter);
app.use('/api/articles', articleRouter);
app.use('/api/tips', tipRouter);
app.use('/api/aboutus', aboutUsRouter);
app.use('/api/orders', orderRouter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

module.exports = app;
