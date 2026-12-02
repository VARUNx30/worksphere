import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface AccessTokenPayload {
    sub: string;
    iat: number;
    exp: number;
}

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
    try {
        //get authenticate header
        const authHeader = req.headers.authorization;

        //check whether token exist
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        // extract token
        const token = authHeader.slice("Bearer ".length);

        // verify token
        const secret = process.env.JWT_ACCESS_SECRET;

        if (!secret) {
            throw new Error("JWT_ACCESS_SECRET is missing");
        }

        const decoded = jwt.verify(
            token,
            secret,
            { algorithms: ["HS256"] }
        ) as AccessTokenPayload;

        // attach user id to request
        (req as Request & { user: { id: string } }).user = {
            id: decoded.sub,
        };

        // continue to next middleware/controller
        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return res.status(401).json({
                success: false,
                message: "Invalid token expired",
            });
        }
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
                success: false,
                message: "Invalid access token",
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};