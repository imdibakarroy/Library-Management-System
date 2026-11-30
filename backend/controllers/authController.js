import User from "../models/User.js";
import { generate } from "otp-generator";
import sendOtp from "../utils/sendOTP.js";
import bycrypt from "bcryptjs";
import {v4 as uuidv4} from 'uuid';
import jwt from 'jsonwebtoken';

const getUserRole = (user) => user.role ?? user.roll ?? "user";


//registration of a student step 1 : register user and send otp
export async function registerUser(req, res) {
    try{
        const {name, email , phone,password} = req.body;
        if(!email ) return res.status(400).json({message: "Email is required"});

        const cleanPhone = phone ? phone.toString().replace(/\D/g, '') : "";
        if(cleanPhone.length !== 10){
            return res.status(400).json({message: "Phone number must be 10 digits"});
        }

        const existingUser = await User.findOne({email});
        if(existingUser){
            if(existingUser.isVerified)
                return res.status(400).json({message: "User already exists"});
            await User.deleteOne({email});
        }

        const otp = generate(6, { 
                    upperCaseAlphabets: false, 
                    lowerCaseAlphabets: false, 
                    specialChars: false 
                });
        //to send otp
        try {
            await sendOtp(email, otp);
        }
        catch(emailError){
            console.error("Error sending OTP email:", emailError);
            return res.status(500).json({message: "Failed to send OTP email. Please try again later."});
        }
        const hashedpassword = await bycrypt.hash(password, 10); 
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // OTP valid for 5 minutes
        const studentId = `St-${uuidv4().slice(0, 8).toUpperCase()}`

        const user = await User.create({
            name,
            email, 
            phone: cleanPhone,
            password: hashedpassword,
            role: "user",
            otp, 
            otpExpiry, 
            studentId,
        });
        res.status(201).json({message: "User registered  successfully , Otp send to  to email: ", user});

    }
    catch(error){
        console.error("Error registering user:", error);
        res.status(500).json({message: "Error registering user", error: error.message});
    }
}

//step 2 : verify the otp

export async function verifyOtp(req, res){
    try{
        const {email, otp} = req.body;
        if(!email) return res.status(400).json({message:"email not found"});

        const user = await User.findOne({email});
        if(!user) return res.status(400).json({message:"user not found!"});

        if(user.otp !== otp  || new Date() > new Date(user.otpExpiry)){
            return res.status(400).json({message:"Invalid or expired OTP"}); 
        }
        Object.assign(user, {isVerified: true, otp: null, otpExpiry: null}); 
        await user.save();
        res.status(200).json({message:"OTP verified successfully"});
    } 
    catch(error){
        console.error("Error verifying OTP:", error);
        res.status(500).json({message:"Error verifying OTP", error: error.message});
    }
}

//step 3 : complete Profile

export async function completeProfile(req, res){
    try{
        const { email, department, stream, semester, year, rollNo} = req.body;
        if(!email ) return res.status(400).json({message: "Email is required"}); 

        const user = await User.findOne({email});
        if(!user) return res.status(400).json({message:"user not found!"});
        if(!user.isVerified) return  res.status(400).json({message:"User not Verified!"});

        Object.assign(user, {department, stream, semester, year, rollNo, isProfileComplete: true});
        await user.save();
        res.status(200).json({message:"Profile completed succesfully"});

    }
    catch(error){
        console.error("Error completing profile:", error);
        res.status(500).json({message:"Error completing profile", error: error.message});
    }
}

//Login as a Student
export async function loginUser(req, res){
    try{
        const {email, password} = req.body;
        if(!email || !password) return res.status(400).json({
            success: false,
            message: "Email and password are required"
        });

        const user = await User.findOne({email});
        if(!user)
            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        if(!user.isVerified) return res.status(403).json({
            success: false,
            message: "Please verify your email with OTP before logging in."
        });

        if(!(await bycrypt.compare(password, user.password))){
            return res.status(400).json({
                success: false,
                message: "Invalid Credentials.."
            });
        }

        const role = getUserRole(user);
        const token = jwt.sign({id: user._id, role}, process.env.JWT_SECRET, {expiresIn: '7d'});
        const {password: _, ...userResponse} = user.toObject();

        res.status(200).json({
            success: true,
            token,
            user: { ...userResponse, role }
        });
    }
    catch(error){
        console.error("Error logging in:", error);
        res.status(500).json({
            success: false,
            message: "Error logging in", error: error.message
        });
    }
}

//get current user profile 
export async function getProfile(req, res){
    try{
        const user = await User.findById(req.user.id).select("-password");
        if(!user) return res.status(404).json({message:"User not found"});
        
        
        res.status(200).json({
            success:true,
            user
        })
    }
    catch(error){
        console.error("Error fetching profile:", error);
        res.status(500).json({
            message: "Error fetching profile",error: error.message
        });
    }
}

//Update user profile
export async function updateProfile(req, res) {
  try {
    const { name, email, phone, department, stream, semester, academicYear, rollNumber } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== user.email.toLowerCase()) {
        if (getUserRole(user) === "user") {
          return res.status(400).json({ message: "Students are not allowed to change their email address" });
        }
        if (await User.findOne({ email: normalizedEmail, _id: { $ne: user._id } })) {
          return res.status(400).json({ message: "Email already in use" });
        }
        user.email = normalizedEmail;
      }
    }
    if (phone) {
      const cleanPhone = phone.toString().replace(/\D/g, "");
      if (cleanPhone.length !== 10) {
        return res.status(400).json({ message: "Mobile number must be exactly 10 digits" });
      }
      user.phone = cleanPhone;
    }

    if (name) user.name = name;
    if (department) user.department = department;
    if (stream) user.stream = stream;
    if (semester) user.semester = semester;
    if (academicYear) user.year = academicYear;
    if (rollNumber) user.rollNo = rollNumber;

    await user.save();//updated profile
    res.status(200).json({ success: true, message: "Profile updated successfully", user });
  } 
  catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Error updating profile", error: error.message });
  }
}
//to get all students account (admin only )
export async function getUsers(req, res){
    try{
        const users = await User.find({
            $or: [{ role: "user" }, { role: { $exists: false }, roll: "user" }]
        }).select("-password");
        res.status(200).json({
            success:true,
            users
        })

    }
    catch(error){
        console.error("Error fetching students:", error);
        res.status(500).json({
            message: "Error fetching Students ",error: error.message
        });
    }
}

//for admin registration
export async function registerAdmin(req, res){
    try{
        const {name , email , phone,password} = req.body;
        if(!name || !email || !phone || !password) 
            return res.status(400).json({message: "All fields are required"
        });
        if(await User.findOne({email})) {
            return res.status(400).json({message: "Admin already exists"
            });
        }
        const hashedpassword = await bycrypt.hash(password, 10);
        const user = await User.create({
            name,
            email: email.trim().toLowerCase(),
            phone,
            password:hashedpassword,
            role:"admin",
            isVerified:true
        });  
        const {password: _, ...userResponse} = user.toObject();    
        res.status(201).json({
            success: true,
            message: "Admin registered successfully", 
            user: userResponse
        });   

    }
    catch(error){
        console.error("Error registering admin:", error);
        res.status(500).json({
            message: "Error registering admin", error: error.message
        });
    }
}