import { z } from 'zod';

export const signUpSchema = z.object({
    name: z.string().trim().min(2, "Name must be atleast two characters"),
    email: z.string().trim().toLowerCase().pipe(z.email({ error: "Invalid email address" })),
    password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email({ error: "Invalid email address" })),
    password: z.string().min(1, "Password is required"),
});