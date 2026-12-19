import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { GuildFeature } from "../../../guilds/base/enums/GuildFeature"

/**
 * @summary Current account guild listing entry.
 * @description Contains partial guild data and the authenticated account's membership permissions.
 */
interface ICurrentUserGuild {
    /**
     * @summary Guild identifier.
     * @description Can be passed to GuildManager.fetch for the guild snapshot.
     */
    readonly id: Snowflake

    /**
     * @summary Guild name.
     * @description Contains the guild display name.
     */
    readonly name: string

    /**
     * @summary Guild icon hash.
     * @description Null indicates no configured icon.
     */
    readonly icon: string | null

    /**
     * @summary Guild banner hash.
     * @description Null indicates no configured banner.
     */
    readonly banner?: string | null

    /**
     * @summary Guild ownership.
     * @description Indicates whether the current account owns the guild.
     */
    readonly owner: boolean

    /**
     * @summary Guild permissions.
     * @description Contains the account's guild permission bitfield as a decimal string.
     */
    readonly permissions: string

    /**
     * @summary Guild features.
     * @description Lists features available to the guild.
     */
    readonly features: readonly GuildFeature[]

    /**
     * @summary Approximate member count.
     * @description Included when Discord supplies requested counts.
     */
    readonly approximate_member_count?: number | null

    /**
     * @summary Approximate presence count.
     * @description Included when Discord supplies requested counts.
     */
    readonly approximate_presence_count?: number | null
}

export type { ICurrentUserGuild }
