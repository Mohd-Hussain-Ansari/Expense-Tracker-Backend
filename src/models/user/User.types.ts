export enum UserRole {
    USER = "user",
    ADMIN = "admin",
}

export interface IUser {
    email: string;
    password: string;
    name: string;
    createdAt?: Date;
    updatedAt?: Date;
}
