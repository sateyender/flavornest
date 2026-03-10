// Local data store for restaurant (menu, orders, reservations, coupons, messages)
// Data is stored in localStorage for persistence.

export interface MenuItem {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  imageUrl: string;
  available: boolean;
}

export interface OrderItem {
  itemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  items: OrderItem[];
  totalAmount: number;
  couponCode: string;
  discountAmount: number;
  status: string;
  timestamp: number;
}

export interface Reservation {
  id: number;
  name: string;
  phone: string;
  date: string;
  time: string;
  partySize: number;
  specialRequests: string;
  status: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  active: boolean;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  message: string;
  timestamp: number;
}

const DEFAULT_MENU: MenuItem[] = [
  {
    id: 1,
    name: "Margherita Pizza",
    category: "Pizza",
    description:
      "Classic tomato sauce, fresh mozzarella, and basil on a crispy crust",
    price: 12.99,
    imageUrl: "/assets/generated/margherita-pizza.dim_600x400.jpg",
    available: true,
  },
  {
    id: 2,
    name: "BBQ Chicken Pizza",
    category: "Pizza",
    description:
      "Smoky BBQ sauce, grilled chicken, red onions, and cheddar cheese",
    price: 15.99,
    imageUrl: "/assets/generated/bbq-chicken-pizza.dim_600x400.jpg",
    available: true,
  },
  {
    id: 3,
    name: "Classic Beef Burger",
    category: "Burger",
    description:
      "Juicy beef patty with lettuce, tomato, pickles and special sauce",
    price: 10.99,
    imageUrl: "/assets/generated/classic-beef-burger.dim_600x400.jpg",
    available: true,
  },
  {
    id: 4,
    name: "Crispy Chicken Burger",
    category: "Burger",
    description: "Golden fried chicken breast with coleslaw and honey mustard",
    price: 11.99,
    imageUrl: "/assets/generated/crispy-chicken-burger.dim_600x400.jpg",
    available: true,
  },
  {
    id: 5,
    name: "Mango Lassi",
    category: "Drinks",
    description:
      "Refreshing blend of ripe mangoes, yogurt, and a hint of cardamom",
    price: 4.99,
    imageUrl: "/assets/generated/mango-lassi.dim_600x400.jpg",
    available: true,
  },
  {
    id: 6,
    name: "Cold Brew Coffee",
    category: "Drinks",
    description: "Smooth slow-steeped cold brew served over ice with cream",
    price: 5.49,
    imageUrl: "/assets/generated/cold-brew-coffee.dim_600x400.jpg",
    available: true,
  },
  {
    id: 7,
    name: "Chocolate Lava Cake",
    category: "Desserts",
    description:
      "Warm chocolate cake with a gooey molten center, served with vanilla ice cream",
    price: 7.99,
    imageUrl: "/assets/generated/chocolate-lava-cake.dim_600x400.jpg",
    available: true,
  },
  {
    id: 8,
    name: "Tiramisu",
    category: "Desserts",
    description:
      "Classic Italian dessert with espresso-soaked ladyfingers and mascarpone cream",
    price: 6.99,
    imageUrl: "/assets/generated/tiramisu.dim_600x400.jpg",
    available: true,
  },
];

const DEFAULT_COUPONS: Coupon[] = [
  { code: "WELCOME10", discountPercent: 10, active: true },
  { code: "SAVE20", discountPercent: 20, active: true },
];

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {}
}

// Menu
export function getMenuItems(): MenuItem[] {
  const stored = load<MenuItem[]>("fn-menu", DEFAULT_MENU);
  // Patch any items missing imageUrl with defaults
  const patched = stored.map((item) => {
    if (!item.imageUrl) {
      const def = DEFAULT_MENU.find((d) => d.id === item.id);
      if (def) return { ...item, imageUrl: def.imageUrl };
    }
    return item;
  });
  return patched;
}
export function saveMenuItems(items: MenuItem[]) {
  save("fn-menu", items);
}

export function addMenuItem(item: Omit<MenuItem, "id">): MenuItem {
  const items = getMenuItems();
  const id = items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
  const newItem = { ...item, id };
  saveMenuItems([...items, newItem]);
  return newItem;
}

export function updateMenuItem(updated: MenuItem) {
  const items = getMenuItems().map((i) => (i.id === updated.id ? updated : i));
  saveMenuItems(items);
}

export function deleteMenuItem(id: number) {
  saveMenuItems(getMenuItems().filter((i) => i.id !== id));
}

// Orders
export function getOrders(): Order[] {
  return load<Order[]>("fn-orders", []);
}
export function saveOrders(orders: Order[]) {
  save("fn-orders", orders);
}

export function placeOrder(order: Omit<Order, "id" | "timestamp">): Order {
  const orders = getOrders();
  const id = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1;
  const newOrder = { ...order, id, timestamp: Date.now() };
  saveOrders([...orders, newOrder]);
  return newOrder;
}

export function updateOrderStatus(id: number, status: string) {
  saveOrders(getOrders().map((o) => (o.id === id ? { ...o, status } : o)));
}

// Reservations
export function getReservations(): Reservation[] {
  return load<Reservation[]>("fn-reservations", []);
}
export function saveReservations(r: Reservation[]) {
  save("fn-reservations", r);
}

export function createReservation(
  r: Omit<Reservation, "id" | "status">,
): Reservation {
  const all = getReservations();
  const id = all.length > 0 ? Math.max(...all.map((x) => x.id)) + 1 : 1;
  const newR = { ...r, id, status: "Pending" };
  saveReservations([...all, newR]);
  return newR;
}

export function updateReservationStatus(id: number, status: string) {
  saveReservations(
    getReservations().map((r) => (r.id === id ? { ...r, status } : r)),
  );
}

// Coupons
export function getCoupons(): Coupon[] {
  return load<Coupon[]>("fn-coupons", DEFAULT_COUPONS);
}
export function saveCoupons(c: Coupon[]) {
  save("fn-coupons", c);
}

export function validateCoupon(code: string): Coupon | null {
  return (
    getCoupons().find((c) => c.code === code.toUpperCase() && c.active) ?? null
  );
}

export function addCoupon(code: string, discountPercent: number) {
  const coupons = getCoupons();
  if (coupons.find((c) => c.code === code.toUpperCase())) return;
  saveCoupons([
    ...coupons,
    { code: code.toUpperCase(), discountPercent, active: true },
  ]);
}

export function toggleCoupon(code: string) {
  saveCoupons(
    getCoupons().map((c) =>
      c.code === code ? { ...c, active: !c.active } : c,
    ),
  );
}

// Contact
export function getContactMessages(): ContactMessage[] {
  return load<ContactMessage[]>("fn-contacts", []);
}

export function submitContact(name: string, email: string, message: string) {
  const all = getContactMessages();
  const id = all.length > 0 ? Math.max(...all.map((x) => x.id)) + 1 : 1;
  save("fn-contacts", [
    ...all,
    { id, name, email, message, timestamp: Date.now() },
  ]);
}

// Admin auth (simple password)
const ADMIN_PASSWORD = "admin123";
export function adminLogin(password: string): boolean {
  return password === ADMIN_PASSWORD;
}
export function isAdminLoggedIn(): boolean {
  return localStorage.getItem("fn-admin") === "1";
}
export function setAdminLoggedIn(v: boolean) {
  if (v) localStorage.setItem("fn-admin", "1");
  else localStorage.removeItem("fn-admin");
}
