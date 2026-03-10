import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCart } from "@/contexts/CartContext";
import { type MenuItem, getMenuItems } from "@/store/restaurantData";
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShoppingCart,
  Star,
  Tag,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const REVIEWS = [
  {
    id: 1,
    author: "Sarah M.",
    rating: 5,
    comment:
      "Amazing food quality! The pizza was perfectly crispy. Delivery was fast and everything arrived hot.",
    avatar: "SM",
  },
  {
    id: 2,
    author: "James R.",
    rating: 5,
    comment:
      "Best burgers in town, delivered hot and fresh! The crispy chicken burger is absolutely addictive.",
    avatar: "JR",
  },
  {
    id: 3,
    author: "Priya K.",
    rating: 5,
    comment:
      "The tiramisu is out of this world. Will definitely order again and again. Highly recommended!",
    avatar: "PK",
  },
  {
    id: 4,
    author: "Ahmed L.",
    rating: 4,
    comment:
      "Fast delivery, great portions, excellent taste! The mango lassi was so refreshing and authentic.",
    avatar: "AL",
  },
  {
    id: 5,
    author: "Emma T.",
    rating: 5,
    comment:
      "Love the variety. The cold brew coffee is my daily fix. FlavorNest never disappoints!",
    avatar: "ET",
  },
];

const STATS = [
  { icon: Award, value: "500+", label: "Menu Items" },
  { icon: Users, value: "10,000+", label: "Happy Customers" },
  { icon: Clock, value: "30 Min", label: "Avg Delivery" },
  { icon: Star, value: "4.9★", label: "Rating" },
];

function CategoryGradient({ category }: { category: string }) {
  const cls =
    {
      Pizza: "category-pizza",
      Burger: "category-burger",
      Drinks: "category-drinks",
      Desserts: "category-desserts",
    }[category] ?? "bg-muted";
  const emoji =
    { Pizza: "🍕", Burger: "🍔", Drinks: "🥤", Desserts: "🍰" }[category] ??
    "🍽️";
  return (
    <div
      className={`w-full h-44 ${cls} flex items-center justify-center rounded-t-lg`}
    >
      <span className="text-6xl">{emoji}</span>
    </div>
  );
}

