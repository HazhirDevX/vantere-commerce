import Link from "next/link";
export default function Missing() {
  return (
    <main className="state">
      <h1>Page not found</h1>
      <Link href="/">Return to VANTÈRE</Link>
    </main>
  );
}
