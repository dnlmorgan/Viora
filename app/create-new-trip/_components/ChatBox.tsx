"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader, Send, Sparkles } from "lucide-react";
import axios from "axios";
import EmptyBoxState from "./EmptyBoxState";
import GroupSizeUI from "./GroupSizeUI";
import BudgetUI from "./BudgetUI";
import TripDurationUI from "./TripDurationUI";
import FinalUI from "./FinalUI";
import type { ChatMessage, TripPlan } from "@/lib/trip-types";

type ChatBoxProps = {
  onTripGenerated: (tripPlan: TripPlan, messages: ChatMessage[]) => Promise<void> | void;
  onGeneratingChange?: (generating: boolean) => void;
  tripId?: string | null;
  savingTrip?: boolean;
};

function ChatBox({ onTripGenerated, onGeneratingChange, tripId, savingTrip }: ChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [generatingItinerary, setGeneratingItinerary] = useState(false);
  const messagesRef = useRef<ChatMessage[]>([]);
  const startedPromptRef = useRef(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const generateTripPlan = async (history: ChatMessage[]) => {
    setGeneratingItinerary(true);
    onGeneratingChange?.(true);
    try {
      const response = await axios.post("/api/generate-trip", { messages: history });
      const tripPlan = response?.data?.trip_plan as TripPlan | undefined;
      if (!tripPlan) {
        throw new Error("Missing trip plan");
      }

      const readyMessage: ChatMessage = {
        role: "assistant",
        content: `Your ${tripPlan.duration} trip to ${tripPlan.destination} is ready. Review hotels, daily activities, and the map on the right.`,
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
        content:
          "Sorry, I could not generate the full itinerary just now. Please try again.",
      };
      const updatedMessages = [...messagesRef.current, fallbackReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);
    } finally {
      setGeneratingItinerary(false);
      onGeneratingChange?.(false);
    }
  };

  const onSend = async (messageText?: string) => {
    const textToSend = (messageText ?? userInput)?.trim();

    if (!textToSend || loading || generatingItinerary) return;

    const newMsg: ChatMessage = {
      role: "user",
      content: textToSend,
    };

    const nextMessages = [...messagesRef.current, newMsg];
    messagesRef.current = nextMessages;
    setMessages(nextMessages);
    setUserInput("");
    setLoading(true);

    try {
      const result = await axios.post("/api/aimodel", { messages: nextMessages });

      const rawContent = result?.data?.resp || "I could not generate a response right now.";
      const uiType = (result?.data?.ui ?? "").toLowerCase().trim();
      const isFinalFlag = uiType === "final";

      const asksQuestion =
        /what('s| is) your|how many|who's joining|what level|which budget|what kind of/i.test(
          rawContent,
        );
      const explicitItineraryGen =
        /(creating|generating|building|here is) (your|the) (personalized |custom |dream )?itinerary/i.test(
          rawContent,
        );

      const isFinal = isFinalFlag || (explicitItineraryGen && !asksQuestion);

      if (isFinal) {
        const confirmationMsg: ChatMessage = {
          role: "assistant",
          content:
            rawContent ||
            "Perfect! I have all the details needed to create your trip itinerary.",
          ui: "final",
        };
        const updatedWithIntro = [...nextMessages, confirmationMsg];
        messagesRef.current = updatedWithIntro;
        setMessages(updatedWithIntro);
        setLoading(false);
        await generateTripPlan(updatedWithIntro);
      } else {
        let detectedUi = result?.data?.ui;
        const textLower = rawContent.toLowerCase();

        if (!detectedUi || detectedUi === "null" || detectedUi === "none") {
          if (
            textLower.includes("budget") ||
            textLower.includes("spending") ||
            textLower.includes("cost level") ||
            textLower.includes("low, moderate, high")
          ) {
            detectedUi = "budget";
          } else if (
            textLower.includes("who's joining") ||
            textLower.includes("group size") ||
            textLower.includes("how many people") ||
            textLower.includes("solo, couple, family, friends")
          ) {
            detectedUi = "groupsize";
          } else if (
            textLower.includes("how many days") ||
            textLower.includes("trip duration") ||
            textLower.includes("length of your trip") ||
            textLower.includes("how long")
          ) {
            detectedUi = "tripduration";
          }
        }

        const assistantReply: ChatMessage = {
          role: "assistant",
          content: rawContent,
          ui: detectedUi,
        };
        const updatedMessages = [...nextMessages, assistantReply];
        messagesRef.current = updatedMessages;
        setMessages(updatedMessages);
        setLoading(false);
      }
    } catch (error) {
      console.error("Failed to generate response", error);
      const fallbackReply: ChatMessage = {
        role: "assistant",
        content: "Sorry, something went wrong while generating your response. Please try again.",
      };
      const updatedMessages = [...nextMessages, fallbackReply];
      messagesRef.current = updatedMessages;
      setMessages(updatedMessages);
      setLoading(false);
      setGeneratingItinerary(false);
    }
  };

  useEffect(() => {
    const prompt = searchParams.get("prompt");
    if (!prompt || startedPromptRef.current) return;
    startedPromptRef.current = true;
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

    if (normalizedUi === "budget") {
      return (
        <BudgetUI
          onSelectedOption={(v: string) => {
            void onSend(v);
          }}
        />
      );
    }
    if (normalizedUi === "groupsize") {
      return (
        <GroupSizeUI
          onSelectedOption={(v: string) => {
            void onSend(v);
          }}
        />
      );
    }
    if (normalizedUi === "tripduration") {
      return (
        <TripDurationUI
          onSelectedOption={(v: string) => {
            void onSend(v);
          }}
        />
      );
    }
    if (normalizedUi === "final" || normalizedUi === "tripready") {
      return <FinalUI tripId={tripId} saving={savingTrip} />;
    }
    return null;
  };

  return (
    <div className="flex h-[77vh] flex-col">
      {messages?.length === 0 && (
        <EmptyBoxState
          onSelectOption={(value: string) => {
            void onSend(value);
          }}
        />
      )}
      <section className="flex-1 space-y-4 overflow-y-auto p-4">
        {messages.map((msg: ChatMessage, index) => {
          const nextMessage = messages[index + 1];
          const hasUserResponseFollowing = nextMessage?.role === "user";
          const shouldRenderUi =
            msg.role === "assistant" && !!msg.ui && !hasUserResponseFollowing;

          return msg.role === "user" ? (
            <div className="mt-2 flex justify-end" key={index}>
              <div className="max-w-lg rounded-2xl bg-primary px-4 py-2.5 text-white shadow-xs">
                {msg.content}
              </div>
            </div>
          ) : (
            <div className="mt-2 flex justify-start" key={index}>
              <div className="max-w-xl whitespace-pre-wrap rounded-2xl border border-border/40 bg-muted/60 px-4 py-3 leading-relaxed text-foreground shadow-xs">
                {msg.content}
                {shouldRenderUi ? RenderGenerativeUI(msg.ui ?? "") : null}
                {/sorry|could not generate|something went wrong|please try again/i.test(
                  msg.content,
                ) &&
                  (() => {
                    let prevUser: string | undefined = undefined;
                    for (let i = index - 1; i >= 0; i--) {
                      if (messages[i].role === "user") {
                        prevUser = messages[i].content;
                        break;
                      }
                    }

                    return (
                      <div className="mt-3">
                        <Button
                          onClick={() => {
                            if (msg.content.toLowerCase().includes("itinerary")) {
                              void generateTripPlan(messagesRef.current);
                              return;
                            }
                            void onSend(prevUser);
                          }}
                          disabled={!prevUser || loading || generatingItinerary}
                          className="bg-primary text-white"
                        >
                          Try again
                        </Button>
                      </div>
                    );
                  })()}
              </div>
            </div>
          );
        })}

        {loading && !generatingItinerary && (
          <div className="mt-2 flex justify-start">
            <div className="flex max-w-lg items-center gap-2 rounded-2xl border border-border/40 bg-muted/60 px-4 py-3 text-foreground">
              <Loader className="h-4 w-4 animate-spin text-primary" />
              <span className="text-sm text-muted-foreground">Thinking...</span>
            </div>
          </div>
        )}

        {generatingItinerary && (
          <div className="mt-2 flex justify-start">
            <div className="flex max-w-md items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 shadow-sm">
              <div className="rounded-full bg-primary/10 p-2">
                <Sparkles className="h-5 w-5 animate-pulse text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Loader className="h-4 w-4 animate-spin text-primary" />
                  <p className="text-sm font-semibold text-foreground">Creating your itinerary...</p>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Generating recommendations, daily activities and map locations
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="pt-2">
        <div className="relative rounded-2xl border border-border/60 bg-card/50 p-4 shadow-lg backdrop-blur-sm transition-all focus-within:ring-2 focus-within:ring-primary/20">
          <Textarea
            placeholder="Start typing here..."
            className="h-24 w-full resize-none border-none bg-transparent text-base shadow-none focus-visible:ring-0"
            onChange={(event) => setUserInput(event.target.value ?? "")}
            onKeyDown={handleKeyDown}
            value={userInput}
            disabled={loading || generatingItinerary}
          />
          <Button
            type="button"
            size={"icon"}
            onClick={() => void onSend()}
            disabled={loading || generatingItinerary || !userInput.trim()}
            className="absolute bottom-6 right-6 shadow-md transition-transform hover:scale-105"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  );
}

export default ChatBox;
