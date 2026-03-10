import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  type ContactMessage,
  type Coupon,
  type MenuItem,
  type Order,
  type Reservation,
  addCoupon,
  addMenuItem,
  adminLogin,
  deleteMenuItem,
  getContactMessages,
  getCoupons,
  getMenuItems,
  getOrders,
  getReservations,
  isAdminLoggedIn,
  saveMenuItems,
  setAdminLoggedIn,
  toggleCoupon,
  updateMenuItem,
  updateOrderStatus,
  updateReservationStatus,
} from "@/store/restaurantData";
import {
  ChevronDown,
  Edit2,
  Eye,
  Loader2,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const STATUS_COLORS: Record<string, string> = {
  Pending: "bg-yellow-500/15 text-yellow-600 dark:text-yellow-400",
  Confirmed: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  Preparing: "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  "Out for Delivery": "bg-purple-500/15 text-purple-600 dark:text-purple-400",
  Delivered: "bg-green-500/15 text-green-600 dark:text-green-400",
  Cancelled: "bg-red-500/15 text-red-600 dark:text-red-400",
};

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];
const RES_STATUSES = ["Pending", "Confirmed", "Cancelled"];
const CATEGORIES = ["Pizza", "Burger", "Drinks", "Desserts"];

interface ItemFormState {
  name: string;
  category: string;
  description: string;
  price: string;
  imageUrl: string;
  available: boolean;
}

