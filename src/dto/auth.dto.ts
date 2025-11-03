import { z } from "zod";

export const registerDto = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
});

export const loginDto = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});
