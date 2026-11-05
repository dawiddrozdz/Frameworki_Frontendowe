export type UserRole = 'customer' | 'admin';

export type Address = {
    street: string;
    buildingNumber: string;
    apartmentNumber: string;
    postalCode: string;
    city: string;
};

type UserProfileBase = {
    id: string;
    name: string;
    email: string;
    phone?: string;
};

export type CustomerProfile = UserProfileBase & {
    role: 'customer';
    deliveryAddress: Address;
};

export type AdminProfile = UserProfileBase & {
    role: 'admin';
};

export type UserProfile = CustomerProfile | AdminProfile;

export type LoginCredentials = {
    email: string;
    password: string;
};

export type RegisterCustomerData = {
    name: string;
    email: string;
    password: string;
    phone?: string;
    deliveryAddress: Address;
};

export type RegisterAdminData = {
    name: string;
    email: string;
    password: string;
    phone?: string;
};

export type UpdateProfileData = {
    name?: string;
    email?: string;
    phone?: string;
    deliveryAddress?: Address;
};