import 'dotenv/config';
import app from './app.js';
import connectDB from './config/db.js';

const port = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
      throw new Error('ADMIN_PASSWORD and JWT_SECRET must be set before starting the server.');
    }
    await connectDB();
    app.listen(port, () => console.log(`Server running on port ${port}`));
  } catch (error) {
    console.error(`Server failed to start: ${error.message}`);
    process.exit(1);
  }
};

startServer();
