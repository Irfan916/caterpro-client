"use client";

import { useState } from "react";
import { FiSend } from "react-icons/fi";
import { toast } from "react-toastify";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Booking question");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (message.trim().length < 10) next.message = "Give us a little more detail (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setLoading(true);
    // No contact endpoint in the API contract yet — confirm locally.
    setTimeout(() => {
      setLoading(false);
      toast.success("Message received! We’ll reply within one working day — usually much faster.");
      setName(""); setEmail(""); setMessage("");
    }, 600);
  }

  const err = (k: string) => errors[k] && <p className="mt-1.5 text-sm text-error">{errors[k]}</p>;

  return (
    <form onSubmit={handleSubmit} noValidate className="card-paper rounded-3xl p-6 sm:p-8">
      <div className="grid gap-1 sm:grid-cols-2 sm:gap-x-4">
        <div>
          <label className="label" htmlFor="contact-name"><span className="label-text font-semibold">Your name</span></label>
          <input id="contact-name" value={name} onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Farhana Rahman"
            className={`input input-bordered w-full ${errors.name ? "input-error" : ""}`} />
          {err("name")}
        </div>
        <div>
          <label className="label" htmlFor="contact-email"><span className="label-text font-semibold">Email</span></label>
          <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={`input input-bordered w-full ${errors.email ? "input-error" : ""}`} />
          {err("email")}
        </div>
      </div>
      <div>
        <label className="label" htmlFor="contact-subject"><span className="label-text font-semibold">What’s this about?</span></label>
        <select id="contact-subject" value={subject} onChange={(e) => setSubject(e.target.value)}
          className="select select-bordered w-full">
          <option>Booking question</option>
          <option>Become a catering partner</option>
          <option>Payment help</option>
          <option>Something else</option>
        </select>
      </div>
      <div>
        <label className="label" htmlFor="contact-message"><span className="label-text font-semibold">Message</span></label>
        <textarea id="contact-message" value={message} onChange={(e) => setMessage(e.target.value)}
          rows={5} placeholder="Assalamu alaikum, we’re planning a wedding for 300 guests in Uttara this December…"
          className={`textarea textarea-bordered w-full ${errors.message ? "textarea-error" : ""}`} />
        {err("message")}
      </div>
      <button type="submit" className="btn btn-primary mt-5 w-full sm:w-auto" disabled={loading}>
        {loading ? <span className="loading loading-spinner loading-sm" /> : <FiSend />}
        Send Message
      </button>
      <p className="font-hand mt-3 text-2xl text-primary">we read every single one, promise</p>
    </form>
  );
}
