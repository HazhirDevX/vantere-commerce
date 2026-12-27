"use client";
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ background: "#0a0a0a", color: "#f5f1eb", padding: "10%" }}>
        <main style={{ textAlign: "center", fontFamily: "serif" }}>
          <div
            aria-hidden
            style={{
              background: "#c6a76d",
              mask: "url(/brand/logos/vantere-monogram.svg) center/contain no-repeat",
              width: 64,
              height: 64,
              margin: "auto",
            }}
          />
          <h1>VANTÈRE is temporarily unavailable</h1>
          <button onClick={() => location.reload()}>Reload page</button>
        </main>
      </body>
    </html>
  );
}
