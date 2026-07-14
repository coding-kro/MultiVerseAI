import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: 'auth',
    });

    console.log('DB connected');
  } catch (error) {
    console.log('Failed to connect DB: ', error);
    process.exit(1);
  }
};
