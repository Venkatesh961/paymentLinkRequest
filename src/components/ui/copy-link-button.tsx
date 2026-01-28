"use client";

import { Copy as CopyIcon } from "lucide-react";
import { copyToClipboard } from "@/lib/utils";
import { useState } from "react";

interface CopyLinkButtonProps {
  link: string;
}

export function CopyLinkButton({ link }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <button
      className="flex items-center gap-1 text-xs text-blue-600 hover:underline mt-2"
      onClick={handleCopy}
      title="Copy Payment Link"
      type="button"
    >
      <CopyIcon className="h-4 w-4" /> {copied ? "Copied!" : "Copy Link"}
    </button>
  );
}
