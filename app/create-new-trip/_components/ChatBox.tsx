"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Check, Loader, Send } from "lucide-react";
import axios from "axios";
import EmptyBoxState from "./EmptyBoxState";
import { useRotatingPlaceholder } from "@/hooks/useRotatingTripIdeas";
import GroupSizeUI from "./GroupSizeUI";
import BudgetUI from "./BudgetUI";
import TripDurationUI from "./TripDurationUI";
import DestinationUI from "./DestinationUI";
import FinalUI from "./FinalUI";
import type { ChatMessage, TripPlan } from "@/lib/trip-types";
import {
  EMPTY_SLOTS,
  mergeSlots,
  normalizeSlots,
  plannerReply,
  resolveLocalSlots,
  slotsAreComplete,
  type TripSlots,
} from "@/lib/trip-slots";

type ChatBoxProps = {
  onTripGenerated: (tripPlan: TripPlan, messages: ChatMessage[]) => Promise<void> | void;
  onGeneratingChange?: (generating: boolean) => void;
  onSlotsChange?: (slots: TripSlots) => void;
  onRefine?: (instruction: string) => Promise<void> | void;
  tripId?: string | null;
  savingTrip?: boolean;
  tripReady?: boolean;
  fill?: boolean;
};

const SLOT_LABELS: Array<{ key: keyof TripSlots; label: string }> = [
  { key: "destination", label: "Destination" },
  { key: "duration", label: "Duration" },
  { key: "groupSize", label: "Group" },
  { key: "budget", label: "Budget" },
];

