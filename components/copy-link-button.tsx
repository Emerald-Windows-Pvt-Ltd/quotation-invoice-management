"use client";

import { useState } from "react";
import { IconCheck, IconLink } from "./icons";

export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this shareable link:", window.location.href);
    }
  }

  return (
    <button type="button" onClick={copyLink} className="btn-secondary">
      {copied ? <IconCheck className="h-4 w-4" /> : <IconLink className="h-4 w-4" />}
      {copied ? "Link copied" : "Copy share link"}
    </button>
  );
}
