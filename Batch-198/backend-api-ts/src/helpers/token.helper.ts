import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

export type TokenType = 'access' | 'refresh';

/// Tạo token
export const createToken = (payload: object,  expiresIn = '1h') => {
    return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn } as jwt.SignOptions);
};

/// Tạo cặp accessToken (ngắn hạn) và refreshToken (dài hạn)
/// `type` giúp phân biệt: refreshToken không được dùng để gọi API
export const createTokens = (payload: object) => ({
    accessToken: createToken({ ...payload, type: 'access' satisfies TokenType }, '1h'),
    refreshToken: createToken({ ...payload, type: 'refresh' satisfies TokenType }, '30d'),
});

/// Xác thực token
export const verifyToken = (token: string) => {
    try {
        const decoded = jwt.verify(token, ENV.JWT_SECRET);
        return decoded;
    } catch (error) {
        throw new Error('Invalid token');
    }
};