export default function Home() {
  const [featuredItems, setFeaturedItems] = useState<MenuItem[]>([]);
  const [reviewIdx, setReviewIdx] = useState(0);
  const { addItem } = useCart();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const items = getMenuItems()
      .filter((i) => i.available)
      .slice(0, 4);
    setFeaturedItems(items);
  }, []);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setReviewIdx((i) => (i + 1) % REVIEWS.length);
    }, 4000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const prevReview = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setReviewIdx((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
  };
  const nextReview = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setReviewIdx((i) => (i + 1) % REVIEWS.length);
  };

  const review = REVIEWS[reviewIdx];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src="/assets/generated/hero-banner.dim_1400x700.jpg"
          alt="FlavorNest hero"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="relative z-10 text-center px-4 max-w-3xl mx-auto animate-slide-up">
          <Badge className="mb-4 bg-primary/20 text-primary border-primary/30 backdrop-blur-sm">
            Premium Cloud Kitchen
          </Badge>
          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-white mb-4 leading-tight">
            Flavor<span className="text-gradient">Nest</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/80 mb-8 font-body">
            Crafted with Passion, Delivered with Love
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/menu">
              <Button
                size="lg"
                className="px-8 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-glow"
                data-ocid="hero.primary_button"
              >
                <ShoppingCart className="w-5 h-5" />
                Order Now
              </Button>
            </Link>
            <Link to="/reservations">
              <Button
                size="lg"
                variant="outline"
                className="px-8 border-white/40 text-white hover:bg-white/10 backdrop-blur-sm"
                data-ocid="hero.secondary_button"
              >
                Reserve a Table
              </Button>
            </Link>
          </div>
        </div>
        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/40 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-white/60 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary py-10">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((stat) => (
            <div key={stat.label} className="text-center">
              <stat.icon className="w-7 h-7 mx-auto mb-1 text-primary-foreground/80" />
              <div className="text-2xl font-bold text-primary-foreground font-display">
                {stat.value}
              </div>
              <div className="text-sm text-primary-foreground/70">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Special Offers Banner */}
      <section className="bg-gradient-to-r from-amber-600 via-orange-500 to-red-500 dark:from-amber-700 dark:via-orange-600 dark:to-red-600 py-4">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-center gap-3 text-white text-sm sm:text-base font-medium flex-wrap text-center">
          <Tag className="w-4 h-4 shrink-0" />
          <span>
            Use code <strong>WELCOME10</strong> for 10% off your first order!
          </span>
          <span className="hidden sm:block text-white/60">|</span>
          <span>
            <strong>SAVE20</strong> for 20% off on orders above $40
          </span>
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <Badge variant="outline" className="mb-3">
            Chef's Selection
          </Badge>
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Featured Dishes
          </h2>
          <p className="text-muted-foreground mt-2">
            Our most loved creations, made fresh every day
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredItems.map((item, idx) => (
            <Card
              key={item.id}
              className="overflow-hidden group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              data-ocid={`featured.item.${idx + 1}`}
            >
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <CategoryGradient category={item.category} />
              )}
              <CardContent className="p-4">
                <Badge variant="secondary" className="text-xs mb-2">
                  {item.category}
                </Badge>
                <h3 className="font-display text-base font-semibold mb-1 line-clamp-1">
                  {item.name}
                </h3>
                <p className="text-muted-foreground text-xs mb-3 line-clamp-2">
                  {item.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-primary font-bold text-lg">
                    ${item.price.toFixed(2)}
                  </span>
                  <Button
                    size="sm"
                    className="gap-1"
                    onClick={() => {
                      addItem({
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        category: item.category,
                      });
                      toast.success(`${item.name} added to cart`);
                    }}
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Add
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="text-center mt-8">
          <Link to="/menu">
            <Button variant="outline" size="lg">
              View Full Menu
            </Button>
          </Link>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 bg-muted/40">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-3">
              Customer Love
            </Badge>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              What Our Guests Say
            </h2>
          </div>
          <div className="relative">
            <Card className="p-8 text-center animate-fade-in" key={review.id}>
              <div className="flex justify-center mb-3">
                {[0, 1, 2, 3, 4].map((si) => (
                  <Star
                    key={si}
                    className={`w-5 h-5 ${si < review.rating ? "text-primary fill-primary" : "text-muted-foreground"}`}
                  />
                ))}
              </div>
              <p className="text-lg text-foreground/90 italic mb-6 max-w-xl mx-auto">
                "{review.comment}"
              </p>
              <div className="flex items-center justify-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                  {review.avatar}
                </div>
                <span className="font-semibold">{review.author}</span>
              </div>
            </Card>
            <button
              type="button"
              onClick={prevReview}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 sm:-translate-x-6 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-accent transition-colors"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextReview}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 sm:translate-x-6 w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-accent transition-colors"
              aria-label="Next review"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="flex justify-center gap-2 mt-6">
            {REVIEWS.map((rev, i) => (
              <button
                type="button"
                key={rev.id}
                onClick={() => setReviewIdx(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === reviewIdx ? "bg-primary w-6" : "bg-border"}`}
                aria-label={`Review ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-16 px-4 text-center">
        <h2 className="font-display text-3xl font-bold mb-3">
          Ready to Order?
        </h2>
        <p className="text-muted-foreground mb-6">
          Fresh, hot food delivered to your door in 30 minutes or less.
        </p>
        <Link to="/menu">
          <Button size="lg" className="px-10 bg-primary hover:bg-primary/90">
            Browse Our Menu
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-muted-foreground text-sm">
          <p className="font-display text-lg font-semibold text-foreground mb-1">
            FlavorNest
          </p>
          <p>Crafted with Passion, Delivered with Love</p>
          <p className="mt-2">
            © {new Date().getFullYear()} FlavorNest. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
