import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UserProfile {
    username: string;
    email: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface MenuItem {
    id: bigint;
    name: string;
    category: string;
    description: string;
    price: number;
    imageId: string;
    available: boolean;
}
export interface OrderItem {
    itemId: bigint;
    name: string;
    quantity: bigint;
    unitPrice: number;
}
export interface Order {
    id: bigint;
    customerName: string;
    phone: string;
    address: string;
    items: Array<OrderItem>;
    totalAmount: number;
    couponCode: string;
    discountAmount: number;
    status: string;
    timestamp: bigint;
}
export interface Reservation {
    id: bigint;
    name: string;
    phone: string;
    date: string;
    time: string;
    partySize: bigint;
    specialRequests: string;
    status: string;
}
export interface Coupon {
    code: string;
    discountPercent: bigint;
    active: boolean;
}
export interface ContactMessage {
    id: bigint;
    name: string;
    email: string;
    message: string;
}
export interface backendInterface {
    // Auth
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllProfiles(): Promise<Array<UserProfile>>;
    getCallerUserRole(): Promise<UserRole>;
    getProfile(user: Principal): Promise<UserProfile>;
    isCallerAdmin(): Promise<boolean>;
    isRegistered(): Promise<boolean>;
    register(username: string, email: string): Promise<void>;
    // Init
    initialize(): Promise<void>;
    // Menu
    getMenuItems(): Promise<Array<MenuItem>>;
    addMenuItem(name: string, category: string, description: string, price: number, imageId: string): Promise<bigint>;
    updateMenuItem(id: bigint, name: string, category: string, description: string, price: number, imageId: string, available: boolean): Promise<void>;
    deleteMenuItem(id: bigint): Promise<void>;
    // Orders
    placeOrder(customerName: string, phone: string, address: string, items: Array<OrderItem>, totalAmount: number, couponCode: string, discountAmount: number): Promise<bigint>;
    getAllOrders(): Promise<Array<Order>>;
    updateOrderStatus(id: bigint, status: string): Promise<void>;
    // Reservations
    createReservation(name: string, phone: string, date: string, time: string, partySize: bigint, specialRequests: string): Promise<bigint>;
    getAllReservations(): Promise<Array<Reservation>>;
    updateReservationStatus(id: bigint, status: string): Promise<void>;
    // Coupons
    validateCoupon(code: string): Promise<Option<Coupon>>;
    addCoupon(code: string, discountPercent: bigint): Promise<void>;
    toggleCoupon(code: string): Promise<void>;
    getAllCoupons(): Promise<Array<Coupon>>;
    // Contact
    submitContact(name: string, email: string, message: string): Promise<void>;
    getAllContactMessages(): Promise<Array<ContactMessage>>;
    // Blob storage
    uploadFile(filename: string, contentType: string, data: Uint8Array): Promise<string>;
    getFileURL(id: string): Promise<string>;
}
