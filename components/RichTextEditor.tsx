"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import type { JSONContent } from "@tiptap/core";
import { EditorToolbar } from "@/components/EditorToolbar";

type RichTextEditorChange = {
  json: JSONContent;
  text: string;
};

type RichTextEditorProps = {
  initialContent: JSONContent;
  onChange: (change: RichTextEditorChange) => void;
  onFormatApplied: () => void;
};

export function RichTextEditor({
  initialContent,
  onChange,
  onFormatApplied,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
    ],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[46rem] px-6 py-9 text-base leading-8 text-ink focus:outline-none sm:px-12 sm:py-11",
      },
    },
    onUpdate: ({ editor: updatedEditor }) => {
      onChange({
        json: updatedEditor.getJSON(),
        text: updatedEditor.getText(),
      });
    },
  });

  return (
    <div className="rich-text-editor overflow-hidden rounded-md bg-white ring-1 ring-line/60 transition focus-within:ring-2 focus-within:ring-brand/15">
      <EditorToolbar editor={editor} onFormatApplied={onFormatApplied} />
      <EditorContent editor={editor} />
    </div>
  );
}
