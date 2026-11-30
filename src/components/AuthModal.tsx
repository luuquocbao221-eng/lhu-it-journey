"use client";

import React, { useState } from "react";
import { KeyRound, ShieldCheck, X } from "lucide-react";

interface AuthModalProps {
  storageMode: "supabase" | "local";
  onClose: () => void;
  onSuccess: () => Promise<void>;
}

export function AuthModal({ storageMode, onClose, onSuccess }: AuthModalProps) {
  const [pin, setPin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          storageMode === "supabase" ? { email, password } : { pin }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Đăng nhập thất bại.");
        return;
      }
      await onSuccess();
      onClose();
    } catch {
      setError("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <ShieldCheck className="h-5 w-5 text-blue-600" />
            Đăng nhập Chế độ Chủ nhân
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          Mở khóa quyền chỉnh sửa lộ trình, cập nhật GPA/IELTS/HSK, đăng ảnh/video kỷ niệm và xem các bài <strong>Nhật ký riêng tư</strong>.
        </p>

        {storageMode === "supabase" ? (
          <div className="mt-4 space-y-3">
            <label className="block text-xs font-semibold text-slate-700">
              Email Supabase Auth
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-700">
              Mật khẩu
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-900">
              Đang chạy <strong>Local Mode</strong> (chưa gắn Supabase). Mã PIN mặc định là{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-blue-700">
                lhu2026
              </code>{" "}
              (đổi được trong file <code>.env.local</code>).
            </div>
            <label className="block text-xs font-semibold text-slate-700">
              Nhập mã PIN chủ nhân
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="Nhập lhu2026"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 font-mono text-sm"
                />
              </div>
            </label>
          </div>
        )}

        {error && (
          <p className="mt-3 text-xs font-medium text-rose-600">{error}</p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Đang xác thực..." : "Đăng nhập"}
          </button>
        </div>
      </form>
    </div>
  );
}
