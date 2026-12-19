import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IUserAvatarDecorationDataResponse } from "./IUserAvatarDecorationDataResponse"
import type { IUserCollectiblesResponse } from "./IUserCollectiblesResponse"
import type { IUserPrimaryGuildResponse } from "./IUserPrimaryGuildResponse"

/**
 * @summary Public user wire payload.
 * @description Requires the account ID and allows embedded resources to omit profile fields.
 */
interface IPartialUserResponse {
    /**
     * @summary Account identifier.
     * @description Discord snowflake shared by the account and its guild memberships.
     */
    readonly id: Snowflake

    /**
     * @summary Account username.
     * @description Contains the Discord username supplied by the endpoint.
     */
    readonly username?: string

    /**
     * @summary Legacy username discriminator.
     * @description Uses zero for accounts with a migrated username.
     */
    readonly discriminator?: string

    /**
     * @summary Global display name.
     * @description Null means the account has no configured display name.
     */
    readonly global_name?: string | null

    /**
     * @summary Account avatar hash.
     * @description Null indicates a default avatar.
     */
    readonly avatar?: string | null

    /**
     * @summary Bot account.
     * @description Indicates whether the account belongs to an application.
     */
    readonly bot?: boolean

    /**
     * @summary Discord system account.
     * @description Indicates whether Discord operates the account.
     */
    readonly system?: boolean

    /**
     * @summary Account banner hash.
     * @description Null means no banner is configured.
     */
    readonly banner?: string | null

    /**
     * @summary Profile accent color.
     * @description Contains a packed RGB value, or null when unset.
     */
    readonly accent_color?: number | null

    /**
     * @summary Public account flags.
     * @description Bitfield for public badges and capabilities.
     */
    readonly public_flags?: number

    /**
     * @summary Account flags.
     * @description Carries the account bitfield when supplied in a public user response.
     */
    readonly flags?: number

    /**
     * @summary Equipped avatar decoration.
     * @description Null means the account has no equipped decoration.
     */
    readonly avatar_decoration_data?: IUserAvatarDecorationDataResponse | null

    /**
     * @summary Equipped profile collectibles.
     * @description Includes nameplate data when supplied.
     */
    readonly collectibles?: IUserCollectiblesResponse | null

    /**
     * @summary Primary guild identity.
     * @description Contains the guild tag data when available.
     */
    readonly primary_guild?: IUserPrimaryGuildResponse | null
}

export type { IPartialUserResponse }
