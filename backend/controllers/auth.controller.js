import { User } from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { generateToken } from '../utils/generateToken.js';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client();

//Iska kaam h database se mile complete user object mein se sirf required information select karke frontend ko dena
const toClientUser = (user) => ({
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        company: user.company,
        avatar: user.avatar,
        createdAt: user.createdAt,
    });
//user registration controller
export const register = asyncHandler(async (req, res) => {
    const { name, email, password, company, avatar } = req.body;
    if (!name || !email || !password) {
        throw new ApiError(400, "Name, email and password are required");
    }
    //check if user already exists
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
        throw new ApiError(400, "An account with that email already exists");

    }
    //actual user create krke mongodb mein save kr rhe h
    const user = await User.create({name, email, password, company});

    //registration ke baad user ko token ke sath frontend ko response bhej rhe h
    res.status(201).json({
        success: true,
        user: toClientUser(user),
        token: generateToken(user._id),
    });
});

//login controller
export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        throw new ApiError(400, "Email and password are required");
    }
    //check if user exists and password is correct
    //+password isliye likha h taki password bhi select ho jaye kyuki by default password select nahi hota by default select: false hota h
    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if(!user || !(await user.matchPassword(password))) {
        throw new ApiError(401, "Invalid email or password");
    }

    res.status(200).json({
        success: true,
        user: toClientUser(user),
        token: generateToken(user._id),
    });
});

export const googleLogin = asyncHandler(async (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
        throw new ApiError(
            503,
            "Google Sign-In is not configured. Set GOOGLE_CLIENT_ID on the backend."
        );
    }

    const { credential } = req.body;
    if (typeof credential !== "string" || !credential) {
        throw new ApiError(400, "A Google credential is required");
    }

    let payload;
    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: clientId,
        });
        payload = ticket.getPayload();
    } catch (error) {
        if (error?.response || error?.name === "GaxiosError") {
            throw error;
        }
        throw new ApiError(401, "Google credential is invalid or expired");
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
        throw new ApiError(401, "Google account must have a verified email");
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ googleId: payload.sub });

    if (!user) {
        user = await User.findOne({ email }).select("+password");

        if (user) {
            if (user.googleId && user.googleId !== payload.sub) {
                throw new ApiError(
                    409,
                    "This email is already linked to a different Google account"
                );
            }

            user.googleId = payload.sub;
            if (!user.authProviders.includes("google")) {
                user.authProviders.push("google");
            }
            if (!user.avatar && payload.picture) {
                user.avatar = payload.picture;
            }

            try {
                await user.save();
            } catch (error) {
                if (error.code === 11000) {
                    throw new ApiError(
                        409,
                        "This Google account is already linked to another WorkBase account"
                    );
                }
                throw error;
            }
        } else {
            try {
                user = await User.create({
                    name: payload.name || email.split("@")[0],
                    email,
                    googleId: payload.sub,
                    authProviders: ["google"],
                    avatar: payload.picture || "",
                });
            } catch (error) {
                if (error.code === 11000) {
                    throw new ApiError(
                        409,
                        "An account with this email or Google identity already exists"
                    );
                }
                throw error;
            }
        }
    }

    res.status(200).json({
        success: true,
        user: toClientUser(user),
        token: generateToken(user._id),
    });
});

//Iska purpose hai currently logged-in user ki details frontend ko dena
export const getMe = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        user: toClientUser(req.user)
    });
});
//to update user profile details
export const updateProfile = asyncHandler(async (req, res) => {
    const { name, email, password, company, avatar } = req.body;
    const user = req.user;
    if (name !== undefined) user.name = name;
    if (avatar !== undefined) user.avatar = avatar;
    if (company !== undefined) user.company = company;
    if (password) {
        user.password = password;
        if (!user.authProviders.includes("password")) {
            user.authProviders.push("password");
        }
    }
    //database mein user update krke save kr rhe h
    await user.save();
    //send response to frontend
    res.json({
        success: true,
        user: toClientUser(user),
        token: generateToken(user._id),
    });
});

/*1. User profile update request bhejta hai — Frontend API service
2. Request route par aati hai — auth.routes.js
3. Authentication middleware JWT verify karta hai — auth.middleware.js
4. Middleware database se logged-in user find karta hai — User.model.js
5. req.user mein user details attach hoti hain — auth.middleware.js
6. updateProfile user ki fields update karta hai — auth.controller.js
7. Updated user data database mein save hota hai — User.model.js
8. Updated user details aur JWT token frontend ko return hota hai — auth.controller.js */