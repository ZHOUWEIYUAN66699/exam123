"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SiGithub, SiGoogle, SiGmail } from "react-icons/si";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { signIn } from "next-auth/react";
import { useTranslations } from "next-intl";
import * as React from "react";

export default function SignForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const t = useTranslations();
  const [showEmailAuth, setShowEmailAuth] = React.useState(false);
  const [authMode, setAuthMode] = React.useState<'login' | 'register'>('login');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [nickname, setNickname] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = authMode === 'login'
        ? { email, password }
        : { email, password, nickname };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (data.success) {
        if (authMode === 'login') {
          // 登录成功，跳转到首页
          if (data.needRefresh) {
            window.location.reload();
          } else {
            window.location.href = '/';
          }
        } else {
          // 注册成功，切换到登录模式
          setError('');
          setAuthMode('login');
          setPassword('');
          alert(t('sign_modal.register_success') || '注册成功！请登录您的账户。');
        }
      } else {
        setError(data.error || t('sign_modal.operation_failed') || '操作失败');
      }
    } catch (error) {
      console.error('Auth error:', error);
      setError(t('sign_modal.network_error') || '网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">
            {showEmailAuth
              ? (authMode === 'login' ? t("sign_modal.email_sign_in") : (t("sign_modal.email_register") || "邮箱注册"))
              : t("sign_modal.sign_in_title")
            }
          </CardTitle>
          <CardDescription>
            {showEmailAuth
              ? (authMode === 'login' ? (t("sign_modal.email_sign_in_description") || "使用邮箱和密码登录") : (t("sign_modal.email_register_description") || "创建新账户"))
              : t("sign_modal.sign_in_description")
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            {showEmailAuth ? (
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">{t("sign_modal.email_title")}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {authMode === 'register' && (
                  <div className="grid gap-2">
                    <Label htmlFor="nickname">{t("sign_modal.nickname_title") || "昵称 (可选)"}</Label>
                    <Input
                      id="nickname"
                      type="text"
                      placeholder={t("sign_modal.nickname_placeholder") || "请输入昵称"}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                    />
                  </div>
                )}

                <div className="grid gap-2">
                  <Label htmlFor="password">{t("sign_modal.password_title")}</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder={authMode === 'register' ? (t("sign_modal.password_placeholder") || "至少8位，包含字母和数字") : (t("sign_modal.password_input_placeholder") || "请输入密码")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <div className="text-red-600 text-sm text-center">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (t("sign_modal.processing") || "处理中...") : (authMode === 'login' ? t("sign_modal.sign_in_button") || "登录" : t("sign_modal.register_button") || "注册")}
                </Button>

                <div className="text-center text-sm">
                  <button
                    type="button"
                    onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    className="underline underline-offset-4 hover:text-primary"
                  >
                    {authMode === 'login' ? (t("sign_modal.no_account") || "没有账户？点击注册") : (t("sign_modal.have_account") || "已有账户？点击登录")}
                  </button>
                </div>

                <div className="text-center text-sm">
                  <button
                    type="button"
                    onClick={() => setShowEmailAuth(false)}
                    className="underline underline-offset-4 hover:text-primary"
                  >
                    ← {t("sign_modal.back_to_other_methods") || "返回其他登录方式"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex flex-col gap-4">
                {/* 邮箱登录按钮 */}
                {process.env.NEXT_PUBLIC_AUTH_EMAIL_ENABLED === "true" && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setShowEmailAuth(true)}
                  >
                    <SiGmail className="w-4 h-4" />
                    {t("sign_modal.email_sign_in")}
                  </Button>
                )}

                {process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === "true" && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => signIn("google")}
                  >
                    <SiGoogle className="w-4 h-4" />
                    {t("sign_modal.google_sign_in")}
                  </Button>
                )}
                {process.env.NEXT_PUBLIC_AUTH_GITHUB_ENABLED === "true" && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => signIn("github")}
                  >
                    <SiGithub className="w-4 h-4" />
                    {t("sign_modal.github_sign_in")}
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary  ">
        By clicking continue, you agree to our{" "}
        <a href="/terms-of-service" target="_blank">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="/privacy-policy" target="_blank">
          Privacy Policy
        </a>
        .
      </div>
    </div>
  );
}
