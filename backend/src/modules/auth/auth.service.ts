import bcrypt from 'bcrypt';
import { prisma } from "../../config/prisma.js";
import { generateAccessToken, generateRefreshToken, hashToken } from "../../utils/token.js"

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