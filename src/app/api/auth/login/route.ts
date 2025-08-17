import { NextRequest, NextResponse } from "next/server";
import { findUserByEmailAndProvider } from "@/models/user";
import { verifyPassword, validateEmail } from "@/lib/password";
import { signJWT } from "@/auth/jwt";
import { signIn } from "@/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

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

    // 查找用户
    const user = await findUserByEmailAndProvider(email, 'email');
    if (!user) {
      return NextResponse.json({
        success: false,
        error: "邮箱或密码错误"
      }, { status: 401 });
    }

    // 验证密码
    if (!user.password_hash) {
      return NextResponse.json({
        success: false,
        error: "该账户未设置密码，请使用其他登录方式"
      }, { status: 401 });
    }

    const isPasswordValid = await verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return NextResponse.json({
        success: false,
        error: "邮箱或密码错误"
      }, { status: 401 });
    }

    // 使用 NextAuth 的 signIn 来创建会话
    try {
      const result = await signIn("credentials", {
        email: email,
        password: password,
        redirect: false,
      });

      if (result?.error) {
        return NextResponse.json({
          success: false,
          error: "登录失败"
        }, { status: 401 });
      }

      // 生成 JWT token（用于 API 调用）
      const token = await signJWT({
        uuid: user.uuid,
        email: user.email,
        nickname: user.nickname
      });

      // 返回用户信息和 token（不包含密码哈希）
      const { password_hash: _, ...userWithoutPassword } = user;

      const response = NextResponse.json({
        success: true,
        message: "登录成功",
        data: {
          user: userWithoutPassword,
          token
        }
      });

      return response;
    } catch (authError) {
      console.error("NextAuth signIn error:", authError);

      // 如果 NextAuth 失败，仍然返回成功但提示需要刷新页面
      const token = await signJWT({
        uuid: user.uuid,
        email: user.email,
        nickname: user.nickname
      });

      const { password_hash: _, ...userWithoutPassword } = user;

      return NextResponse.json({
        success: true,
        message: "登录成功，请刷新页面",
        data: {
          user: userWithoutPassword,
          token
        },
        needRefresh: true
      });
    }

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({
      success: false,
      error: "登录失败，请稍后重试"
    }, { status: 500 });
  }
}
