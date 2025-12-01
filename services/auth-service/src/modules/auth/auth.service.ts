import bcrypt from 'bcryptjs';
import { UserModel, IUserDocument } from '../user/user.model';
import * as jwtService from '../../common/services/jwt.service';
import { Logger } from '../../common/utils/logger';
import { 
  AuthenticationError, 
  ConflictError, 
  NotFoundError,
  getErrorMessage 
} from '../../common/types/errors';

const logger = new Logger('AuthService');

export interface RegisterDTO {
  email: string;
  username: string;
  name: string;
  password: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: Partial<IUserDocument>;
  tokens: AuthTokens;
}

const generateTokens = async (user: IUserDocument): Promise<AuthTokens> => {
  const accessToken = jwtService.generateAccessToken({
    userId: user._id.toString(),
    email: user.email,
    username: user.username,
    name: user.name
  });

  const refreshToken = await jwtService.generateRefreshToken({
    userId: user._id.toString()
  });

  return { accessToken, refreshToken };
};

export const register = async (dto: RegisterDTO): Promise<AuthResponse> => {
  const { email, username, name, password } = dto;

  try {
    // Check for existing user
    const existingUser = await UserModel.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictError('Email already registered');
      }
      if (existingUser.username === username) {
        throw new ConflictError('Username already taken');
      }
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await UserModel.create({
      email,
      username,
      name,
      passwordHash,
      publicProfile: {
        enabled: true,
        displayName: name
      }
    });

    // Generate tokens
    const tokens = await generateTokens(user);

    logger.info('User registered successfully', { 
      userId: user._id.toString(), 
      email 
    });

    return {
      user,
      tokens
    };
  } catch (error) {
    if (error instanceof ConflictError) {
      throw error;
    }
    logger.error('Registration failed', { 
      email, 
      error: getErrorMessage(error) 
    });
    throw new Error('Registration failed');
  }
};

export const login = async (dto: LoginDTO): Promise<AuthResponse> => {
  const { email, password } = dto;

  try {
    // Find user with password hash
    const user = await UserModel.findOne({ email }).select('+passwordHash');
    
    if (!user) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    
    if (!isPasswordValid) {
      throw new AuthenticationError('Invalid email or password');
    }

    // Generate tokens
    const tokens = await generateTokens(user);

    logger.info('User logged in successfully', { 
      userId: user._id.toString(), 
      email 
    });

    return {
      user,
      tokens
    };
  } catch (error) {
    if (error instanceof AuthenticationError) {
      throw error;
    }
    logger.error('Login failed', { 
      email, 
      error: getErrorMessage(error) 
    });
    throw new Error('Login failed');
  }
};

export const refreshAccessToken = async (refreshToken: string): Promise<{ accessToken: string }> => {
  try {
    // Verify refresh token
    const decoded = jwtService.verifyToken<{ userId: string }>(refreshToken);
    
    // Validate token against Redis store
    const isValid = await jwtService.isRefreshTokenValid(
      decoded.userId, 
      refreshToken
    );

    if (!isValid) {
      throw new AuthenticationError('Invalid or expired refresh token');
    }

    // Find user
    const user = await UserModel.findById(decoded.userId);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Generate new access token
    const accessToken = jwtService.generateAccessToken({
      userId: user._id.toString(),
      email: user.email,
      username: user.username,
      name: user.name
    });

    logger.debug('Access token refreshed', { userId: user._id.toString() });

    return { accessToken };
  } catch (error) {
    if (error instanceof AuthenticationError || error instanceof NotFoundError) {
      throw error;
    }
    logger.warn('Token refresh failed', { error: getErrorMessage(error) });
    throw new AuthenticationError('Failed to refresh token');
  }
};

export const logout = async (userId: string): Promise<void> => {
  try {
    await jwtService.revokeRefreshToken(userId);
    logger.info('User logged out', { userId });
  } catch (error) {
    logger.error('Logout failed', { 
      userId, 
      error: getErrorMessage(error) 
    });
    throw new Error('Logout failed');
  }
};

export const getCurrentUser = async (userId: string): Promise<Partial<IUserDocument>> => {
  try {
    const user = await UserModel.findById(userId);
    
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }
    logger.error('Failed to get current user', { 
      userId, 
      error: getErrorMessage(error) 
    });
    throw new Error('Failed to retrieve user');
  }
};