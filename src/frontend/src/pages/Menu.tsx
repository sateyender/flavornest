import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/contexts/CartContext";
import { type MenuItem, getMenuItems } from "@/store/restaurantData";
import { Search, ShoppingCart, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const CATEGORIES = ["All", "Pizza", "Burger", "Drinks", "Desserts"];

const CATEGORY_COLORS: Record<string, string> = {
  Pizza: "category-pizza",
  Burger: "category-burger",
  Drinks: "category-drinks",
  Desserts: "category-desserts",
};

const CATEGORY_EMOJI: Record<string, string> = {
  Pizza: "🍕",
  Burger: "🍔",
  Drinks: "🥤",
  Desserts: "🍰",
};

export default function Menu() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const { addItem } = useCart();

  useEffect(() => {
    const timer = setTimeout(() => {
      setItems(getMenuItems().filter((i) => i.available));
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const filtered = items.filter((item) => {
    const matchCat =
      activeCategory === "All" || item.category === activeCategory;
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen pt-20 pb-16">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/10 to-transparent py-12 px-4 text-center">
        <Badge variant="outline" className="mb-3">
          Our Menu
        </Badge>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mb-2">
          Explore Our Flavors
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          From crispy pizzas to indulgent desserts, discover something for every
          craving
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4">
        {/* Search + Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search dishes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              data-ocid="menu.search_input"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Filter:</span>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 flex-wrap mb-8">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={activeCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(cat)}
              data-ocid="menu.tab"
              className="rounded-full"
            >
              {cat !== "All" && (
                <span className="mr-1">{CATEGORY_EMOJI[cat]}</span>
              )}
              {cat}
            </Button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            data-ocid="menu.loading_state"
          >
            {[0, 1, 2, 3, 4, 5, 6, 7].map((skIdx) => (
              <Card key={skIdx} className="overflow-hidden">
                <Skeleton className="h-44 w-full" />
                <CardContent className="p-4">
                  <Skeleton className="h-4 w-16 mb-2" />
                  <Skeleton className="h-5 w-full mb-1" />
                  <Skeleton className="h-4 w-3/4 mb-3" />
                  <Skeleton className="h-9 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-20" data-ocid="menu.empty_state">
            <span className="text-6xl mb-4 block">🍽️</span>
            <h3 className="font-display text-xl font-semibold mb-2">
              No dishes found
            </h3>
            <p className="text-muted-foreground">
              Try a different category or search term
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setActiveCategory("All");
                setSearch("");
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}

        {/* Grid */}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((item, idx) => (
              <Card
                key={item.id}
                className="overflow-hidden group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                data-ocid={`menu.item.${idx + 1}`}
              >
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className={`w-full h-44 ${CATEGORY_COLORS[item.category] ?? "bg-muted"} flex items-center justify-center`}
                  >
                    <span className="text-6xl">
                      {CATEGORY_EMOJI[item.category] ?? "🍽️"}
                    </span>
                  </div>
                )}
                <CardContent className="p-4">
                  <Badge variant="secondary" className="text-xs mb-2">
                    {item.category}
                  </Badge>
                  <h3 className="font-display text-base font-semibold mb-1 line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="text-muted-foreground text-xs mb-4 line-clamp-2">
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
        )}
      </div>
    </div>
  );
}