function ChatBox({
  onTripGenerated,
  onGeneratingChange,
  onSlotsChange,
  onRefine,
  tripId,
  savingTrip,
  tripReady = false,
  fill = false,
}: ChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [generatingItinerary, setGeneratingItinerary] = useState(false);
  const [slots, setSlots] = useState<TripSlots>(EMPTY_SLOTS);
  const messagesRef = useRef<ChatMessage[]>([]);
  const slotsRef = useRef<TripSlots>(EMPTY_SLOTS);
  const startedPromptRef = useRef(false);
  const sendingRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const emptyPlaceholder = useRotatingPlaceholder("planner");

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    slotsRef.current = slots;
    onSlotsChange?.(slots);
  }, [slots, onSlotsChange]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, generatingItinerary]);

  const busy = loading || generatingItinerary;

  const generateTripPlan = async (history: ChatMessage[], nextSlots: TripSlots) => {
    setGeneratingItinerary(true);
    onGeneratingChange?.(true);
    try {
      const response = await axios.post("/api/generate-trip", {
        messages: history,
        slots: nextSlots,
      });
      const tripPlan = response?.data?.trip_plan as TripPlan | undefined;
      if (!tripPlan) {
        throw new Error("Missing trip plan");
      }

      const readyMessage: ChatMessage = {
        role: "assistant",
        content: `Your ${tripPlan.duration} trip to ${tripPlan.destination} is ready. Review hotels, daily activities, and the map on the right. You can also tell me what to change.`,
        ui: "tripReady",
      };
      const finalMessages = [...messagesRef.current, readyMessage];
      messagesRef.current = finalMessages;
      setMessages(finalMessages);
      await onTripGenerated(tripPlan, finalMessages);
    } catch (error) {
      console.error("Failed to generate trip plan", error);
      const fallbackReply: ChatMessage = {
        role: "assistant",
        content: "Sorry, I could not generate the full itinerary just now. Please try again.",
        ui: "retryGenerate",
      };
      const updatedMessages = [...messagesRef.current, fallbackReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);
    } finally {
      setGeneratingItinerary(false);
      onGeneratingChange?.(false);
    }
  };

  const askPlanner = async (history: ChatMessage[]) => {
    setLoading(true);
    try {
      const localSlots = resolveLocalSlots(history, slotsRef.current);
      const result = await axios.post("/api/aimodel", {
        messages: history,
        slots: localSlots,
      });

      const nextSlots = mergeSlots(localSlots, normalizeSlots(result?.data?.slots));
      slotsRef.current = nextSlots;
      setSlots(nextSlots);

      const rawContent = result?.data?.resp || "I could not generate a response right now.";
      const uiType = typeof result?.data?.ui === "string" ? result.data.ui : null;

      if (uiType === "final") {
        const confirmationMsg: ChatMessage = {
          role: "assistant",
          content: rawContent,
        };
        const updatedWithIntro = [...history, confirmationMsg];
        messagesRef.current = updatedWithIntro;
        setMessages(updatedWithIntro);
        setLoading(false);
        await generateTripPlan(updatedWithIntro, nextSlots);
        return;
      }

      const assistantReply: ChatMessage = {
        role: "assistant",
        content: rawContent,
        ui: uiType ?? undefined,
      };
      const updatedMessages = [...history, assistantReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);
    } catch (error) {
      console.error("Failed to generate response", error);
      const fallbackReply: ChatMessage = {
        role: "assistant",
        content: "Sorry, something went wrong while generating your response. Please try again.",
        ui: "retryAsk",
      };
      const updatedMessages = [...history, fallbackReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);
      onGeneratingChange?.(false);
    } finally {
      setLoading(false);
      sendingRef.current = false;
    }
  };

  const onSend = async (messageText?: string) => {
    const textToSend = (messageText ?? userInput)?.trim();
    if (!textToSend || busy || sendingRef.current) return;

    sendingRef.current = true;
    const newMsg: ChatMessage = { role: "user", content: textToSend };
    const nextMessages = [...messagesRef.current, newMsg];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    setUserInput("");
    const localSlots = resolveLocalSlots(nextMessages, slotsRef.current);
    slotsRef.current = localSlots;
    setSlots(localSlots);

    if (tripReady && onRefine) {
      setLoading(true);
      try {
        await onRefine(textToSend);
        const reply: ChatMessage = {
          role: "assistant",
          content: "I updated the itinerary with that change.",
        };
        const updated = [...messagesRef.current, reply];
        messagesRef.current = updated;
        setMessages(updated);
      } catch (error) {
        console.error("Failed to refine trip", error);
        const reply: ChatMessage = {
          role: "assistant",
          content: "Sorry, I could not update the itinerary just now. Please try again.",
          ui: "retryRefine",
        };
        const updated = [...messagesRef.current, reply];
        messagesRef.current = updated;
        setMessages(updated);
      } finally {
        setLoading(false);
        sendingRef.current = false;
      }
      return;
    }

    if (localSlots.destination) {
      const reply = plannerReply(localSlots);
      const assistantReply: ChatMessage = {
        role: "assistant",
        content: reply.resp,
        ui: reply.ui ?? undefined,
      };
      const updatedMessages = [...nextMessages, assistantReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);

      if (slotsAreComplete(localSlots)) {
        onGeneratingChange?.(true);
        await generateTripPlan(updatedMessages, localSlots);
      }
      sendingRef.current = false;
      return;
    }

    await askPlanner(nextMessages);
  };

  const retryLast = async (kind?: string) => {
    if (busy || sendingRef.current) return;
    const history = [...messagesRef.current];
    if (history.at(-1)?.role === "assistant") {
      history.pop();
    }
    messagesRef.current = history;
    setMessages(history);
    sendingRef.current = true;

    if (kind === "retryGenerate") {
      await generateTripPlan(history, slotsRef.current);
      sendingRef.current = false;
      return;
    }

    if (kind === "retryRefine" && onRefine) {
      const lastUser = [...history].reverse().find((message) => message.role === "user");
      if (!lastUser) {
        sendingRef.current = false;
        return;
      }
      setLoading(true);
      try {
        await onRefine(lastUser.content);
        const reply: ChatMessage = {
          role: "assistant",
          content: "I updated the itinerary with that change.",
        };
        const updated = [...history, reply];
        messagesRef.current = updated;
        setMessages(updated);
      } catch {
        const reply: ChatMessage = {
          role: "assistant",
          content: "Sorry, I could not update the itinerary just now. Please try again.",
          ui: "retryRefine",
        };
        const updated = [...history, reply];
        messagesRef.current = updated;
        setMessages(updated);
      } finally {
        setLoading(false);
        sendingRef.current = false;
      }
      return;
    }

    const localSlots = resolveLocalSlots(history, slotsRef.current);
    slotsRef.current = localSlots;
    setSlots(localSlots);
    if (localSlots.destination) {
      const reply = plannerReply(localSlots);
      const assistantReply: ChatMessage = {
        role: "assistant",
        content: reply.resp,
        ui: reply.ui ?? undefined,
      };
      const updatedMessages = [...history, assistantReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);
      if (slotsAreComplete(localSlots)) {
        onGeneratingChange?.(true);
        await generateTripPlan(updatedMessages, localSlots);
      }
      sendingRef.current = false;
      return;
    }

    await askPlanner(history);
  };

  useEffect(() => {
    const prompt = searchParams.get("prompt");
    if (!prompt || startedPromptRef.current) return;

    const storageKey = "viora-started-prompt";
    const previous = typeof window !== "undefined" ? sessionStorage.getItem(storageKey) : null;
    if (previous) {
      try {
        const parsed = JSON.parse(previous) as { prompt?: string; at?: number };
        if (parsed.prompt === prompt && parsed.at && Date.now() - parsed.at < 8000) {
          startedPromptRef.current = true;
          router.replace("/create-new-trip");
          return;
        }
      } catch {
        // Ignore a malformed autostart lock and continue.
      }
    }

    startedPromptRef.current = true;
    if (typeof window !== "undefined") {
      sessionStorage.setItem(storageKey, JSON.stringify({ prompt, at: Date.now() }));
    }
    router.replace("/create-new-trip");
    void onSend(prompt);
    // Auto-start only once from the home or destination prompt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, searchParams]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void onSend();
    }
  };

  const RenderGenerativeUI = (ui: string) => {
    const normalizedUi = ui?.toLowerCase().trim();
    const select = (value: string) => {
      void onSend(value);
    };

    if (normalizedUi === "destination") {
      return <DestinationUI disabled={busy} onSelectedOption={select} />;
    }
    if (normalizedUi === "budget") {
      return <BudgetUI disabled={busy} onSelectedOption={select} />;
    }
    if (normalizedUi === "groupsize") {
      return <GroupSizeUI disabled={busy} onSelectedOption={select} />;
    }
    if (normalizedUi === "tripduration") {
      return <TripDurationUI disabled={busy} onSelectedOption={select} />;
    }
    if (normalizedUi === "tripready" && tripReady) {
      return <FinalUI tripId={tripId} saving={savingTrip} />;
    }
    return null;
  };

  const showProgress = messages.length > 0 && !tripReady;
  const isEmpty = messages.length === 0 && !loading && !generatingItinerary;

  return (
    <div
      className={`flex flex-col ${
        fill ? "h-full min-h-0" : "h-[calc(100vh-6.5rem)]"
      } ${isEmpty ? "" : "rounded-2xl border border-border/70 bg-card"}`}
    >
      {!isEmpty && (
        <div className="border-b border-border/60 px-5 py-4">
          <h1 className="text-lg font-semibold">
            {tripReady ? "Adjust the trip if you want" : "Tell Viora about the trip"}
          </h1>
          {showProgress && (
            <div className="mt-3 flex flex-wrap gap-2">
              {SLOT_LABELS.map((item) => {
                const value = slots[item.key];
                return (
                  <span
                    key={item.key}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
                      value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {value ? <Check className="h-3 w-3" /> : null}
                    {value ? `${item.label}: ${value}` : item.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}
      {isEmpty && (
        <div className="flex flex-1 flex-col justify-center overflow-hidden px-2">
          <EmptyBoxState
            onSelectOption={(value: string) => {
              void onSend(value);
            }}
          />
          <div className="mx-auto mt-4 w-full max-w-md">
            <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2 transition-all focus-within:ring-2 focus-within:ring-primary/20">
              <Textarea
                placeholder={emptyPlaceholder}
                className="min-h-11 max-h-28 w-full resize-none border-none bg-transparent text-base shadow-none focus-visible:ring-0"
                onChange={(event) => setUserInput(event.target.value ?? "")}
                onKeyDown={handleKeyDown}
                value={userInput}
                disabled={busy}
              />
              <Button
                type="button"
                size={"icon"}
                onClick={() => void onSend()}
                disabled={busy || !userInput.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
      <section className={`${isEmpty ? "hidden" : "min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4"}`}>
        {messages.map((msg: ChatMessage, index) => {
          const nextMessage = messages[index + 1];
          const hasUserResponseFollowing = nextMessage?.role === "user";
          const shouldRenderUi =
            msg.role === "assistant" && !!msg.ui && !hasUserResponseFollowing;
          const canRetry =
            msg.ui === "retryAsk" || msg.ui === "retryGenerate" || msg.ui === "retryRefine";

          return msg.role === "user" ? (
            <div className="mt-2 flex justify-end" key={index}>
              <div className="max-w-lg rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground shadow-xs">
                {msg.content}
              </div>
            </div>
          ) : (
            <div className="mt-2 flex justify-start" key={index}>
              <div className="max-w-xl whitespace-pre-wrap rounded-2xl rounded-bl-md border border-border/50 bg-background px-4 py-3 leading-relaxed text-foreground shadow-xs">
                {msg.content}
                {shouldRenderUi ? RenderGenerativeUI(msg.ui ?? "") : null}
                {canRetry && (
                  <div className="mt-3">
                    <Button
                      onClick={() => {
                        void retryLast(msg.ui);
                      }}
                      disabled={busy}
                    >
                      Try again
                    </Button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && !generatingItinerary && (
          <div className="mt-2 flex justify-start">
            <div className="flex max-w-lg items-center gap-2 rounded-2xl border border-border/40 bg-muted/60 px-4 py-3 text-foreground">
              <Loader className="h-4 w-4 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">
                {tripReady ? "Updating your itinerary..." : "Checking what I still need..."}
              </span>
            </div>
          </div>
        )}

        {generatingItinerary && (
          <div className="mt-2 flex justify-start">
            <div className="max-w-md rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3">
              <p className="text-sm font-semibold text-foreground">Building the itinerary now</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Hotels, daily stops, and the map will appear on the right as soon as they are ready.
              </p>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </section>

      {!isEmpty && (
        <section className="border-t border-border/60 p-3">
          <div className="flex items-end gap-2 rounded-2xl border border-border bg-background p-2 transition-all focus-within:ring-2 focus-within:ring-primary/20">
            <Textarea
              placeholder={
                tripReady
                  ? "Tell me what to change..."
                  : "Add a destination, dates, budget, or anything else..."
              }
              className="min-h-11 max-h-28 w-full resize-none border-none bg-transparent text-base shadow-none focus-visible:ring-0"
              onChange={(event) => setUserInput(event.target.value ?? "")}
              onKeyDown={handleKeyDown}
              value={userInput}
              disabled={busy}
            />
            <Button
              type="button"
              size={"icon"}
              onClick={() => void onSend()}
              disabled={busy || !userInput.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

export default ChatBox;
