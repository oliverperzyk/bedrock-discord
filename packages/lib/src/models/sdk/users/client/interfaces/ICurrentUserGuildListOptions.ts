import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Current bot guild listing options.
 * @description Controls a single page of the bot's guild memberships.
 */
interface ICurrentUserGuildListOptions {
    /**
     * @summary Before cursor.
     * @description Returns guilds before the supplied guild ID.
     */
    readonly before?: Snowflake

    /**
     * @summary After cursor.
     * @description Returns guilds after the supplied guild ID.
     */
    readonly after?: Snowflake

    /**
     * @summary Page size.
     * @description Discord accepts up to 200 guilds per page.
     */
    readonly limit?: number

    /**
     * @summary Large bot shard selector.
     * @description Uses a session-start concurrency bucket when large bot sharding applies.
     */
    readonly shard?: number

    /**
     * @summary Approximate counts.
     * @description Requests approximate member and presence counts.
     */
    readonly withCounts?: boolean
}

export type { ICurrentUserGuildListOptions }
