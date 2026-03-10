import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Float "mo:core/Float";
import Order "mo:core/Order";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // ===== TYPES =====

  public type MenuItem = {
    id : Nat;
    name : Text;
    category : Text;
    description : Text;
    price : Float;
    imageId : Text;
    available : Bool;
  };

  public type OrderItem = {
    itemId : Nat;
    name : Text;
    quantity : Nat;
    unitPrice : Float;
  };

  public type Order = {
    id : Nat;
    customerName : Text;
    phone : Text;
    address : Text;
    items : [OrderItem];
    totalAmount : Float;
    couponCode : Text;
    discountAmount : Float;
    status : Text;
    timestamp : Int;
  };

  public type Reservation = {
    id : Nat;
    name : Text;
    phone : Text;
    date : Text;
    time : Text;
    partySize : Nat;
    specialRequests : Text;
    status : Text;
  };

  public type Coupon = {
    code : Text;
    discountPercent : Nat;
    active : Bool;
  };

  public type ContactMessage = {
    id : Nat;
    name : Text;
    email : Text;
    message : Text;
  };

  public type UserProfile = {
    username : Text;
    email : Text;
  };

  module UserProfile {
    public func compare(a : UserProfile, b : UserProfile) : Order.Order {
      Text.compare(a.username, b.username);
    };
  };

  // ===== STATE =====

  var nextMenuId : Nat = 1;
  var nextOrderId : Nat = 1;
  var nextReservationId : Nat = 1;
  var nextContactId : Nat = 1;
  var initialized : Bool = false;

  let menuItems = Map.empty<Nat, MenuItem>();
  let orders = Map.empty<Nat, Order>();
  let reservations = Map.empty<Nat, Reservation>();
  let coupons = Map.empty<Text, Coupon>();
  let contactMessages = Map.empty<Nat, ContactMessage>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // ===== SEED DATA =====

  func seedData() {
    let seeds : [(Text, Text, Text, Float)] = [
      ("Margherita Pizza", "Pizza", "Classic tomato sauce, fresh mozzarella, and basil on a crispy crust", 12.99),
      ("BBQ Chicken Pizza", "Pizza", "Smoky BBQ sauce, grilled chicken, red onions, and cheddar cheese", 15.99),
      ("Classic Beef Burger", "Burger", "Juicy beef patty with lettuce, tomato, pickles and special sauce", 10.99),
      ("Crispy Chicken Burger", "Burger", "Golden fried chicken breast with coleslaw and honey mustard", 11.99),
      ("Mango Lassi", "Drinks", "Refreshing blend of ripe mangoes, yogurt, and a hint of cardamom", 4.99),
      ("Cold Brew Coffee", "Drinks", "Smooth slow-steeped cold brew served over ice with cream", 5.49),
      ("Chocolate Lava Cake", "Desserts", "Warm chocolate cake with a gooey molten center, served with vanilla ice cream", 7.99),
      ("Tiramisu", "Desserts", "Classic Italian dessert with espresso-soaked ladyfingers and mascarpone cream", 6.99)
    ];
    for ((name, cat, desc, price) in seeds.vals()) {
      menuItems.add(nextMenuId, { id = nextMenuId; name; category = cat; description = desc; price; imageId = ""; available = true });
      nextMenuId += 1;
    };
    coupons.add("WELCOME10", { code = "WELCOME10"; discountPercent = 10; active = true });
    coupons.add("SAVE20", { code = "SAVE20"; discountPercent = 20; active = true });
  };

  // ===== INIT =====

  public shared func initialize() : async () {
    if (not initialized) {
      seedData();
      initialized := true;
    };
  };

  // ===== MENU =====

  public query func getMenuItems() : async [MenuItem] {
    menuItems.values().toArray();
  };

  public shared ({ caller }) func addMenuItem(name : Text, category : Text, description : Text, price : Float, imageId : Text) : async Nat {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    let id = nextMenuId;
    menuItems.add(id, { id; name; category; description; price; imageId; available = true });
    nextMenuId += 1;
    id;
  };

  public shared ({ caller }) func updateMenuItem(id : Nat, name : Text, category : Text, description : Text, price : Float, imageId : Text, available : Bool) : async () {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    switch (menuItems.get(id)) {
      case (null) { Runtime.trap("Item not found") };
      case (?_) { menuItems.add(id, { id; name; category; description; price; imageId; available }) };
    };
  };

  public shared ({ caller }) func deleteMenuItem(id : Nat) : async () {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    ignore menuItems.remove(id);
  };

  // ===== ORDERS =====

  public shared func placeOrder(customerName : Text, phone : Text, address : Text, items : [OrderItem], totalAmount : Float, couponCode : Text, discountAmount : Float) : async Nat {
    let id = nextOrderId;
    orders.add(id, { id; customerName; phone; address; items; totalAmount; couponCode; discountAmount; status = "Pending"; timestamp = 0 });
    nextOrderId += 1;
    id;
  };

  public query func getAllOrders() : async [Order] {
    orders.values().toArray();
  };

  public shared ({ caller }) func updateOrderStatus(id : Nat, status : Text) : async () {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    switch (orders.get(id)) {
      case (null) { Runtime.trap("Order not found") };
      case (?o) { orders.add(id, { o with status }) };
    };
  };

  // ===== RESERVATIONS =====

  public shared func createReservation(name : Text, phone : Text, date : Text, time : Text, partySize : Nat, specialRequests : Text) : async Nat {
    let id = nextReservationId;
    reservations.add(id, { id; name; phone; date; time; partySize; specialRequests; status = "Pending" });
    nextReservationId += 1;
    id;
  };

  public query func getAllReservations() : async [Reservation] {
    reservations.values().toArray();
  };

  public shared ({ caller }) func updateReservationStatus(id : Nat, status : Text) : async () {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    switch (reservations.get(id)) {
      case (null) { Runtime.trap("Reservation not found") };
      case (?r) { reservations.add(id, { r with status }) };
    };
  };

  // ===== COUPONS =====

  public query func validateCoupon(code : Text) : async ?Coupon {
    switch (coupons.get(code)) {
      case (?c) { if (c.active) ?c else null };
      case (null) { null };
    };
  };

  public shared ({ caller }) func addCoupon(code : Text, discountPercent : Nat) : async () {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    coupons.add(code, { code; discountPercent; active = true });
  };

  public shared ({ caller }) func toggleCoupon(code : Text) : async () {
    if (not isCallerAdmin_(caller)) Runtime.trap("Admin only");
    switch (coupons.get(code)) {
      case (null) { Runtime.trap("Coupon not found") };
      case (?c) { coupons.add(code, { c with active = not c.active }) };
    };
  };

  public query func getAllCoupons() : async [Coupon] {
    coupons.values().toArray();
  };

  // ===== CONTACT =====

  public shared func submitContact(name : Text, email : Text, message : Text) : async () {
    contactMessages.add(nextContactId, { id = nextContactId; name; email; message });
    nextContactId += 1;
  };

  public query func getAllContactMessages() : async [ContactMessage] {
    contactMessages.values().toArray();
  };

  // ===== USER PROFILES =====

  public shared ({ caller }) func register(username : Text, email : Text) : async () {
    if (userProfiles.containsKey(caller)) Runtime.trap("Already registered");
    userProfiles.add(caller, { username; email });
  };

  public query ({ caller }) func isRegistered() : async Bool {
    userProfiles.containsKey(caller);
  };

  public query ({ caller }) func getProfile(user : Principal) : async UserProfile {
    switch (userProfiles.get(user)) {
      case (null) { Runtime.trap("User not found") };
      case (?p) { p };
    };
  };

  public query func getAllProfiles() : async [UserProfile] {
    // Fix M0237: compare argument is implicit and can be omitted
    userProfiles.values().toArray().sort();
  };

  // ===== HELPER =====

  // Synchronous admin check using AccessControl directly (no async needed)
  func isCallerAdmin_(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };
};
