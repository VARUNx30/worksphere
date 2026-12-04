import type { Request, Response } from 'express';
import { registerUser, loginUser, rotateRefreshToken, logoutUser } from "./auth.service.js"
import { prisma } from "../../config/prisma.js"

export const getCurrentUser = async (req: Request, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: {
                id: req.user!.id,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: user,
        });
    } catch (error) {
        console.error("Get current user error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        })
    }
}

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const result = await loginUser(email, password);

        // set refresh token in http-only cookie
        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth",
        });

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                user: result.user,
                accessToken: result.accessToken,
            },
        });

    } catch (error) {
        if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        console.error("Login error: ", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
}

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

export const refresh = async (req: Request, res: Response) => {
    try {
        const oldToken = req.cookies?.refreshToken;

        if (!oldToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token missing"
            });
        }

        const tokens = await rotateRefreshToken(oldToken);

        res.cookie("refreshToken", tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/v1/auth",
        });

        return res.status(200).json({
            success: true,
            message: "Token refreshed successfully",
            accessToken: tokens.accessToken
        });

    } catch (error) {
        console.log("REFRESH TOKEN ERROR:", error);
        
        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/v1/auth"
        });

        return res.status(401).json({
            success: false,
            message: "Invalid or expired refresh token"
        });
    }
}

export const logout = async (req: Request, res: Response) => {
    try {
        const refreshToken = req.cookies?.refreshToken;

        if(refreshToken){
            await logoutUser(refreshToken);
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/api/v1/auth",
        });

        return res.status(200).json({
            message: "Logged out successfully",
        });
    } catch (error) {
        console.error("LOGOUT ERROR: ", error);
        
        return res.status(500).json({
            message: "Logout failed",
        });
    }
};

