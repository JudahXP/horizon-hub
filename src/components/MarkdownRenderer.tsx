"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-[#F97316] prose-code:font-mono prose-code:text-[#F59E0B] prose-pre:bg-[#0D0F12] prose-pre:border prose-pre:border-[#272B36] prose-pre:rounded-xl prose-blockquote:border-l-[#F97316]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          a: ({ href, children }) => {
            if (href && (href.includes("youtube.com/watch") || href.includes("youtu.be/"))) {
              const idMatch = href.match(/(?:v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
              if (idMatch?.[1]) {
                return (
                  <div className="my-4 aspect-video rounded-xl overflow-hidden border border-[#272B36]">
                    <iframe
                      src={`https://www.youtube.com/embed/${idMatch[1]}`}
                      className="w-full h-full"
                      allowFullScreen
                      title="Embedded video"
                    />
                  </div>
                );
              }
            }
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#F97316] hover:underline">
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
