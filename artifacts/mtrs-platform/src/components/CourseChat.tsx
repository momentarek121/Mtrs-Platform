import React, { useState, useEffect, useRef } from "react";
import { Send, MessageCircle, Shield } from "lucide-react";
import { useUserAuth } from "@/lib/user-auth";
import { Link } from "wouter";

const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

interface Message {
  id: number;
  courseId: number;
  userId?: number | null;
  userName: string;
  message: string;
  isAdmin: boolean;
  createdAt: string;
}

interface CourseChatProps {
  courseId: number;
  isEnrolled: boolean;
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleString("ar-EG", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });
}

export function CourseChat({ courseId, isEnrolled }: CourseChatProps) {
  const { user } = useUserAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isEnrolled && !user) return;
    fetch(`${BASE}/api/courses/${courseId}/messages`, { credentials: "include" })
      .then(r => r.json())
      .then((data: Message[]) => { setMessages(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [courseId, isEnrolled, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch(`${BASE}/api/courses/${courseId}/messages`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text.trim() }),
      });
      if (!res.ok) throw new Error("Failed");
      const msg: Message = await res.json();
      setMessages(m => [...m, msg]);
      setText("");
    } catch {
    } finally {
      setSending(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-gray-900 border border-white/15 rounded-2xl p-8 text-center">
        <MessageCircle size={32} className="mx-auto mb-3 text-gray-600" />
        <p className="text-gray-400 mb-4">سجّل دخولك للمشاركة في نقاشات الكورس</p>
        <Link href="/login">
          <button className="bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-colors">
            تسجيل الدخول
          </button>
        </Link>
      </div>
    );
  }

  if (!isEnrolled) {
    return (
      <div className="bg-gray-900 border border-white/15 rounded-2xl p-8 text-center">
        <MessageCircle size={32} className="mx-auto mb-3 text-gray-600" />
        <p className="text-gray-400 text-sm">سجّل في الكورس للوصول إلى مجتمع الطلاب والتواصل مع الكوتش</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-white/15 rounded-2xl overflow-hidden">
      <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
        <MessageCircle size={18} className="text-red-500" />
        <h3 className="font-bold text-white">نقاش الكورس</h3>
        <span className="text-xs text-gray-500">{messages.length} رسالة</span>
      </div>

      <div className="h-80 overflow-y-auto p-4 space-y-3 scroll-smooth">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="w-6 h-6 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-600">
            <MessageCircle size={28} className="mb-2 text-gray-700" />
            <p className="text-sm">لا توجد رسائل بعد — كن أول من يتحدث!</p>
          </div>
        ) : (
          messages.map(msg => {
            const isMe = !msg.isAdmin && msg.userId === user?.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-xs lg:max-w-md ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                  <div className="flex items-center gap-2">
                    {msg.isAdmin && (
                      <div className="flex items-center gap-1 text-xs text-red-400 font-bold">
                        <Shield size={10} />
                        كوتش
                      </div>
                    )}
                    {!isMe && !msg.isAdmin && (
                      <span className="text-xs text-gray-500">{msg.userName}</span>
                    )}
                  </div>
                  <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.isAdmin
                      ? "bg-red-600/20 border border-red-500/30 text-red-100"
                      : isMe
                      ? "bg-white text-gray-900"
                      : "bg-gray-800 text-gray-200"
                  }`}>
                    {msg.message}
                  </div>
                  <span className="text-xs text-gray-600">{formatTime(msg.createdAt)}</span>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-white/10 p-4 flex gap-3">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder="اكتب سؤالك أو تعليقك..."
          className="flex-1 bg-gray-800 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-red-500/50"
          dir="rtl"
        />
        <button
          onClick={send}
          disabled={!text.trim() || sending}
          className="w-10 h-10 bg-red-600 hover:bg-red-700 disabled:opacity-40 rounded-xl flex items-center justify-center transition-colors shrink-0"
        >
          <Send size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
}
