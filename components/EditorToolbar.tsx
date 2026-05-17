"use client";

import type { Editor } from "@tiptap/react";

type EditorToolbarProps = {
  editor: Editor | null;
  onFormatApplied: () => void;
};

type ToolbarButtonProps = {
  label: string;
  title: string;
  compact?: boolean;
  isActive?: boolean;
  isDisabled?: boolean;
  onClick: () => void;
};

function ToolbarButton({
  label,
  title,
  compact = false,
  isActive = false,
  isDisabled = false,
  onClick,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={isActive}
      disabled={isDisabled}
      onClick={onClick}
      className={`inline-flex h-9 items-center justify-center rounded-md border text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:cursor-not-allowed disabled:opacity-50 ${
        compact ? "min-w-9 px-2.5" : "px-3.5"
      } ${
        isActive
          ? "border-brand/30 bg-blue-50/80 text-brand"
          : "border-transparent bg-transparent text-slate-600 hover:bg-slate-50 hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
}

export function EditorToolbar({
  editor,
  onFormatApplied,
}: EditorToolbarProps) {
  function runCommand(command: () => boolean) {
    if (command()) {
      onFormatApplied();
    }
  }

  const isDisabled = !editor;

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-line/70 bg-white px-4 py-2.5">
      <ToolbarButton
        label="B"
        title="Bold"
        compact
        isDisabled={isDisabled}
        isActive={editor?.isActive("bold")}
        onClick={() =>
          runCommand(() => editor?.chain().focus().toggleBold().run() ?? false)
        }
      />
      <ToolbarButton
        label="I"
        title="Italic"
        compact
        isDisabled={isDisabled}
        isActive={editor?.isActive("italic")}
        onClick={() =>
          runCommand(() => editor?.chain().focus().toggleItalic().run() ?? false)
        }
      />
      <ToolbarButton
        label="U"
        title="Underline"
        compact
        isDisabled={isDisabled}
        isActive={editor?.isActive("underline")}
        onClick={() =>
          runCommand(
            () => editor?.chain().focus().toggleUnderline().run() ?? false,
          )
        }
      />
      <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
      <ToolbarButton
        label="Heading"
        title="Heading"
        isDisabled={isDisabled}
        isActive={editor?.isActive("heading", { level: 2 })}
        onClick={() =>
          runCommand(
            () =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run() ??
              false,
          )
        }
      />
      <ToolbarButton
        label="Bullets"
        title="Bulleted list"
        isDisabled={isDisabled}
        isActive={editor?.isActive("bulletList")}
        onClick={() =>
          runCommand(
            () => editor?.chain().focus().toggleBulletList().run() ?? false,
          )
        }
      />
      <ToolbarButton
        label="Numbered"
        title="Numbered list"
        isDisabled={isDisabled}
        isActive={editor?.isActive("orderedList")}
        onClick={() =>
          runCommand(
            () => editor?.chain().focus().toggleOrderedList().run() ?? false,
          )
        }
      />
    </div>
  );
}
