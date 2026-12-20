import { setDefaultResultOrder } from "node:dns";

setDefaultResultOrder("ipv4first");
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

dotenv.config();

import { connectDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

import authRoutes from './routes/auth.routes.js';
import leadRoutes from './routes/lead.routes.js';
import contactRoutes from './routes/contact.routes.js';
import noteRoutes from './routes/note.routes.js';
import taskRoutes from './routes/task.routes.js';

import aiRoutes from "./routes/ai.routes.js"

import analyticsRoutes from "./routes/analytics.routes.js";
import emailRoutes from "./routes/email.routes.js";


const app = express();

const allowedOrigins =
    process.env.NODE_ENV === "production"
        ? ["https://workbase-ivory.vercel.app"]
        : ["http://localhost:5173", process.env.CLIENT_URL].filter(Boolean);

//middleware
app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);

app.use(express.json({ limit: "1mb" }));

app.use(express.urlencoded({ extended: true }));
// Authentication routes
app.use("/api/auth", authRoutes);

if (process.env.NODE_ENV !== "production") app.use(morgan("dev"));



//routes

//health check route to check if the server is responding properly
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        status: "ok",
        service: "WorkBase API",
    });
});
app.use("/api/auth", authRoutes);
app.use("/api/leads", leadRoutes);

app.use("/api/contacts", contactRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/emails", emailRoutes);

//not found middleware and error handler
app.use(notFound);
app.use(errorHandler);


//boot
const PORT = process.env.PORT || 8000;

const start = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`🚀 AI CRM API running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("❌ Failed to start server:", err.message);
        process.exit(1);
    }
};

start();

export default app;