import { Router } from 'express';
import { register } from './auth.controller.js'
import { signUpSchema } from './auth.validate.js'

const router = Router();

router.post("/register", (req, res, next) => {
    const result = signUpSchema.safeParse(req.body);

    if(!result.success){
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: result.error.issues.map((issue) => ({
                field: issue.path.join("."),
                message: issue.message,
            })),
        }); 
    }
    req.body = result.data;
    next();

}, register);

export default router;