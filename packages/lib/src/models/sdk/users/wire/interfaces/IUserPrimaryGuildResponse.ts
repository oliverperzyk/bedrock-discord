import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Primary guild identity wire payload.
 * @description Describes a user's displayed guild tag.
 */
interface IUserPrimaryGuildResponse {
    /**
     * @summary Identity guild ID.
     * @description Identifies the guild supplying the tag, or null if cleared.
     */
    readonly identity_guild_id: Snowflake | null

    /**
     * @summary Identity display state.
     * @description Can be false when hidden or null when Discord clears the identity.
     */
    readonly identity_enabled: boolean | null

    /**
     * @summary Displayed guild tag.
     * @description Contains the configured tag text when available.
     */
    readonly tag: string | null

    /**
     * @summary Guild tag badge.
     * @description Contains the CDN asset hash when available.
     */
    readonly badge: string | null
}

export type { IUserPrimaryGuildResponse }
