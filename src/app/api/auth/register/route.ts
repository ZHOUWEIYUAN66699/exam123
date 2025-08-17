import { NextRequest, NextResponse } from "next/server";
import { findUserByEmailAndProvider, createEmailUser } from "@/models/user";
import { hashPassword, validatePassword, validateEmail } from "@/lib/password";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, nickname } = body;

    // 验证输入
    if (!email || !password) {
      return NextResponse.json({
        success: false,
        error: "邮箱和密码不能为空"
      }, { status: 400 });
    }

    // 验证邮箱格式
    if (!validateEmail(email)) {
      return NextResponse.json({
        success: false,
        error: "邮箱格式不正确"
      }, { status: 400 });
    }

    // 验证密码强度
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return NextResponse.json({
        success: false,
        error: passwordValidation.message
      }, { status: 400 });
    }

    // 检查用户是否已存在
    const existingUser = await findUserByEmailAndProvider(email, 'email');
    if (existingUser) {
      return NextResponse.json({
        success: false,
        error: "该邮箱已被注册"
      }, { status: 409 });
    }

    // 哈希密码
    const password_hash = await hashPassword(password);

    // 创建用户
    const newUser = await createEmailUser(email, password_hash, nickname);

    if (!newUser) {
      return NextResponse.json({
        success: false,
        error: "用户创建失败"
      }, { status: 500 });
    }

    // 返回用户信息（不包含密码哈希）
    const { password_hash: _, ...userWithoutPassword } = newUser;

    return NextResponse.json({
      success: true,
      message: "注册成功",
      data: {
        user: userWithoutPassword
      }
    });

  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({
      success: false,
      error: "注册失败，请稍后重试"
    }, { status: 500 });
  }
}
