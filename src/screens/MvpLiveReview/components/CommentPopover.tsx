import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Bug,
  CircleHelp,
  Lightbulb,
  Mic,
  MicOff,
  OctagonAlert,
} from "lucide-react";
import type { CommentCreateInput, CommentType } from "../types";

const REVIEWER_STORAGE_KEY = "reviewer_name";
const TYPE_PROMPTS: Record<CommentType, string> = {
  bug: "What did you expect to happen?",
  suggestion: "How could this be improved?",
  question: "What's unclear here?",
  blocker: "What's blocking you?",
};
const TYPE_KEYS: Record<string, CommentType> = {
  "1": "bug",
  "2": "suggestion",
  "3": "question",
  "4": "blocker",
};
const TYPE_FALLBACK_TEXT: Record<CommentType, string> = {
  bug: "Bug flagged on this screen.",
  suggestion: "Suggestion flagged on this screen.",
  question: "Question flagged on this screen.",
  blocker: "Blocker flagged on this screen.",
};
const TYPE_OPTIONS: Array<{
  type: CommentType;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  keyHint: string;
}> = [
  {
    type: "bug",
    label: "Bug",
    icon: Bug as ComponentType<{ className?: string; strokeWidth?: number }>,
    keyHint: "1",
  },
  {
    type: "suggestion",
    label: "Suggestion",
    icon: Lightbulb as ComponentType<{ className?: string; strokeWidth?: number }>,
    keyHint: "2",
  },
  {
    type: "question",
    label: "Question",
    icon: CircleHelp as ComponentType<{ className?: string; strokeWidth?: number }>,
    keyHint: "3",
  },
  {
    type: "blocker",
    label: "Blocker",
    icon: OctagonAlert as ComponentType<{ className?: string; strokeWidth?: number }>,
    keyHint: "4",
  },
];

type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript?: string }>>;
};

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export interface CommentPopoverProps {
  x: number;
  y: number;
  xPercent: number;
  yPercent: number;
  pageUrl: string;
  authorName?: string;
  onSubmit: (data: CommentCreateInput) => void;
  onClose: () => void;
}

const CARD_W = 288;
const CARD_H = 56;

export function CommentPopover({
  x,
  y,
  xPercent,
  yPercent,
  pageUrl,
  authorName,
  onSubmit,
  onClose,
}: CommentPopoverProps) {
  const [text, setText] = useState("");
  const [commentType, setCommentType] = useState<CommentType>("suggestion");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);
  const reduceMotion = useReducedMotion();
  const screenLabel = useMemo(() => {
    const trimmed = pageUrl.trim();
    if (!trimmed) return "/";
    try {
      const u = new URL(trimmed);
      return (u.pathname + u.search + u.hash).replace(/\/$/, "") || "/";
    } catch {
      return trimmed;
    }
  }, [pageUrl]);
  const speechApi =
    typeof window === "undefined"
      ? null
      : (
          window as Window & {
            webkitSpeechRecognition?: SpeechRecognitionCtor;
            SpeechRecognition?: SpeechRecognitionCtor;
          }
        ).SpeechRecognition ??
        (
          window as Window & {
            webkitSpeechRecognition?: SpeechRecognitionCtor;
            SpeechRecognition?: SpeechRecognitionCtor;
          }
        ).webkitSpeechRecognition ??
        null;
  const speechSupported = speechApi !== null;

  const shiftLeft = xPercent > 65 ? CARD_W + 8 : 0;
  const shiftUp = yPercent > 75 ? CARD_H + 12 : 0;
  const left = Math.max(8, x - shiftLeft);
  const top = Math.max(8, y - shiftUp);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      const mapped = TYPE_KEYS[e.key];
      if (mapped) setCommentType(mapped);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  const submit = () => {
    const trimmed = text.trim();
    const fromStorage =
      typeof localStorage !== "undefined"
        ? localStorage.getItem(REVIEWER_STORAGE_KEY)?.trim()
        : null;
    const author_name =
      (authorName && authorName.trim()) || fromStorage || "Anonymous";
    onSubmit({
      author_name,
      text: trimmed || TYPE_FALLBACK_TEXT[commentType],
      comment_type: commentType,
      x_percent: xPercent,
      y_percent: yPercent,
      page_url: pageUrl.trim() || undefined,
      status: "open",
    });
    onClose();
  };

  const onTextareaKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = true;

  const toggleVoice = () => {
    if (!speechApi) return;
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const recognition = new speechApi!();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (!transcript) return;
      setText((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
    };
    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognition.onerror = () => {
      setListening(false);
      recognitionRef.current = null;
    };
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return (
    <motion.div
      className="pointer-events-auto absolute z-30 w-72 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
      style={{ left, top }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.15, ease: "easeOut" }
      }
      onClick={(e: ReactMouseEvent) => e.stopPropagation()}
      onPointerDown={(e: ReactPointerEvent) => e.stopPropagation()}
    >
      <div className="mb-2 grid grid-cols-2 gap-1.5">
        {TYPE_OPTIONS.map(({ type, label, icon: TypeIcon, keyHint }) => (
          <button
            key={type}
            type="button"
            onClick={() => setCommentType(type)}
            className={[
              "relative flex flex-col items-center gap-0.5 rounded-xl border p-2 text-xs transition",
              commentType === type
                ? "border-amber-400 bg-amber-50 text-slate-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            ].join(" ")}
          >
            <span className="absolute right-1.5 top-1 text-[9px] text-slate-400">
              {keyHint}
            </span>
            <TypeIcon className="h-4 w-4" strokeWidth={1.75} />
            <span className="font-medium">{label}</span>
          </button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onTextareaKeyDown}
          rows={1}
          placeholder={TYPE_PROMPTS[commentType]}
          className="min-h-[36px] max-h-[120px] w-0 min-w-0 flex-1 resize-none rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-300"
        />
        {speechSupported ? (
          <button
            type="button"
            aria-label={listening ? "Stop voice input" : "Start voice input"}
            onClick={toggleVoice}
            className={[
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition",
              listening
                ? "animate-pulse border-amber-400 bg-amber-100 text-slate-900"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            ].join(" ")}
          >
            {listening ? (
              <MicOff className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Mic className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
        ) : null}
        <button
          type="button"
          aria-label="Post comment"
          disabled={!canSend}
          onClick={submit}
          className={[
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition",
            canSend
              ? "bg-amber-400 text-slate-900 hover:bg-amber-500"
              : "cursor-not-allowed bg-slate-200 text-slate-400",
          ].join(" ")}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>
      <p className="mt-1.5 truncate text-[10px] text-slate-400">
        Screen: {screenLabel}
      </p>
    </motion.div>
  );
}
