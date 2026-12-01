import dns from 'node:dns';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { env } from './config/env.js';
import errorHandler from './middlewares/errorHandler.js';
import brandRoutes from './routes/brandRoutes.js';
import productRoutes from './routes/productRoutes.js';
import userRoutes from './routes/userRoutes.js';


dns.setDefaultResultOrder('ipv4first');
dns.setServers(['8.8.8.8', '8.8.4.4']);


const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/users', userRoutes);


const PORT = env.PORT;


app.get('/', (req, res) => {
  res.send('Server and MongoDB are running successfully!');
});


app.use('/api/brands', brandRoutes);
app.use('/api/products', productRoutes);
app.use(errorHandler);


if (env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log('Server is running on port ' + PORT);
  });


  console.log('MONGO_URI exists:', !!env.MONGO_URI);


  if (env.MONGO_URI) {
    mongoose.connect(env.MONGO_URI)
      .then(() => console.log('Connected to MongoDB Atlas'))
      .catch((err) => console.error('MongoDB connection error:', err.message));
  } else {
    console.log('Error: MONGO_URI is missing in .env file');
  }
}


export default app;