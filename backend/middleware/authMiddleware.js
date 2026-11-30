import User from "../models/User.js";
import jwt from "jsonwebtoken";

export const authenticateToken = async (req, res, next)=>{
    try{
        const authHeader = req.headers["authorization"];
        const token = authHeader && authHeader.split(" ")[1];

        if(!token){
            return res.status(401).json({
                message:"No Token Provided, authorization denied"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if(!user){
            return res.status(401).json({
                message:"Token is not valid, authorization denied"
            });
        }
        req.user = user;
        next();
    }
    catch(error){
        console.error("JWT Authentication Error:", error);
        return res.status(401).json({
            message:"Token is not valid"
        });
    }
}

//middleware to authorise specific roles
export const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message:"User not authenticated"
            });
        }

        const userRole = req.user.role ?? req.user.roll ?? "user";
        if (!roles.includes(userRole)) {
            return res.status(403).json({
                message:"User is not authorized for this action"
            });
        }

        next();
    };
};