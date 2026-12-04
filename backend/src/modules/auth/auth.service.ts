import bcrypt from 'bcrypt';
import { prisma } from "../../config/prisma.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, hashToken } from "../../utils/token.js"

export const rotateRefreshToken = async (oldToken: string) => {
    //verify refresh token
    const payload = verifyRefreshToken(oldToken);

    const userId = payload.sub;
    if (!userId) throw new Error("INVALID_REFRESH_TOKEN");

    // hash token
    const oldTokenHash = hashToken(oldToken);

    // generate new tokens
    const newAccessToken = generateAccessToken(userId);
    const newRefreshToken = generateRefreshToken(userId);
    const newHashToken = hashToken(newRefreshToken);

    // rotate tokens using transaction
    await prisma.$transaction(async (tx) => {

        const existingToken = await tx.refreshToken.findUnique({
            where: {
                tokenHash: oldTokenHash
            }
        });

        if (!existingToken) {
            throw new Error("INVALID_REFRESH_TOKEN");
        }

        if (existingToken.revokedAt) {
            throw new Error("REFRESH_TOKEN_REUSED");
        }

        if (existingToken.expiresAt <= new Date()) {
            throw new Error("REFRESH_TOKEN_EXPIRED");
        }

        if (existingToken.userId !== String(userId)) {
            throw new Error("INVALID_REFRESH_TOKEN");
        }

        // revoke old token
        const revoked = await tx.refreshToken.updateMany({
            where: {
                id: existingToken.id,
                revokedAt: null,
                expiresAt: { gt: new Date() }
            },
            data: {
                revokedAt: new Date(),
            },
        });

        if (revoked.count !== 1) {
            throw new Error("REFRESH_TOKEN_REUSED");
        }

        // store new refresh token
        await tx.refreshToken.create({
            data: {
                tokenHash: newHashToken,
                userId: userId,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            }
        });
    });

    return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
    };
};

export const loginUser = async (email: string, password: string) => {
    // find user
    const user = await prisma.user.findUnique({
        where: { email },
    });

    if (!user) {
        throw new Error("INVALID_CREDENTIALS");
    }

    // compare password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
        throw new Error("INVALID_CREDENTIALS");
    }

    // generate token
    const accessToken = generateAccessToken(user.id);

    const refreshToken = generateRefreshToken(user.id);

    // hash refresh token
    const tokenHash = hashToken(refreshToken);

    // expiration
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    // store refresh token in DB
    await prisma.refreshToken.create({
        data: {
            tokenHash,
            userId: user.id,
            expiresAt,
        },
    });

    return {
        accessToken,
        refreshToken,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
    };
};


//register
interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export const registerUser = async (data: RegisterInput) => {
    //checking if user already exist
    const existingUser = await prisma.user.findUnique({
        where: {
            email: data.email,
        },
    });

    if (existingUser) {
        throw new Error("EMAIL_ALREADY_EXISTS");
    }

    //hash password
    const hashedPassword = await bcrypt.hash(data.password, 12);

    //create user in pgsql
    const user = await prisma.user.create({
        data: {
            name: data.name,
            email: data.email,
            passwordHash: hashedPassword,
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
        },
    });

    return user;
};

export const logoutUser = async (refreshToken: string) => {
    const tokenHash = hashToken(refreshToken);

    await prisma.refreshToken.updateMany({
        where: {
            tokenHash,
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
        },
    });

    return { message: "Logged out successfully" };
};