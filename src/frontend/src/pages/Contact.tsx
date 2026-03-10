import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/store/restaurantData";
import {
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    submitContact(name, email, message);
    toast.success("Message sent! We'll get back to you soon.");
    setName("");
    setEmail("");
    setMessage("");
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-20 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent py-12 px-4 text-center mb-8">
        <Badge variant="outline" className="mb-3">
          Contact Us
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mb-2">
          Get in Touch
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Have a question or want to place a large order? We'd love to hear from
          you.
        </p>
      </div>

      <div className="max-w-5xl mx-auto px-4">
        {/* WhatsApp CTA */}
        <div className="text-center mb-10">
          <a
            href="https://wa.me/15551234567"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              size="lg"
              className="px-8 gap-3 bg-green-600 hover:bg-green-700 text-white shadow-lg text-base"
              data-ocid="contact.primary_button"
            >
              <MessageCircle className="w-5 h-5" />
              Order via WhatsApp
            </Button>
          </a>
          <p className="text-muted-foreground text-sm mt-2">
            Chat with us directly for quick orders and inquiries
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Info */}
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold mb-4">Our Info</h2>
            {[
              {
                icon: MapPin,
                title: "Address",
                lines: ["123 Flavor Street", "Food District, NY 10001"],
              },
              {
                icon: Phone,
                title: "Phone",
                lines: ["+1 (555) FLAVOR", "+1 (555) 352-5867"],
              },
              {
                icon: Clock,
                title: "Hours",
                lines: ["Monday - Sunday", "10:00 AM - 11:00 PM"],
              },
            ].map((info) => (
              <Card key={info.title}>
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <info.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{info.title}</h3>
                    {info.lines.map((line) => (
                      <p key={line} className="text-muted-foreground text-sm">
                        {line}
                      </p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}

            {/* Map placeholder */}
            <Card className="overflow-hidden">
              <div className="h-48 bg-muted flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MapPin className="w-10 h-10 mx-auto mb-2" />
                  <p className="text-sm">123 Flavor Street, NY 10001</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Contact Form */}
          <Card>
            <CardContent className="p-6">
              <h2 className="font-display text-2xl font-bold mb-6">
                Send a Message
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="contact-name">Your Name *</Label>
                  <Input
                    id="contact-name"
                    placeholder="Jane Smith"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1"
                    data-ocid="contact.input"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-email">Email *</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="jane@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="mt-1"
                    data-ocid="contact.email_input"
                  />
                </div>
                <div>
                  <Label htmlFor="contact-message">Message *</Label>
                  <Textarea
                    id="contact-message"
                    placeholder="How can we help you?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                    rows={5}
                    className="mt-1 resize-none"
                    data-ocid="contact.textarea"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={loading}
                  data-ocid="contact.submit_button"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Send Message
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
