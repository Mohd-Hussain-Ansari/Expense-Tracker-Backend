import mongoose from "mongoose";
import { ENV } from "./env.js";

const connectDB = async (): Promise<void> => {
    try {
        const conn = await mongoose.connect(ENV.MONGODB_URI);
        console.log("MongoDB connected:", conn.connection.host);
    } catch (err) {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    }
};

export default connectDB;
