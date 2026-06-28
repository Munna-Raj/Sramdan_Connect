import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('\n⚠️  NOTE: Please ensure your IP is whitelisted in MongoDB Atlas!\n');
    console.log('1. Go to https://cloud.mongodb.com/');
    console.log('2. Navigate to your project → Network Access');
    console.log('3. Add your current IP address (or 0.0.0.0/0 for development)');
    console.log('4. Wait a minute for changes to take effect\n');
    // Don't exit process, let server keep running and try again later
  }
};

export default connectDB;
