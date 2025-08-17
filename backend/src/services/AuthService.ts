
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../repositories/UserRepository';
import { CreateUserRequest, LoginRequest, UpdateUserRequest, User } from '../types';

export class AuthService {
  private static readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private static readonly JWT_EXPIRES_IN = '24h';

  static async register(userData: CreateUserRequest): Promise<{ user: User; token: string }> {
    // Check if user already exists
    const existingUser = await UserRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const existingUsername = await UserRepository.findByUsername(userData.username);
    if (existingUsername) {
      throw new Error('Username already taken');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

    // Create user
    const user = await UserRepository.create({
      ...userData,
      password: hashedPassword
    });

    // Generate JWT token
    const token = this.generateToken(user);

    return { user, token };
  }

  static async login(loginData: LoginRequest): Promise<{ user: User; token: string }> {
    // Find user by email
    const user = await UserRepository.findByEmail(loginData.email);
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(loginData.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Generate JWT token
    const token = this.generateToken(user);

    return { user, token };
  }

  static async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<boolean> {
    // Get user
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    return await UserRepository.updatePassword(userId, hashedNewPassword);
  }

  static async updateProfile(userId: number, profileData: UpdateUserRequest): Promise<User> {
    const user = await UserRepository.update(userId, profileData);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  static async getProfile(userId: number): Promise<User> {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  static verifyToken(token: string): { userId: number; role: string } {
    try {
      const decoded = jwt.verify(token, this.JWT_SECRET) as { userId: number; role: string };
      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  private static generateToken(user: User): string {
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.JWT_SECRET, { expiresIn: this.JWT_EXPIRES_IN });
  }
}
