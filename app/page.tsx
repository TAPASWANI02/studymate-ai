
"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

const MAX_LENGTH = 12000;

export default function Home() {
  const [notes, setNotes] = useState("");
  const [summary, setSummary] = useState("");
  const [style, setStyle] = useState("Exam Preparation Notes");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateSummary() {
    setError("");
    setSummary("");

    if (!notes.trim()) {
      setError("Please enter your study material first.");
      return;
    }

    if (notes.length > MAX_LENGTH) {
      setError("Your text exceeds the 12,000 character limit.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ notes, style }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to generate summary.");
      }

      if (!response.body) {
        throw new Error("No response received from the server.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const text = decoder.decode(value, { stream: true });
        setSummary((previous) => previous + text);
      }

      const remaining = decoder.decode();
      if (remaining) {
        setSummary((previous) => previous + remaining);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      setError("Unable to copy. Please select and copy the text manually.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="flex items-center justify-between border-b bg-white px-8 py-5">
        <h1 className="text-2xl font-bold text-violet-700">
          ✨ StudyMate AI
        </h1>
        <span className="text-sm text-slate-500">
          Your AI Study Companion
        </span>
      </nav>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-10 text-center">
          <p className="mb-3 font-semibold text-violet-600">
            STUDY SMARTER WITH AI
          </p>

          <h2 className="text-4xl font-bold">
            Turn lengthy notes into
            <span className="text-violet-600"> smart summaries.</span>
          </h2>

          <p className="mt-4 text-slate-500">
            Paste your study material and generate clear,
            structured, exam-friendly notes.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-bold">
              📝 Your Study Material
            </h3>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={MAX_LENGTH}
              disabled={loading}
              placeholder="Paste your lecture notes or textbook content here..."
              className="h-64 w-full resize-none rounded-xl border p-4 outline-none focus:border-violet-500 disabled:bg-slate-100"
            />

            <p className="mt-2 text-right text-sm text-slate-400">
              {notes.length.toLocaleString()} / {MAX_LENGTH.toLocaleString()} characters
            </p>

            <label className="mb-2 mt-4 block font-semibold">
              Summary Style
            </label>

            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl border bg-white p-3 disabled:bg-slate-100"
            >
              <option>Quick Summary</option>
              <option>Detailed Summary</option>
              <option>Bullet Points</option>
              <option>Exam Preparation Notes</option>
            </select>

            <button
              onClick={generateSummary}
              disabled={loading}
              className="mt-6 w-full rounded-xl bg-violet-600 py-3 font-semibold text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Generating..." : "✨ Generate Summary"}
            </button>

            {error && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold">
                📚 Your Summary
              </h3>

              {summary && !loading && (
                <button
                  onClick={copySummary}
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                >
                  Copy
                </button>
              )}
            </div>

            <div className="min-h-[390px] rounded-xl border border-dashed bg-slate-50 p-5">
              {summary ? (
                <div className="whitespace-pre-wrap leading-7">
                 <ReactMarkdown
  components={{
    h1: ({ ...props }) => (
      <h1 className="text-2xl font-bold mt-6 mb-3" {...props} />
    ),
    h2: ({ ...props }) => (
      <h2 className="text-xl font-bold mt-5 mb-2" {...props} />
    ),
    h3: ({ ...props }) => (
      <h3 className="text-lg font-semibold mt-4 mb-2" {...props} />
    ),
    p: ({ ...props }) => (
      <p className="mb-3 leading-7 text-gray-700" {...props} />
    ),
    ul: ({ ...props }) => (
      <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />
    ),
    ol: ({ ...props }) => (
      <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />
    ),
    li: ({ ...props }) => (
      <li className="pl-1" {...props} />
    ),
    strong: ({ ...props }) => (
      <strong className="font-bold text-gray-900" {...props} />
    ),
  }}
>
  {summary}
</ReactMarkdown>
                  {loading && (
                    <span className="ml-1 inline-block animate-pulse">
                      ▍
                    </span>
                  )}
                </div>
              ) : loading ? (
                <div className="flex h-[350px] items-center justify-center text-violet-600">
                  Generating your summary...
                </div>
              ) : (
                <div className="flex h-[350px] flex-col items-center justify-center text-center">
                  <div className="mb-3 text-4xl">💡</div>
                  <p className="font-semibold text-slate-600">
                    Your summary will appear here
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    Add your notes and select a summary style to begin.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="mt-8 text-center text-sm text-slate-400">
          Built with Next.js, React and Google Gemini AI ✨
        </p>
      </section>
    </main>
  );
}
