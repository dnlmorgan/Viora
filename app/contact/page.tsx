"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, PageShell } from "@/components/layout/PageShell";
import { CheckCircle2, Mail, Send } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <PageShell>
      <PageHeader
        title="Questions about a trip or the planner?"
        description="Send a note about Viora, a saved itinerary, or a custom planning request. We will reply by email."
      />

      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="surface space-y-5 p-6">
          <h2 className="text-lg font-semibold">Email</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Email is the fastest way to reach us. You can also use the form and we will follow up.
          </p>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
              <Mail className="h-4 w-4" />
            </div>
            <a href="mailto:support@viora.ai" className="font-medium hover:text-primary">
              support@viora.ai
            </a>
          </div>
        </div>

        <div className="surface p-6">
          {submitted ? (
            <div className="space-y-4 py-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
              <h2 className="text-2xl font-semibold">Message sent</h2>
              <p className="text-sm text-muted-foreground">
                Thanks for reaching out. We will reply to {formData.email}.
              </p>
              <Button onClick={() => setSubmitted(false)}>Send another message</Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm font-medium">
                  Name
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium">
                  Email
                  <input
                    type="email"
                    required
                    placeholder="jane@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </label>
              </div>
              <label className="block space-y-2 text-sm font-medium">
                Subject
                <input
                  type="text"
                  placeholder="Trip question, feedback, or partnership"
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </label>
              <label className="block space-y-2 text-sm font-medium">
                Message
                <Textarea
                  required
                  rows={5}
                  placeholder="Tell us how we can help..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="min-h-32 resize-none"
                />
              </label>
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4" />
                Send message
              </Button>
            </form>
          )}
        </div>
      </div>
    </PageShell>
  );
}
