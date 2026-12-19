import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary MessageList options.
 * @description Selects one snowflake cursor and a page size up to 100.
 */
interface IMessageListOptions {
    readonly limit?: number
    readonly before?: Snowflake
    readonly after?: Snowflake
    readonly around?: Snowflake
}

export type { IMessageListOptions }
