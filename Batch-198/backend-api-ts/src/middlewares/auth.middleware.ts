import jwt, { JwtPayload }  from 'jsonwebtoken'
import { Request, Response, NextFunction } from "express";
import createError from 'http-errors';
import Staff from '../models/staff.model';
import { ENV } from '../config/env';

interface decodedJWT extends JwtPayload {
   _id?: string
   type?: 'access' | 'refresh'
 }

export type Role = 'admin' | 'staff';

// Authentication: xác thực người dùng qua accessToken (Bearer)
// Lỗi xác thực luôn là 401 để FE biết cần refresh token / đăng nhập lại.
export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  //Step 1: check header authorization có tồn tại hay không
  const authHeader = req.headers['authorization'];
  const [scheme, token] = authHeader?.split(' ') ?? [];

  //Nếu không có token, respond with 401 (unauthorized)
  if (scheme !== 'Bearer' || !token) {
    return next(createError(401, 'Unauthorized'));
  }

  //Nếu có thì giải mã token ra để xác thực thông tin
  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET) as decodedJWT;

    //refreshToken không được dùng để gọi API
    if (decoded.type !== 'access') {
      return next(createError(401, 'Invalid token type'));
    }

    //Kiểm tra xem staff có tồn tại trong database hay không
    //Vì có khả năng staff đã bị xóa khỏi database nhưng token vẫn còn hợp lệ
    const staff = await Staff.findById(decoded._id);
    if (!staff || !staff.isActive) {
      return next(createError(401, 'Unauthorized'));
    }

    //Đăng ký biến staff global trong app
    res.locals.staff = staff;
    next();
  } catch (err) {
    // token hết hạn / sai chữ ký
    return next(createError(401, 'Invalid or expired token'));
  }
};

// Authorization: kiểm tra role của staff có được truy cập route hay không
// Phải đặt sau authenticateToken.
export const authorize = (...roles: (Role | Role[])[]) => {
    const allowed = roles.flat();

    return (req: Request, res: Response, next: NextFunction) => {
      const staff = res.locals.staff;

      if (!staff) {
        return next(createError(401, 'Unauthorized'));
      }
      if (allowed.length && !allowed.includes(staff.role)) {
        return next(createError(403, 'Forbidden'));
      }
      next();
    }
}
