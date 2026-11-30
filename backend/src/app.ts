import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import { success } from 'zod';

const app = express();

//security middleware
app.use(helmet());

//CORS configuration
app.use(
    cors({
        origin:process.env.CLIENT_URL,
        credentials:true
    })
)

//parse JSON request body
app.use(express.json());

//parse cookies
app.use(cookieParser());

//health check
app.get("/api/v1/health", (req, res) => {
    res.status(200).json({
        success:true,
        message: "Worksphere API is running"
    });
});

export default app;