const EMPTY_FORM: ItemFormState = {
  name: "",
  category: "Pizza",
  description: "",
  price: "",
  imageUrl: "",
  available: true,
};

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(() => isAdminLoggedIn());
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [menuItems, setMenuItemsState] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<ItemFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponDiscount, setNewCouponDiscount] = useState("");

  useEffect(() => {
    if (loggedIn) {
      setMenuItemsState(getMenuItems());
      setOrders(getOrders());
      setReservations(getReservations());
      setCoupons(getCoupons());
      setMessages(getContactMessages());
    }
  }, [loggedIn]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminLogin(password)) {
      setAdminLoggedIn(true);
      setLoggedIn(true);
      setLoginError("");
      toast.success("Welcome, Admin!");
    } else {
      setLoginError("Invalid password. Hint: admin123");
    }
  };

  const handleLogout = () => {
    setAdminLoggedIn(false);
    setLoggedIn(false);
    setPassword("");
  };

  const openAdd = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };
  const openEdit = (item: MenuItem) => {
    setEditItem(item);
    setForm({
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price.toString(),
      imageUrl: item.imageUrl,
      available: item.available,
    });
    setDialogOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    const price = Number.parseFloat(form.price);
    if (Number.isNaN(price) || price <= 0) {
      toast.error("Invalid price");
      setSaving(false);
      return;
    }
    if (editItem) {
      updateMenuItem({ ...editItem, ...form, price });
    } else {
      addMenuItem({ ...form, price });
    }
    setMenuItemsState(getMenuItems());
    setDialogOpen(false);
    setSaving(false);
    toast.success(editItem ? "Item updated" : "Item added");
  };

  const handleDelete = (id: number, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    deleteMenuItem(id);
    setMenuItemsState(getMenuItems());
    toast.success("Item deleted");
  };

  const handleOrderStatus = (id: number, status: string) => {
    updateOrderStatus(id, status);
    setOrders(getOrders());
    toast.success("Order status updated");
  };

  const handleResStatus = (id: number, status: string) => {
    updateReservationStatus(id, status);
    setReservations(getReservations());
    toast.success("Reservation status updated");
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode || !newCouponDiscount) return;
    addCoupon(newCouponCode, Number.parseInt(newCouponDiscount));
    setCoupons(getCoupons());
    setNewCouponCode("");
    setNewCouponDiscount("");
    toast.success("Coupon added");
  };

  const handleToggleCoupon = (code: string) => {
    toggleCoupon(code);
    setCoupons(getCoupons());
  };

  // LOGIN SCREEN
  if (!loggedIn) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center px-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <ShieldCheck className="w-10 h-10 mx-auto text-primary mb-2" />
            <CardTitle className="font-display text-2xl">Admin Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="admin-pass">Password</Label>
                <Input
                  id="admin-pass"
                  type="password"
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="mt-1"
                  data-ocid="admin.input"
                />
              </div>
              {loginError && (
                <p className="text-destructive text-sm">{loginError}</p>
              )}
              <Button
                type="submit"
                className="w-full"
                data-ocid="admin.submit_button"
              >
                Sign In
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ADMIN PANEL
  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
            <p className="text-muted-foreground">Manage your restaurant</p>
          </div>
          <Button variant="outline" onClick={handleLogout} size="sm">
            Logout
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Menu Items", value: menuItems.length },
            { label: "Total Orders", value: orders.length },
            { label: "Reservations", value: reservations.length },
            { label: "Messages", value: messages.length },
          ].map((stat) => (
            <Card key={stat.label} className="text-center p-4">
              <p className="text-3xl font-bold text-primary font-display">
                {stat.value}
              </p>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="menu">
          <TabsList
            className="mb-6 flex-wrap h-auto gap-1"
            data-ocid="admin.tab"
          >
            <TabsTrigger value="menu" data-ocid="admin.tab">
              Menu Items
            </TabsTrigger>
            <TabsTrigger value="orders" data-ocid="admin.tab">
              Orders ({orders.length})
            </TabsTrigger>
            <TabsTrigger value="reservations" data-ocid="admin.tab">
              Reservations
            </TabsTrigger>
            <TabsTrigger value="coupons" data-ocid="admin.tab">
              Coupons
            </TabsTrigger>
            <TabsTrigger value="messages" data-ocid="admin.tab">
              Messages
            </TabsTrigger>
          </TabsList>

          {/* MENU */}
          <TabsContent value="menu">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-display text-xl font-semibold">
                Menu Items ({menuItems.length})
              </h2>
              <Button
                onClick={openAdd}
                className="gap-2"
                data-ocid="admin.open_modal_button"
              >
                <Plus className="w-4 h-4" /> Add Item
              </Button>
            </div>
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {menuItems.map((item, idx) => (
                    <TableRow
                      key={item.id}
                      data-ocid={`admin.table.row.${idx + 1}`}
                    >
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.category}</Badge>
                      </TableCell>
                      <TableCell className="text-primary font-bold">
                        ${item.price.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            item.available
                              ? "bg-green-500/15 text-green-600 dark:text-green-400"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {item.available ? "Available" : "Unavailable"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(item)}
                            data-ocid={`admin.edit_button.${idx + 1}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(item.id, item.name)}
                            data-ocid={`admin.delete_button.${idx + 1}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          {/* ORDERS */}
          <TabsContent value="orders">
            <h2 className="font-display text-xl font-semibold mb-4">
              Customer Orders
            </h2>
            {orders.length === 0 ? (
              <div
                className="text-center py-16 text-muted-foreground"
                data-ocid="admin.orders.empty_state"
              >
                <Eye className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No orders yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order, idx) => (
                  <Card
                    key={order.id}
                    data-ocid={`admin.orders.item.${idx + 1}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="font-bold">
                            Order #{order.id} — {order.customerName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {order.phone} • {order.address}
                          </p>
                          <p className="text-sm mt-1">
                            {order.items
                              .map((i) => `${i.name} x${i.quantity}`)
                              .join(", ")}
                          </p>
                          {order.couponCode && (
                            <p className="text-xs text-green-600 dark:text-green-400">
                              Coupon: {order.couponCode} (-$
                              {order.discountAmount.toFixed(2)})
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <p className="font-bold text-primary">
                            ${order.totalAmount.toFixed(2)}
                          </p>
                          <Badge className={STATUS_COLORS[order.status] ?? ""}>
                            {order.status}
                          </Badge>
                          <Select
                            value={order.status}
                            onValueChange={(v) =>
                              handleOrderStatus(order.id, v)
                            }
                          >
                            <SelectTrigger
                              className="w-44 h-8 text-xs"
                              data-ocid="admin.select"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {ORDER_STATUSES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* RESERVATIONS */}
          <TabsContent value="reservations">
            <h2 className="font-display text-xl font-semibold mb-4">
              Reservations
            </h2>
            {reservations.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Eye className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No reservations yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Guest</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Party</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Update</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reservations.map((r, idx) => (
                      <TableRow
                        key={r.id}
                        data-ocid={`admin.reservations.item.${idx + 1}`}
                      >
                        <TableCell>{r.id}</TableCell>
                        <TableCell>
                          <p className="font-medium">{r.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {r.phone}
                          </p>
                        </TableCell>
                        <TableCell>
                          {r.date} {r.time}
                        </TableCell>
                        <TableCell>{r.partySize} guests</TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[r.status] ?? ""}>
                            {r.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Select
                            value={r.status}
                            onValueChange={(v) => handleResStatus(r.id, v)}
                          >
                            <SelectTrigger
                              className="w-32 h-8 text-xs"
                              data-ocid="admin.select"
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {RES_STATUSES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {s}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </TabsContent>

          {/* COUPONS */}
          <TabsContent value="coupons">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold">
                Discount Coupons
              </h2>
            </div>
            <Card className="mb-6">
              <CardContent className="p-4">
                <form
                  onSubmit={handleAddCoupon}
                  className="flex flex-wrap gap-3 items-end"
                >
                  <div className="flex-1 min-w-32">
                    <Label className="text-xs">Code</Label>
                    <Input
                      placeholder="SUMMER30"
                      value={newCouponCode}
                      onChange={(e) =>
                        setNewCouponCode(e.target.value.toUpperCase())
                      }
                      className="mt-1"
                      data-ocid="admin.coupon.input"
                    />
                  </div>
                  <div className="w-28">
                    <Label className="text-xs">Discount %</Label>
                    <Input
                      type="number"
                      min="1"
                      max="100"
                      placeholder="30"
                      value={newCouponDiscount}
                      onChange={(e) => setNewCouponDiscount(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <Button type="submit" className="gap-2">
                    <Plus className="w-4 h-4" /> Add
                  </Button>
                </form>
              </CardContent>
            </Card>
            <div className="space-y-3">
              {coupons.map((c, idx) => (
                <Card key={c.code} data-ocid={`admin.coupons.item.${idx + 1}`}>
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Tag className="w-4 h-4 text-primary" />
                      <div>
                        <p className="font-mono font-bold">{c.code}</p>
                        <p className="text-sm text-muted-foreground">
                          {c.discountPercent}% discount
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        className={
                          c.active
                            ? "bg-green-500/15 text-green-600 dark:text-green-400"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {c.active ? "Active" : "Inactive"}
                      </Badge>
                      <Switch
                        checked={c.active}
                        onCheckedChange={() => handleToggleCoupon(c.code)}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* MESSAGES */}
          <TabsContent value="messages">
            <h2 className="font-display text-xl font-semibold mb-4">
              Contact Messages
            </h2>
            {messages.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Eye className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No messages yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg, idx) => (
                  <Card
                    key={msg.id}
                    data-ocid={`admin.messages.item.${idx + 1}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex flex-wrap justify-between gap-2 mb-2">
                        <div>
                          <p className="font-semibold">{msg.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {msg.email}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm">{msg.message}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Add/Edit Item Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg" data-ocid="admin.modal">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editItem ? "Edit Menu Item" : "Add Menu Item"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveItem} className="space-y-4">
            <div>
              <Label>Name *</Label>
              <Input
                placeholder="Margherita Pizza"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                required
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category *</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Price ($) *</Label>
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="12.99"
                  value={form.price}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, price: e.target.value }))
                  }
                  required
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Description</Label>
              <Textarea
                placeholder="Describe the dish..."
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={3}
                className="mt-1 resize-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="item-available"
                checked={form.available}
                onCheckedChange={(v) =>
                  setForm((f) => ({ ...f, available: v }))
                }
              />
              <Label htmlFor="item-available">Available</Label>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                data-ocid="admin.modal.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                data-ocid="admin.modal.save_button"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                {editItem ? "Save Changes" : "Add Item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
