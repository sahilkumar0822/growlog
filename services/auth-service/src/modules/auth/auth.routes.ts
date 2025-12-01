import { Router } from 'express';
import * as authController from './auth.controller';
import { 
  registerValidation, 
  loginValidation, 
  refreshTokenValidation 
} from './auth.validation';
import { requireUser } from '../../common/middleware/userContext.middleware';

const router = Router();

// Public routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/refresh', authController.refreshToken);

// Protected routes
router.get('/me', requireUser, authController.getMe); 
router.post('/logout',requireUser, authController.logout);

export { router as authRoutes };