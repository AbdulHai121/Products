import express, { Express } from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import productRoutes from './routes/productRoutes';

dotenv.config();

const app: Express = express();
app.use(bodyParser.json());

// Routes
app.use('/api', productRoutes);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});