"use client";

import Link from "next/link";
import { useRef } from "react";

/** "More information" link that opens a pop-up explaining Retrospective (replaces the fixed early-version box). */
export default function MoreInfo() {
  const dlg = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="infolink" onClick={() => dlg.current?.showModal()} aria-haspopup="dialog">
        <span aria-hidden>ⓘ</span> More information
      </button>
      <dialog ref={dlg} className="infomodal" aria-labelledby="retro-info-title" onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="infomodal-body">
          <div className="row spread">
            <h2 id="retro-info-title">About Retrospective</h2>
            <button type="button" className="btn ghost small" onClick={() => dlg.current?.close()} aria-label="Close">✕</button>
          </div>
          <p><span className="tag">Early version</span></p>
          <p>
            Retrospective only knows what you&rsquo;ve written in Reflections. With few notes, answers will be brief or general; they
            become more personal as your notes build up.
          </p>
          <h3>How it works</h3>
          <ul>
            <li>Ask a question by typing, or tap Speak and say it. Claude searches only your own reflections and drafts an answer in your voice, with links to the days it drew from.</li>
            <li>It uses your own Anthropic account: you pay Anthropic directly, typically a few cents a question. Set it up in <Link href="/settings#retrospective" onClick={() => dlg.current?.close()}>Settings → Retrospective</Link>.</li>
          </ul>
          <h3>Your privacy</h3>
          <p className="small">
            When you ask, your question and the notes it needs go from this device to Anthropic&rsquo;s Claude, under your own account.
            Your key stays on this device. Spoken questions use your browser&rsquo;s built-in speech recognition (for example
            Google&rsquo;s in Chrome, Apple&rsquo;s in Safari). Your questions and answers are saved privately to your ScriptureIQ account,
            and you can delete any of them.
          </p>
          <button type="button" className="btn" onClick={() => dlg.current?.close()}>Got it</button>
        </div>
      </dialog>
    </>
  );
}
