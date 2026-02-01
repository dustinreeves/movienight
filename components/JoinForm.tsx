"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function JoinForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setError("Enter a join code.");
      return;
    }
    router.push(`/s/${trimmed}`);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-slate-800 bg-slate-900 p-6">
      <div>
        <label className="text-sm text-slate-300">Join code</label>
        <input
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="mt-2 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-white"
          placeholder="ABC123"
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        className="w-full rounded-md bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400"
      >
        Join session
      </button>
    </form>
  );
}
