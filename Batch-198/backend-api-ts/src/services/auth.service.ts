import jwt from "jsonwebtoken";
import { verifyPassword } from "../helpers/password.helper";
import { createTokens } from "../helpers/token.helper";
import Staff from "../models/staff.model";
import createError from 'http-errors';
import { ENV } from "../config/env";

const buildPayload = (staff: InstanceType<typeof Staff>) => ({
    _id: staff._id,
    name: staff.name,
    email: staff.email,
    role: staff.role // vai trò của user
});

const login = async (email: string, password: string) => {
    if (!email || !password) {
        throw createError(400, "Email and password are required");
    }
    //Step 1: Find staff by email
    const staff = await Staff.findOne({ email }).exec();
    //Dùng chung 1 thông báo để không lộ email nào tồn tại trong hệ thống
    if(!staff){
        throw createError(401, "Invalid email or password");
    }
    //Step 2: Check password
    const isPasswordValid = await verifyPassword(password, staff.password);
    if(!isPasswordValid){
        throw createError(401, "Invalid email or password");
    }
    //Step 3: tài khoản bị khóa
    if(!staff.isActive){
        throw createError(403, "Account is disabled");
    }

    //step 4: trả về accessToken và refreshToken cho client
    return createTokens(buildPayload(staff));
}

const refresh = async (refreshToken: string) => {
    if (!refreshToken) {
        throw createError(400, "Refresh token is required");
    }
    let decoded: jwt.JwtPayload;
    try {
        decoded = jwt.verify(refreshToken, ENV.JWT_SECRET) as jwt.JwtPayload;
    } catch {
        throw createError(401, "Invalid or expired refresh token");
    }
    if (decoded.type !== 'refresh') {
        throw createError(401, "Invalid refresh token");
    }
    //Lấy lại staff từ DB: role có thể đã đổi hoặc tài khoản đã bị khóa/xóa
    const staff = await Staff.findById(decoded._id).exec();
    if (!staff || !staff.isActive) {
        throw createError(401, "Unauthorized");
    }
    return createTokens(buildPayload(staff));
}

const profile = async (staffId: string) => {
    //Step 1: Find staff by id
    const staff = await Staff.findById(staffId);
    if(!staff){
        throw createError(404, "Staff not found");
    }
    //Step 2: Return staff profile without password
    const { password, ...staffProfile } = staff.toObject();
    return staffProfile;
}

export default {
    login,
    refresh,
    profile
}
