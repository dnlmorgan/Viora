'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Send, CheckCircle2, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.message) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16">
      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-4.5 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>Get In Touch</span>
        </div>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">
          Questions about a trip or the planner?
        </h1>
        <p className="text-muted-foreground text-base md:text-lg">
          Send a note about Viora, a saved itinerary, or a custom planning request. We will reply by email.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-border/60 rounded-3xl p-8 bg-card/50 backdrop-blur-sm space-y-6 shadow-sm">
            <h3 className="text-2xl font-bold">Contact Information</h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Email is the fastest way to reach us. You can also use the form and we will follow up.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-xs text-muted-foreground font-medium block uppercase tracking-wider">Email Us</span>
                  <a href="mailto:support@viora.ai" className="text-base font-semibold hover:text-primary transition-colors">
                    support@viora.ai
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="border border-primary/20 rounded-3xl p-6 bg-primary/5 space-y-2">
            <h4 className="font-bold text-foreground">Need a plan right now?</h4>
            <p className="text-sm text-muted-foreground">
              Open the trip planner and describe the destination, dates, or pace you want.
            </p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="border border-border/60 rounded-3xl p-8 md:p-10 bg-card/50 backdrop-blur-sm shadow-md">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="inline-flex p-4 rounded-full bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="h-12 w-12" />
                </div>
                <h3 className="text-2xl font-bold">Message Sent!</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Thank you for reaching out. We have received your inquiry and will reply to <span className="font-semibold text-foreground">{formData.email}</span> within 24 hours.
                </p>
                <Button onClick={() => setSubmitted(false)} className="mt-4">
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-foreground">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="jane@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Subject</label>
                  <input
                    type="text"
                    placeholder="General Inquiry, Feedback, Partnership..."
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-foreground">Message</label>
                  <Textarea
                    required
                    rows={5}
                    placeholder="Tell us how we can help..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full p-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
                  />
                </div>

                <Button type="submit" className="w-full py-6 text-base font-semibold rounded-xl gap-2 shadow-md">
                  <Send className="h-4 w-4" />
                  <span>Send Message</span>
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
