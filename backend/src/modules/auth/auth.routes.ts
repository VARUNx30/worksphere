import { Router } from 'express';
import { register, login, getCurrentUser, refresh, logout } from './auth.controller.js'
import { signUpSchema, loginSchema } from './auth.validate.js'
import { authenticate } from '../../middleware/authenticate.js'

const router = Router();

router.get("/me", authenticate, getCurrentUser);
router.post("/refresh", refresh);
router.post("/logout", logout);

router.post("/login", (req, res, next) => {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: result.error.issues,
        });
    }

    req.body = result.data;

    next();
}, login);


router.post("/register", (req, res, next) => {
    
    const result = signUpSchema.safeParse(req.body);

    if (!result.success) {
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