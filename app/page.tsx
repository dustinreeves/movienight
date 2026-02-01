import JoinForm from "../components/JoinForm";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h1 className="text-3xl font-semibold">Movie night voting, fast.</h1>
        <p className="mt-2 text-slate-300">
          Create a session, add up to 10 movies, and let your group vote with three vetoes each.
        </p>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <JoinForm />
        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Host a session</h2>
          <p className="mt-2 text-sm text-slate-300">
            Set up the movie list, invite participants, and finalize when voting ends.
          </p>
          <a
            href="/create"
            className="mt-4 inline-flex rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400"
          >
            Create session
          </a>
        </div>
      </div>
    </div>
  );
}
