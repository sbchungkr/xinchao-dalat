import { useEditor, EditorContent, Extension, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import FontFamily from "@tiptap/extension-font-family";
import LinkExtension from "@tiptap/extension-link";
import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Heading1,
  Heading2,
  ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Loader2,
  MapPin,
  MoreHorizontal,
  Palette,
  Pilcrow,
  Redo,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const FontSize = Extension.create({
  name: "fontSize",
  addOptions() {
    return {
      types: ["textStyle"],
    };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize?.replace(/['"]+/g, ""),
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
  addCommands() {
    return {
      setFontSize:
        (fontSize: string) =>
        ({ chain }: any) =>
          chain().setMark("textStyle", { fontSize }).run(),
      unsetFontSize:
        () =>
        ({ chain }: any) =>
          chain().setMark("textStyle", { fontSize: null }).removeEmptyTextStyle().run(),
    };
  },
});

interface TipTapEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
  isAdmin?: boolean;
}

const colors = [
  "#1D1D1F",
  "#6E6E73",
  "#FF3B30",
  "#FF9500",
  "#34C759",
  "#00BCD4",
  "#007AFF",
  "#8E8E93",
];

const googleMapPattern = /(https?:\/\/(?:www\.)?(?:google\.[^\s<]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)[^\s<]*)/i;

function isGoogleMapUrl(value: string) {
  return googleMapPattern.test(value.trim());
}

function normalizeUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function insertMapCard(editor: Editor, url: string) {
  const safeUrl = escapeHtml(url);
  editor
    .chain()
    .focus()
    .insertContent(
      `<p><a href="${safeUrl}" class="editor-map-card" target="_blank" rel="noopener noreferrer">구글맵 위치 보기</a></p><p></p>`,
    )
    .run();
}

function ToolbarButton({
  active,
  children,
  disabled,
  label,
  onClick,
  primary,
}: {
  active?: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  label: string;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={[
        "h-10 min-w-10 rounded-full border-0 px-3 text-[13px] font-semibold transition",
        "inline-flex items-center justify-center gap-1.5 disabled:opacity-40",
        active
          ? "bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-[#111214]"
          : "bg-[#F5F5F7] text-[#1D1D1F] hover:bg-[#E8E8ED] dark:bg-[#2C2C2E] dark:text-[#F5F5F7] dark:hover:bg-[#3A3A3C]",
        primary ? "bg-[#00BCD4] text-white hover:bg-[#00ACC1] dark:bg-[#00BCD4] dark:text-white" : "",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function TipTapEditor({ content, onChange, placeholder, isAdmin = false }: TipTapEditorProps) {
  const { toast } = useToast();
  const [imageUrl, setImageUrl] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [, forceUpdate] = useState({});
  const isInitialized = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        hardBreak: {
          keepMarks: true,
        },
      }),
      Underline,
      TextStyle,
      Color,
      FontFamily,
      FontSize,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Image.configure({
        inline: false,
        allowBase64: true,
        HTMLAttributes: {
          class: "editor-image",
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          class: "editor-link",
        },
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onSelectionUpdate: () => forceUpdate({}),
    onTransaction: () => forceUpdate({}),
    editorProps: {
      attributes: {
        class:
          "prose prose-base dark:prose-invert max-w-none min-h-[280px] focus:outline-none text-[17px] leading-7",
        style: 'font-family: "Pretendard", "Noto Sans KR", sans-serif;',
      },
      handlePaste(_view, event) {
        const pastedText = event.clipboardData?.getData("text/plain") || "";
        const match = pastedText.match(googleMapPattern);
        if (match && editor) {
          event.preventDefault();
          insertMapCard(editor, match[0]);
          return true;
        }
        return false;
      },
    },
  });

  useEffect(() => {
    if (editor && !isInitialized.current && !content) {
      editor.chain().focus().setFontFamily("Pretendard").run();
      (editor.commands as any).setFontSize("17px");
      isInitialized.current = true;
    }
  }, [editor, content]);

  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  const addImageFromUrl = useCallback(() => {
    if (!editor) return;
    const url = normalizeUrl(imageUrl);
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
    setImageUrl("");
  }, [editor, imageUrl]);

  const addLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href || "";
    const input = window.prompt("연결할 링크를 입력하세요", previousUrl);
    if (input === null) return;
    const url = normalizeUrl(input);
    if (!url) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  const addMapLink = useCallback(() => {
    if (!editor) return;
    const input = window.prompt("구글맵 링크를 붙여넣으세요");
    if (!input) return;
    const url = normalizeUrl(input);
    if (!isGoogleMapUrl(url)) {
      toast({ title: "구글맵 링크를 입력해주세요", variant: "destructive" });
      return;
    }
    insertMapCard(editor, url);
  }, [editor, toast]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editor) return;

    setIsUploading(true);

    try {
      for (const file of Array.from(files)) {
        const requestRes = await fetch("/api/uploads/request-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            name: file.name,
            size: file.size,
            contentType: file.type,
          }),
        });

        if (!requestRes.ok) {
          throw new Error("Failed to get upload URL");
        }

        const { uploadURL, objectPath } = await requestRes.json();

        const uploadRes = await fetch(uploadURL, {
          method: "PUT",
          body: file,
          headers: {
            "Content-Type": file.type,
          },
        });

        if (!uploadRes.ok) {
          throw new Error("Failed to upload file");
        }

        editor.chain().focus().setImage({ src: objectPath }).run();
      }

      toast({ title: "사진이 추가되었습니다" });
    } catch (error) {
      console.error("Upload error:", error);
      toast({ title: "사진 업로드에 실패했습니다", variant: "destructive" });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (!editor) return null;

  const uploadButton = (
    <ToolbarButton
      label="사진 추가"
      onClick={() => fileInputRef.current?.click()}
      disabled={isUploading}
      primary
    >
      {isUploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImageIcon className="h-5 w-5" />}
      <span>사진</span>
    </ToolbarButton>
  );

  const coreButtons = (
    <>
      <ToolbarButton
        label="본문"
        active={editor.isActive("paragraph")}
        onClick={() => editor.chain().focus().setParagraph().run()}
      >
        <Pilcrow className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="큰 제목"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading1 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="작은 제목"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="굵게"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="글머리 목록"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="번호 목록"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="h-4 w-4" />
      </ToolbarButton>
      {uploadButton}
      <ToolbarButton label="링크" active={editor.isActive("link")} onClick={addLink}>
        <LinkIcon className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton label="지도" onClick={addMapLink}>
        <MapPin className="h-4 w-4" />
        <span>지도</span>
      </ToolbarButton>
    </>
  );

  const advancedToolbar = (
    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-[18px] bg-[#F5F5F7] p-2 dark:bg-[#2C2C2E]">
      <ToolbarButton
        label="기울임"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="밑줄"
        active={editor.isActive("underline")}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="취소선"
        active={editor.isActive("strike")}
        onClick={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="왼쪽 정렬"
        active={editor.isActive({ textAlign: "left" })}
        onClick={() => editor.chain().focus().setTextAlign("left").run()}
      >
        <AlignLeft className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="가운데 정렬"
        active={editor.isActive({ textAlign: "center" })}
        onClick={() => editor.chain().focus().setTextAlign("center").run()}
      >
        <AlignCenter className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="오른쪽 정렬"
        active={editor.isActive({ textAlign: "right" })}
        onClick={() => editor.chain().focus().setTextAlign("right").run()}
      >
        <AlignRight className="h-4 w-4" />
      </ToolbarButton>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-semibold text-[#1D1D1F] shadow-sm dark:bg-[#1C1C1E] dark:text-[#F5F5F7]"
            title="글자색"
          >
            <Palette className="h-4 w-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto rounded-[18px] p-2">
          <div className="grid grid-cols-4 gap-1.5">
            {colors.map((color) => (
              <button
                key={color}
                type="button"
                className="h-8 w-8 rounded-full border border-black/10"
                style={{ backgroundColor: color }}
                onClick={() => editor.chain().focus().setColor(color).run()}
                title={color}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-semibold text-[#1D1D1F] shadow-sm dark:bg-[#1C1C1E] dark:text-[#F5F5F7]"
            title="이미지 URL"
          >
            <ImageIcon className="h-4 w-4" />
            URL
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80 rounded-[18px] p-3">
          <div className="flex gap-2">
            <Input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="이미지 URL"
              className="h-10 rounded-full border-0 bg-[#F5F5F7] text-sm dark:bg-[#2C2C2E]"
              data-testid="input-editor-image-url"
            />
            <Button type="button" className="h-10 rounded-full border-0" onClick={addImageFromUrl}>
              추가
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <ToolbarButton
        label="실행 취소"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
      >
        <Undo className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="다시 실행"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
      >
        <Redo className="h-4 w-4" />
      </ToolbarButton>
    </div>
  );

  return (
    <div className="relative rounded-[24px] border border-[#E5E5EA] bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)] dark:border-white/10 dark:bg-[#1C1C1E]">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileUpload}
        className="hidden"
        data-testid="input-editor-image-upload"
      />

      <div className="hidden border-b border-[#E5E5EA] p-3 dark:border-white/10 md:block">
        <div className="flex flex-wrap items-center gap-2">{coreButtons}</div>
        {isAdmin && (
          <>
            <button
              type="button"
              onClick={() => setShowAdvanced((value) => !value)}
              className="mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#6E6E73] hover:bg-[#F5F5F7] dark:text-[#A1A1A6] dark:hover:bg-white/5"
            >
              <MoreHorizontal className="h-4 w-4" />
              관리자 고급 도구
              <ChevronDown className={`h-4 w-4 transition ${showAdvanced ? "rotate-180" : ""}`} />
            </button>
            {showAdvanced && advancedToolbar}
          </>
        )}
      </div>

      <div className="editor-scroll-container max-h-[62vh] overflow-y-auto rounded-[24px] md:rounded-t-none">
        <EditorContent editor={editor} />
      </div>

      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E5E5EA] bg-white/95 px-3 py-2 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] backdrop-blur dark:border-white/10 dark:bg-[#1C1C1E]/95 md:hidden">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-[env(safe-area-inset-bottom)]">
          {coreButtons}
          {isAdmin && (
            <ToolbarButton label="고급" active={showAdvanced} onClick={() => setShowAdvanced((value) => !value)}>
              <MoreHorizontal className="h-4 w-4" />
            </ToolbarButton>
          )}
        </div>
        {isAdmin && showAdvanced && <div className="max-h-28 overflow-y-auto">{advancedToolbar}</div>}
      </div>

      <style>{`
        .editor-scroll-container .ProseMirror {
          min-height: 300px;
          padding: 1rem;
          font-family: 'Pretendard', 'Noto Sans KR', sans-serif;
          font-size: 17px;
          line-height: 1.75;
          word-wrap: break-word;
          white-space: pre-wrap;
        }
        @media (min-width: 768px) {
          .editor-scroll-container .ProseMirror {
            min-height: 420px;
            padding: 1.25rem;
          }
        }
        .ProseMirror:focus {
          outline: none;
        }
        .ProseMirror p.is-editor-empty:first-child::before {
          content: ${JSON.stringify(placeholder || "내용을 입력하세요...")};
          color: #8E8E93;
          float: left;
          height: 0;
          pointer-events: none;
        }
        .ProseMirror p {
          margin: 0.7em 0;
          min-height: 1.5em;
        }
        .ProseMirror br {
          display: block;
          content: "";
        }
        .ProseMirror img,
        .ProseMirror img.editor-image {
          max-width: 100%;
          height: auto;
          border-radius: 16px;
          margin: 0.85rem 0;
          display: block;
          cursor: pointer;
        }
        .ProseMirror img.ProseMirror-selectednode {
          outline: 3px solid #00BCD4;
          outline-offset: 3px;
        }
        .ProseMirror h2 {
          font-size: 1.45rem;
          font-weight: 750;
          letter-spacing: 0;
          line-height: 1.3;
          margin: 1rem 0 0.5rem;
        }
        .ProseMirror h3 {
          font-size: 1.2rem;
          font-weight: 700;
          letter-spacing: 0;
          line-height: 1.35;
          margin: 0.85rem 0 0.45rem;
        }
        .ProseMirror ul,
        .ProseMirror ol {
          padding-left: 1.4rem;
          margin: 0.7rem 0;
        }
        .ProseMirror li {
          margin: 0.25rem 0;
        }
        .ProseMirror a.editor-link {
          color: #007AFF;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .ProseMirror a.editor-map-card,
        .ProseMirror a[href*="google"][href*="maps"],
        .ProseMirror a[href*="maps.app.goo.gl"],
        .ProseMirror a[href*="goo.gl/maps"] {
          display: flex;
          align-items: center;
          gap: 0.55rem;
          width: fit-content;
          max-width: 100%;
          margin: 0.8rem 0;
          padding: 0.8rem 1rem;
          border-radius: 18px;
          background: #F5F5F7;
          color: #1D1D1F;
          text-decoration: none;
          font-weight: 700;
        }
        .ProseMirror a.editor-map-card::before,
        .ProseMirror a[href*="google"][href*="maps"]::before,
        .ProseMirror a[href*="maps.app.goo.gl"]::before,
        .ProseMirror a[href*="goo.gl/maps"]::before {
          content: "📍";
        }
        .dark .ProseMirror a.editor-map-card,
        .dark .ProseMirror a[href*="google"][href*="maps"],
        .dark .ProseMirror a[href*="maps.app.goo.gl"],
        .dark .ProseMirror a[href*="goo.gl/maps"] {
          background: #2C2C2E;
          color: #F5F5F7;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
