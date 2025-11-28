export interface CreateUserDTO {
    username: string;
    password: string;
    fullName?: string;
    role?: string;
}
export declare function createUser(data: CreateUserDTO): Promise<any>;
export declare function findUser(username: string): Promise<any>;
//# sourceMappingURL=user.service.d.ts.map