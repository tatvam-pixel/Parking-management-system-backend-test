import cors from 'cors';
import express from 'express';
import parkingRoutes from './routes/parkingRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const app = express();
const allowedOrigins = [process.env.CLIENT_URL, 'http://localhost:5173'].filter(Boolean);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ success: true, data: { message: 'Parking API is running.' } }));
app.use('/api/slots', slotRoutes);
app.use('/api/parking', parkingRoutes);
app.use('/api/stats', statsRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
