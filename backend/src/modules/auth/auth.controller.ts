import type { Request, Response } from 'express';
import { registerUser } from "./auth.service.js"

export const register = async (req: Request, res: Response) => {
    try {
        const user = await registerUser(req.body);

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user,
        });
    } catch (error) {
        if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        // Handle database unique constraint race conditions
        if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Email already registered",
            });
        }

        console.log("Registration Error: ", error);

        return res.status(500).json({
            success: false,
            message: "Invalid server error",
        });
    }
}