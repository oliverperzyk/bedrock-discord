import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary MessageList options.
 * @description Selects one snowflake cursor and a page size up to 100.
 */
interface IMessageListOptions {
    /**
     * @summary Page size.
     * @description Caps the results returned in a single request.
     */
    readonly limit?: number
    /**
     * @summary Backward cursor.
     * @description Selects entries older than the supplied cursor.
     */
    readonly before?: Snowflake
    /**
     * @summary Forward cursor.
     * @description Selects entries newer than the supplied cursor.
     */
    readonly after?: Snowflake
    /**
     * @summary Centered cursor.
     * @description Selects messages around this message ID.
     */
    readonly around?: Snowflake
}

export type { IMessageListOptions }
