import { Service, signal } from '@angular/core';
import type {
    LoginCredentials,
    RegisterAdminData,
    RegisterCustomerData,
    UpdateProfileData,
    UserProfile,
} from '../Models/users.model';

type DemoAccount = {
    profile: UserProfile;
    demoPassword: string;
};

const DEMO_ADMIN: DemoAccount = {
    profile: {
        id: 'demo-admin',
        name: 'Demo Admin',
        email: 'admin@admin.pl',
        role: 'admin',
    },
    demoPassword: 'admin',
};

@Service()
export class User {
    readonly currentUser = signal<UserProfile | null>(null);
    private readonly accounts = signal<DemoAccount[]>([DEMO_ADMIN]);

    private normalizeEmail(email: string): string {
        return email.trim().toLocaleLowerCase();
    }

    private emailExists(email: string, exceptId?: string): boolean {
        const normalizedEmail = this.normalizeEmail(email);
        return this.accounts().some(
            account => account.profile.id !== exceptId
                && this.normalizeEmail(account.profile.email) === normalizedEmail,
        );
    }

    registerCustomer(data: RegisterCustomerData): boolean {
        const normalizedEmail = this.normalizeEmail(data.email);
        if (this.emailExists(normalizedEmail)) {
            return false;
        }

        const profile: UserProfile = {
            id: globalThis.crypto.randomUUID(),
            name: data.name.trim(),
            email: normalizedEmail,
            ...(data.phone ? { phone: data.phone } : {}),
            role: 'customer',
            deliveryAddress: { ...data.deliveryAddress },
        };

        this.accounts.update(accounts => [
            ...accounts,
            { profile, demoPassword: data.password },
        ]);

        return true;
    }

    createAdmin(data: RegisterAdminData): boolean {
        if (this.currentUser()?.role !== 'admin' || this.emailExists(data.email)) {
            return false;
        }

        const profile: UserProfile = {
            id: globalThis.crypto.randomUUID(),
            name: data.name.trim(),
            email: this.normalizeEmail(data.email),
            ...(data.phone?.trim() ? { phone: data.phone.trim() } : {}),
            role: 'admin',
        };

        this.accounts.update(accounts => [...accounts, { profile, demoPassword: data.password }]);
        return true;
    }

    getUsers(): UserProfile[] {
        return this.accounts().map(account => account.profile);
    }

    updateProfile(data: UpdateProfileData): 'updated' | 'email-taken' | 'invalid-profile' | 'invalid-address' | 'unauthenticated' {
        const currentUser = this.currentUser();
        if (!currentUser) {
            return 'unauthenticated';
        }

        if (!(data.name ?? currentUser.name).trim() || !(data.email ?? currentUser.email).trim()) {
            return 'invalid-profile';
        }

        if (this.emailExists(data.email ?? currentUser.email, currentUser.id)) {
            return 'email-taken';
        }

        let updatedProfile: UserProfile;
        if (currentUser.role === 'customer') {
            const deliveryAddress = data.deliveryAddress ?? currentUser.deliveryAddress;
            if (
                !deliveryAddress.street.trim()
                || !deliveryAddress.buildingNumber.trim()
                || !deliveryAddress.postalCode.trim()
                || !deliveryAddress.city.trim()
            ) {
                return 'invalid-address';
            }

            updatedProfile = {
                ...currentUser,
                name: (data.name ?? currentUser.name).trim(),
                email: this.normalizeEmail(data.email ?? currentUser.email),
                ...(data.phone?.trim() ? { phone: data.phone.trim() } : { phone: undefined }),
                deliveryAddress: { ...deliveryAddress },
            };
        } else {
            updatedProfile = {
                ...currentUser,
                name: (data.name ?? currentUser.name).trim(),
                email: this.normalizeEmail(data.email ?? currentUser.email),
                ...(data.phone?.trim() ? { phone: data.phone.trim() } : { phone: undefined }),
            };
        }

        this.accounts.update(accounts => accounts.map(account =>
            account.profile.id === currentUser.id
                ? { ...account, profile: updatedProfile }
                : account,
        ));
        this.currentUser.set(updatedProfile);
        return 'updated';
    }

    resetPassword(id: string, password: string): boolean {
        if (this.currentUser()?.role !== 'admin' || this.currentUser()?.id === id || password.length < 8) {
            return false;
        }

        let accountFound = false;
        this.accounts.update(accounts => accounts.map(account => {
            if (account.profile.id !== id) {
                return account;
            }

            accountFound = true;
            return { ...account, demoPassword: password };
        }));
        return accountFound;
    }

    deleteUser(id: string): boolean {
        if (this.currentUser()?.role !== 'admin' || this.currentUser()?.id === id) {
            return false;
        }

        const exists = this.accounts().some(account => account.profile.id === id);
        if (!exists) {
            return false;
        }

        this.accounts.update(accounts => accounts.filter(account => account.profile.id !== id));
        return true;
    }

    login(credentials: LoginCredentials): boolean {
        const normalizedEmail = this.normalizeEmail(credentials.email);
        const account = this.accounts().find(
            candidate => this.normalizeEmail(candidate.profile.email) === normalizedEmail,
        );

        if (!account || account.demoPassword !== credentials.password) {
            return false;
        }

        this.currentUser.set(account.profile);
        return true;
    }

    logout(): void {
        this.currentUser.set(null);
    }
}
