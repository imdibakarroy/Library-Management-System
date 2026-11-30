import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    phone:{
        type:String,
        required:true,  
    },
    password:{
        type:String,
        required:true   
    },
    otp: String,
    otpExpiry: Date,
    isVerified: {
        type: Boolean,
        default: false
    },
    department: String,
    stream : String,
    semester : String,
    year : String,
    rollNo: String,
    isProfileComplete: {
        type: Boolean,
        default: false
    },
    role: {
        type: String,
        enum: ["user", "admin"]
    },
    studentId: {
        type: String,
        unique: true,
        sparse: true       
    },
    // Kept to read account roles from records created before the `role` field was added.
    roll:{
        type: String,
        enum:["user","admin"],
    },
},{
    timestamps:true
});

export default mongoose.model("User",userSchema);