"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="state">
      <h1 role="alert">Unable to load this page</h1>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
