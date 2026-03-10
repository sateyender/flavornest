import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/contexts/CartContext";
import { placeOrder, validateCoupon } from "@/store/restaurantData";
import { Loader2, Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

export default function Cart() {
  const {
    items,
    coupon,
    setCoupon,
    removeItem,
    updateQuantity,
    clearCart,
    subtotal,
    discountAmount,
    total,
    itemCount,
  } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);

  const handleApplyCoupon = () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setTimeout(() => {
      const c = validateCoupon(couponInput.trim());
      if (c) {
        setCoupon({ code: c.code, discount: c.discountPercent });
        toast.success(`Coupon applied! ${c.discountPercent}% off`);
      } else {
        toast.error("Invalid or expired coupon");
      }
      setCouponLoading(false);
    }, 500);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !address.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 800));
    const order = placeOrder({
      customerName: name,
      phone,
      address,
      items: items.map((i) => ({
        itemId: i.id,
        name: i.name,
        quantity: i.quantity,
        unitPrice: i.price,
      })),
      totalAmount: total,
      couponCode: coupon?.code ?? "",
      discountAmount,
      status: "Pending",
    });
    setOrderId(order.id);
    clearCart();
    setPlacing(false);
    setSuccess(true);
  };

  if (success) {
    return (
      <div
        className="min-h-screen pt-20 flex items-center justify-center px-4"
        data-ocid="checkout.success_state"
      >
        <div className="text-center max-w-md">
          <div className="text-7xl mb-6">🎉</div>
          <h2 className="font-display text-3xl font-bold mb-2">
            Order Placed!
          </h2>
          <p className="text-muted-foreground mb-2">
            Your order #{orderId} has been received.
          </p>
          <p className="text-muted-foreground mb-8">
            We'll have it ready in approximately 30 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/menu">
              <Button className="w-full sm:w-auto">Order More</Button>
            </Link>
            <Link to="/">
              <Button variant="outline" className="w-full sm:w-auto">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            Your Cart
          </h1>
          <p className="text-muted-foreground mt-1">
            {itemCount} item{itemCount !== 1 ? "s" : ""} in your order
          </p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-20" data-ocid="cart.empty_state">
            <ShoppingBag className="w-20 h-20 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-display text-2xl font-semibold mb-2">
              Your cart is empty
            </h3>
            <p className="text-muted-foreground mb-6">
              Looks like you haven't added anything yet.
            </p>
            <Link to="/menu">
              <Button size="lg">Browse Menu</Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-3 space-y-4">
              {items.map((item, idx) => (
                <Card key={item.id} data-ocid={`cart.item.${idx + 1}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-14 h-14 rounded-lg ${
                          {
                            Pizza: "category-pizza",
                            Burger: "category-burger",
                            Drinks: "category-drinks",
                            Desserts: "category-desserts",
                          }[item.category] ?? "bg-muted"
                        } flex items-center justify-center shrink-0`}
                      >
                        <span className="text-2xl">
                          {{
                            Pizza: "🍕",
                            Burger: "🍔",
                            Drinks: "🥤",
                            Desserts: "🍰",
                          }[item.category] ?? "🍽️"}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate">{item.name}</h4>
                        <p className="text-primary font-bold">
                          ${item.price.toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          data-ocid={`cart.decrease_button.${idx + 1}`}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          data-ocid={`cart.increase_button.${idx + 1}`}
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="text-right min-w-[60px]">
                        <p className="font-bold">
                          ${(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={() => {
                          removeItem(item.id);
                          toast.success("Item removed");
                        }}
                        data-ocid={`cart.delete_button.${idx + 1}`}
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {/* Coupon */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Tag className="w-4 h-4 text-primary" />
                    <span className="font-medium">Have a coupon?</span>
                  </div>
                  {coupon ? (
                    <div className="flex items-center justify-between bg-primary/10 rounded-lg px-4 py-2">
                      <span className="text-primary font-medium">
                        {coupon.code} ({coupon.discount}% off)
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCoupon(null);
                          setCouponInput("");
                        }}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter coupon code"
                        value={couponInput}
                        onChange={(e) =>
                          setCouponInput(e.target.value.toUpperCase())
                        }
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleApplyCoupon()
                        }
                        data-ocid="cart.input"
                      />
                      <Button
                        onClick={handleApplyCoupon}
                        disabled={couponLoading}
                        data-ocid="cart.primary_button"
                      >
                        {couponLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Apply"
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Checkout Form + Summary */}
            <div className="lg:col-span-2">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="font-display">Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>${subtotal.toFixed(2)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span>Discount ({coupon?.discount}%)</span>
                        <span>-${discountAmount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Delivery</span>
                      <span className="text-green-600 dark:text-green-400">
                        Free
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between font-bold text-base">
                      <span>Total</span>
                      <span className="text-primary">${total.toFixed(2)}</span>
                    </div>
                  </div>

                  <Separator className="mb-4" />

                  <form onSubmit={handlePlaceOrder} className="space-y-3">
                    <div>
                      <Label htmlFor="checkout-name" className="text-xs">
                        Full Name *
                      </Label>
                      <Input
                        id="checkout-name"
                        placeholder="John Doe"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="mt-1"
                        data-ocid="checkout.input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="checkout-phone" className="text-xs">
                        Phone *
                      </Label>
                      <Input
                        id="checkout-phone"
                        type="tel"
                        placeholder="+1 555-000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                        className="mt-1"
                        data-ocid="checkout.phone_input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="checkout-address" className="text-xs">
                        Delivery Address *
                      </Label>
                      <Textarea
                        id="checkout-address"
                        placeholder="123 Main St, City, State"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                        rows={2}
                        className="mt-1 resize-none"
                        data-ocid="checkout.textarea"
                      />
                    </div>
                    {placing && (
                      <div
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                        data-ocid="checkout.loading_state"
                      >
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Placing your order...
                      </div>
                    )}
                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={placing}
                      data-ocid="checkout.submit_button"
                    >
                      {placing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : null}
                      Place Order • ${total.toFixed(2)}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
