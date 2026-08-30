"use client";

import { useState, useId } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { registerAction } from "@/app/actions/auth";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthModal({
  isOpen,
  setIsOpen,
}: {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}) {
  const [view, setView] = useState<"login" | "register">("login");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const id = useId();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        toast.error(res.error.replace("Error: ", ""));
      } else {
        toast.success("Đăng nhập thành công!");
        setIsOpen(false);
        router.push("/dashboard");
      }
    } catch (err) {
      toast.error("Đã có lỗi xảy ra. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerAction(null, formData);

    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success("Đăng ký thành công! Vui lòng đợi Admin phê duyệt.");
      setView("login");
    }
    setLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[400px]">
        <div className="flex flex-col items-center gap-2">
          <div
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-gray-200 dark:border-slate-800"
            aria-hidden="true"
          >
            <svg
              className="stroke-gray-800 dark:stroke-slate-300"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 32 32"
              aria-hidden="true"
            >
              <circle cx="16" cy="16" r="12" fill="none" strokeWidth="8" />
            </svg>
          </div>
          <DialogHeader>
            <DialogTitle className="sm:text-center">
              {view === "login" ? "Welcome back" : "Create an account"}
            </DialogTitle>
            <DialogDescription className="sm:text-center">
              {view === "login"
                ? "Enter your credentials to login to your account."
                : "Fill in the details below to join the Law Blog."}
            </DialogDescription>
          </DialogHeader>
        </div>

        {view === "login" ? (
          <form className="space-y-5" onSubmit={handleLogin}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`${id}-email`}>Email</Label>
                <Input name="email" id={`${id}-email`} placeholder="hi@yourcompany.com" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-password`}>Password</Label>
                <Input
                  name="password"
                  id={`${id}-password`}
                  placeholder="Enter your password"
                  type="password"
                  required
                />
              </div>
            </div>
            <div className="flex justify-between gap-2">
              <div className="flex items-center gap-2">
                <Checkbox id={`${id}-remember`} />
                <Label htmlFor={`${id}-remember`} className="font-normal text-gray-500 dark:text-slate-400">
                  Remember me
                </Label>
              </div>
              <button 
                type="button" 
                onClick={() => setView("register")}
                className="text-sm underline hover:no-underline text-gray-900 dark:text-slate-50"
              >
                Sign up instead?
              </button>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        ) : (
          <form className="space-y-5" onSubmit={handleRegister}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={`${id}-name`}>Full Name</Label>
                <Input name="name" id={`${id}-name`} placeholder="John Doe" type="text" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-email-reg`}>Email</Label>
                <Input name="email" id={`${id}-email-reg`} placeholder="hi@yourcompany.com" type="email" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${id}-password-reg`}>Password</Label>
                <Input
                  name="password"
                  id={`${id}-password-reg`}
                  placeholder="Choose a strong password"
                  type="password"
                  minLength={6}
                  required
                />
              </div>
            </div>
            <div className="flex justify-between gap-2">
              <div className="flex items-center gap-2">
              </div>
              <button 
                type="button" 
                onClick={() => setView("login")}
                className="text-sm underline hover:no-underline text-gray-900 dark:text-slate-50"
              >
                Already have an account?
              </button>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Sign up"}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
