import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#0b0d12" />
    <title>Choul Now — Welcome</title>
    <style>
      :root {
        color-scheme: dark;
        --ink: #f7f7f2;
        --muted: #aaaeb9;
        --line: rgba(255, 255, 255, 0.12);
        --accent: #c9ff5b;
      }

      * { box-sizing: border-box; }

      body {
        margin: 0;
        min-height: 100vh;
        font-family: Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: var(--ink);
        background:
          radial-gradient(circle at 82% 18%, rgba(201, 255, 91, 0.12), transparent 25rem),
          radial-gradient(circle at 12% 82%, rgba(92, 116, 255, 0.12), transparent 28rem),
          #0b0d12;
      }

      .shell {
        min-height: 100vh;
        display: grid;
        grid-template-rows: auto 1fr auto;
        padding: 28px clamp(20px, 5vw, 72px);
      }

      header, footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: 11px;
        font-weight: 750;
        letter-spacing: -0.02em;
      }

      .brand-mark {
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border: 1px solid var(--line);
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.04);
      }

      .brand-mark::before {
        content: "";
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: var(--accent);
        box-shadow: 0 0 22px rgba(201, 255, 91, 0.75);
      }

      .status {
        display: flex;
        align-items: center;
        gap: 8px;
        color: var(--muted);
        font-size: 13px;
      }

      .status-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--accent);
      }

      main {
        display: grid;
        align-content: center;
        max-width: 1120px;
        width: 100%;
        margin: 0 auto;
        padding: 72px 0;
      }

      .eyebrow {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 22px;
        color: var(--accent);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0.16em;
        text-transform: uppercase;
      }

      .eyebrow::before {
        content: "";
        width: 42px;
        height: 1px;
        background: var(--accent);
      }

      h1 {
        max-width: 920px;
        margin: 0;
        font-size: clamp(64px, 10vw, 132px);
        line-height: 0.86;
        letter-spacing: -0.07em;
      }

      h1 span {
        display: block;
        color: transparent;
        -webkit-text-stroke: 1px rgba(247, 247, 242, 0.58);
      }

      .intro {
        max-width: 520px;
        margin: 34px 0 0;
        color: var(--muted);
        font-size: clamp(17px, 2vw, 21px);
        line-height: 1.55;
      }

      .actions {
        display: flex;
        gap: 12px;
        margin-top: 38px;
      }

      .button {
        min-height: 48px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0 20px;
        border: 1px solid var(--line);
        border-radius: 999px;
        color: var(--ink);
        text-decoration: none;
        font-size: 14px;
        font-weight: 700;
        transition: transform 180ms ease, background 180ms ease;
      }

      .button:hover {
        transform: translateY(-2px);
        background: rgba(255, 255, 255, 0.07);
      }

      .button.primary {
        border-color: var(--accent);
        color: #10130c;
        background: var(--accent);
      }

      .button.primary:hover { background: #d6ff83; }

      footer {
        padding-top: 22px;
        border-top: 1px solid var(--line);
        color: #7d828d;
        font-size: 12px;
      }

      @media (max-width: 600px) {
        .shell { padding: 20px; }
        main { padding: 48px 0; }
        h1 { line-height: 0.92; }
        .status { display: none; }
        .actions { align-items: stretch; flex-direction: column; max-width: 260px; }
        footer { align-items: flex-start; flex-direction: column; gap: 8px; }
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <header>
        <div class="brand">
          <span class="brand-mark" aria-hidden="true"></span>
          Choul Now
        </div>
        <div class="status"><span class="status-dot"></span>System ready</div>
      </header>

      <main>
        <div class="eyebrow">Welcome</div>
        <h1>Your next idea <span>starts now.</span></h1>
        <p class="intro">
          A focused place to build, explore, and turn what is in your head into something real.
        </p>
        <div class="actions">
          <a class="button primary" href="#get-started">Get started</a>
          <a class="button" href="#learn-more">Learn more</a>
        </div>
      </main>

      <footer>
        <span>© ${new Date().getFullYear()} Choul Now</span>
        <span id="get-started">Built for what comes next</span>
        <span id="learn-more"></span>
      </footer>
    </div>
  </body>
</html>`;
  }
}
