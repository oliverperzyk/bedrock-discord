import type { IPartialUserResponse } from "./IPartialUserResponse"

/**
 * @summary Full public user wire payload.
 * @description Requires the core identity fields documented for a full Discord user.
 */
interface IUserResponse extends IPartialUserResponse {
    /**
     * @summary Account username.
     * @description Contains the Discord username supplied by the endpoint.
     */
    readonly username: string

    /**
     * @summary Legacy username discriminator.
     * @description Uses zero for accounts with a migrated username.
     */
    readonly discriminator: string

    /**
     * @summary Global display name.
     * @description Null means the account has no configured display name.
     */
    readonly global_name: string | null

    /**
     * @summary Account avatar hash.
     * @description Null indicates a default avatar.
     */
    readonly avatar: string | null
}

export type { IUserResponse }
