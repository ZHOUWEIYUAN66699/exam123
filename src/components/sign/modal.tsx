"use client";

import * as React from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { SiGithub, SiGmail, SiGoogle } from "react-icons/si";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { signIn } from "next-auth/react";
import { useAppContext } from "@/contexts/app";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useTranslations } from "next-intl";

export default function SignModal() {
  const t = useTranslations();
  const { showSignModal, setShowSignModal } = useAppContext();

  const [open, setOpen] = React.useState(false);
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (isDesktop) {
    return (
      <Dialog open={showSignModal} onOpenChange={setShowSignModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{t("sign_modal.sign_in_title")}</DialogTitle>
            <DialogDescription>
              {t("sign_modal.sign_in_description")}
            </DialogDescription>
          </DialogHeader>
          <ProfileForm />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={showSignModal} onOpenChange={setShowSignModal}>
      <DrawerContent>
        <DrawerHeader className="text-left">
          <DrawerTitle>{t("sign_modal.sign_in_title")}</DrawerTitle>
          <DrawerDescription>
            {t("sign_modal.sign_in_description")}
          </DrawerDescription>
        </DrawerHeader>
        <ProfileForm className="px-4" />
        <DrawerFooter className="pt-4">
          <DrawerClose asChild>
            <Button variant="outline">{t("sign_modal.cancel_title")}</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

function ProfileForm({ className }: React.ComponentProps<"form">) {
  const t = useTranslations();
  const [showEmailAuth, setShowEmailAuth] = React.useState(false);
  const [authMode, setAuthMode] = React.useState<'login' | 'register'>('login');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [nickname, setNickname] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const { setShowSignModal } = useAppContext();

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
          // 登录成功，关闭模态框
          setShowSignModal(false);

          // 如果需要刷新页面
          if (data.needRefresh) {
            window.location.reload();
          } else {
            // 触发 NextAuth session 更新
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

  if (showEmailAuth) {
    return (
      <div className={cn("grid items-start gap-4", className)}>
        <form onSubmit={handleEmailAuth} className="space-y-4">
          <div className="grid gap-2">
            <Label htmlFor="email">{t("sign_modal.email_title")}</Label>
            <Input
              type="email"
              id="email"
              placeholder="xxx@xxx.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {authMode === 'register' && (
            <div className="grid gap-2">
              <Label htmlFor="nickname">{t("sign_modal.nickname_title") || "昵称 (可选)"}</Label>
              <Input
                type="text"
                id="nickname"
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
              placeholder={authMode === 'register' ? (t("sign_modal.password_placeholder") || "至少8位，包含字母和数字") : t("sign_modal.password_input_placeholder") || "请输入密码"}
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

          <Button type="submit" className="w-full flex items-center gap-2" disabled={loading}>
            <SiGmail className="w-4 h-4" />
            {loading ? (t("sign_modal.processing") || "处理中...") : (authMode === 'login' ? t("sign_modal.email_sign_in") : (t("sign_modal.email_register") || "邮箱注册"))}
          </Button>
        </form>

        <div className="text-center">
          <Button
            variant="link"
            onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            className="text-sm"
          >
            {authMode === 'login' ? (t("sign_modal.no_account") || "没有账户？点击注册") : (t("sign_modal.have_account") || "已有账户？点击登录")}
          </Button>
        </div>

        <div className="text-center">
          <Button
            variant="link"
            onClick={() => setShowEmailAuth(false)}
            className="text-sm"
          >
            ← {t("sign_modal.back_to_other_methods") || "返回其他登录方式"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("grid items-start gap-4", className)}>
      {/* 邮箱登录按钮 */}
      {process.env.NEXT_PUBLIC_AUTH_EMAIL_ENABLED === "true" && (
        <Button
          variant="outline"
          className="w-full flex items-center gap-2"
          onClick={() => setShowEmailAuth(true)}
        >
          <SiGmail className="w-4 h-4" />
          {t("sign_modal.email_sign_in")}
        </Button>
      )}

      {process.env.NEXT_PUBLIC_AUTH_GOOGLE_ENABLED === "true" && (
        <Button
          variant="outline"
          className="w-full flex items-center gap-2"
          onClick={() => {
            signIn("google");
          }}
        >
          <SiGoogle className="w-4 h-4" />
          {t("sign_modal.google_sign_in")}
        </Button>
      )}

      {process.env.NEXT_PUBLIC_AUTH_GITHUB_ENABLED === "true" && (
        <Button
          variant="outline"
          className="w-full flex items-center gap-2"
          onClick={() => {
            signIn("github");
          }}
        >
          <SiGithub className="w-4 h-4" />
          {t("sign_modal.github_sign_in")}
        </Button>
      )}
    </div>
  );
}
