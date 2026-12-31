"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { FiMessageCircle, FiSend, FiX } from "react-icons/fi";
import { GiCookingPot } from "react-icons/gi";
import { toast } from "react-toastify";
import { formatBDT } from "@/lib/format";

interface RecommendedPackage {
  _id: string;
  name: string;
  category: string;
  pricePerPerson: number;
  minGuests: number;
  image: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  packages?: RecommendedPackage[];
}

const SUGGESTIONS = [
  "Birthday for 80 guests, budget 40,000 BDT",
  "Wedding menu for 300 guests, kacchi please",
  "Office lunch for 40 people under ৳400 each",
  "Family gathering, 50 guests, something homely",
];

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Assalamu alaikum! Tell me the occasion, how many guests, and your budget — I’ll match you with real packages from our kitchens.",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, open]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || loading) return;
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: history.slice(-10) }),
        signal: AbortSignal.timeout(30000),
      });
      const data = (await response.json().catch(() => null)) as
        | { reply?: string; packages?: RecommendedPackage[]; message?: string }
        | null;
      if (!response.ok || !data?.reply) {
        throw new Error(data?.message || "The assistant could not answer just now.");
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply!, packages: data.packages ?? [] },
      ]);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Something went wrong.";
      toast.error(msg);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `${msg} Meanwhile, you can browse all packages — every price is fixed per person, and you pay after your event.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        className="btn btn-primary fixed bottom-5 right-5 z-50 h-14 rounded-full pl-4 pr-5 shadow-xl"
      >
        {open ? <FiX className="text-xl" /> : <FiMessageCircle className="text-xl" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask CaterPro"}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            aria-label="CaterPro Assistant chat"
            className="card-paper fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl sm:right-5"
          >
            <header className="flex items-center gap-3 bg-primary px-4 py-3.5 text-primary-content">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-accent-content">
                <GiCookingPot className="text-lg" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-lg leading-tight text-primary-content">CaterPro Assistant</p>
                <p className="font-hand text-lg leading-none text-accent">tell me the occasion…</p>
              </div>
              <button
                type="button" onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="btn btn-ghost btn-circle btn-sm ml-auto text-primary-content"
              >
                <FiX />
              </button>
            </header>

            <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-base-100 px-4 py-4">
              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div className="max-w-[88%]">
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "rounded-br-sm bg-primary text-primary-content"
                          : "rounded-bl-sm border border-base-300 bg-white/80"
                      }`}
                    >
                      {m.content}
                    </div>
                    {m.packages && m.packages.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {m.packages.map((p) => (
                          <Link
                            key={p._id}
                            href={`/packages/${p._id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl border border-base-300 bg-white/90 p-2 transition-colors hover:border-primary/50"
                          >
                            <span className="relative size-14 shrink-0 overflow-hidden rounded-lg">
                              <Image src={p.image} alt="" fill sizes="3.5rem" className="object-cover" />
                            </span>
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-bold">{p.name}</span>
                              <span className="block text-xs opacity-70">
                                {p.category} · min {p.minGuests} guests
                              </span>
                              <span className="font-display block text-base text-primary">
                                {formatBDT(p.pricePerPerson)} <span className="font-sans text-xs opacity-70">/ person</span>
                              </span>
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start" aria-label="Assistant is typing">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-base-300 bg-white/80 px-3.5 py-3">
                    {[0, 1, 2].map((d) => (
                      <span
                        key={d}
                        className="size-2 animate-bounce rounded-full bg-primary/70"
                        style={{ animationDelay: `${d * 0.15}s` }}
                      />
                    ))}
                    <span className="font-hand ml-1 text-lg leading-none text-primary">checking the menu…</span>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-base-300 bg-base-100 px-3 pb-3 pt-2.5">
              <div className="mb-2.5 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s} type="button" onClick={() => send(s)} disabled={loading}
                    className="rounded-full border border-dashed border-primary/50 bg-white/60 px-2.5 py-1 text-left text-[11px] font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-content disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => { e.preventDefault(); send(input); }}
                className="flex gap-2"
              >
                <label className="sr-only" htmlFor="assistant-input">Ask the CaterPro Assistant</label>
                <input
                  id="assistant-input" value={input} onChange={(e) => setInput(e.target.value)}
                  placeholder="e.g. Holud for 150 guests…"
                  className="input input-bordered w-full"
                />
                <button type="submit" disabled={loading || !input.trim()} className="btn btn-primary shrink-0" aria-label="Send message">
                  {loading ? <span className="loading loading-spinner loading-sm" /> : <FiSend />}
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
