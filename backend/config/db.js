import mongoose from "mongoose";

export const connectDB = async () => {
    mongoose.connect("mongodb+srv://dibakarroycoin_db_user:kcI1jKbrM8dXVt9P@cluster0.w08sv4i.mongodb.net/LibraryManagement")
        .then(() => {
            console.log("MongoDB connected successfully");
        })
        .catch((err) => {
            console.error("Error connecting to MongoDB:", err);
        });
}