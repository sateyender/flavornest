import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createReservation } from "@/store/restaurantData";
import { CalendarDays, Clock, Loader2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const TIME_SLOTS = [
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
  "10:00 PM",
];

export default function Reservations() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [partySize, setPartySize] = useState("");
  const [requests, setRequests] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bookingId, setBookingId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const reservation = createReservation({
      name,
      phone,
      date,
      time,
      partySize: Number.parseInt(partySize),
      specialRequests: requests,
    });
    setBookingId(reservation.id);
    setLoading(false);
    setSuccess(true);
    toast.success("Table reserved successfully!");
  };

  const today = new Date().toISOString().split("T")[0];

  if (success) {
    return (
      <div
        className="min-h-screen pt-20 flex items-center justify-center px-4"
        data-ocid="reservation.success_state"
      >
        <div className="text-center max-w-md">
          <div className="text-7xl mb-6">👌</div>
          <h2 className="font-display text-3xl font-bold mb-2">
            Reservation Confirmed!
          </h2>
          <p className="text-muted-foreground mb-1">Booking #{bookingId}</p>
          <p className="text-muted-foreground mb-6">
            We look forward to hosting you on <strong>{date}</strong> at{" "}
            <strong>{time}</strong> for <strong>{partySize}</strong> guests.
          </p>
          <Button
            onClick={() => {
              setSuccess(false);
              setName("");
              setPhone("");
              setDate("");
              setTime("");
              setPartySize("");
              setRequests("");
            }}
          >
            Make Another Reservation
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent py-12 px-4 text-center mb-8">
        <Badge variant="outline" className="mb-3">
          Reserve a Table
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mb-2">
          Book Your Experience
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Secure your spot for a memorable dining experience at FlavorNest
        </p>
      </div>

      <div className="max-w-2xl mx-auto px-4">
        {/* Info cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: CalendarDays, title: "Open Daily", desc: "Mon - Sun" },
            { icon: Clock, title: "Hours", desc: "12 PM - 11 PM" },
            { icon: Users, title: "Party Size", desc: "Up to 10 guests" },
          ].map((info) => (
            <Card key={info.title} className="text-center p-4">
              <info.icon className="w-6 h-6 mx-auto mb-2 text-primary" />
              <p className="font-semibold text-sm">{info.title}</p>
              <p className="text-muted-foreground text-xs">{info.desc}</p>
            </Card>
          ))}
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="res-name">Full Name *</Label>
                  <Input
                    id="res-name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="mt-1"
                    data-ocid="reservation.input"
                  />
                </div>
                <div>
                  <Label htmlFor="res-phone">Phone *</Label>
                  <Input
                    id="res-phone"
                    type="tel"
                    placeholder="+1 555-000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="mt-1"
                    data-ocid="reservation.phone_input"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="res-date">Date *</Label>
                  <Input
                    id="res-date"
                    type="date"
                    min={today}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="mt-1"
                    data-ocid="reservation.date_input"
                  />
                </div>
                <div>
                  <Label htmlFor="res-time">Time *</Label>
                  <Select value={time} onValueChange={setTime} required>
                    <SelectTrigger
                      className="mt-1"
                      data-ocid="reservation.time_select"
                    >
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {TIME_SLOTS.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="res-party">Party Size *</Label>
                <Select value={partySize} onValueChange={setPartySize} required>
                  <SelectTrigger
                    className="mt-1"
                    data-ocid="reservation.partysize_select"
                  >
                    <SelectValue placeholder="Number of guests" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                      <SelectItem key={n} value={n.toString()}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="res-requests">Special Requests</Label>
                <Textarea
                  id="res-requests"
                  placeholder="Dietary restrictions, celebrations, accessibility needs..."
                  value={requests}
                  onChange={(e) => setRequests(e.target.value)}
                  rows={3}
                  className="mt-1 resize-none"
                  data-ocid="reservation.textarea"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loading || !time || !partySize}
                data-ocid="reservation.submit_button"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                Confirm Reservation
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
