import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { randomUUID } from 'crypto';

export const generateAccessToken = (userId: string) => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET is missing");
    }

    return jwt.sign(
        { sub: userId },
        secret,
        { expiresIn: "15m" }
    );
};

export const generateRefreshToken = (userId: string) => {
    const secret = process.env.JWT_REFRESH_SECRET;

    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is missing");
    }

    return jwt.sign(
        {
            sub: userId,
            jti: randomUUID(),
        },
        secret,
        { expiresIn: "7d" }
    );
};

export const hashToken = (token: string) => {
    return crypto.createHash("sha256").update(token).digest("hex");
};
