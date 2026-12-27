"use client";
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ background: "#0a0a0a", color: "#f5f1eb", padding: "10%" }}>
        <main>
          <h1>VANTÈRE is temporarily unavailable</h1>
          <button onClick={() => location.reload()}>Reload page</button>
        </main>
      </body>
    </html>
  );
}
