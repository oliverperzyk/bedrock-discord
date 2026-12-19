import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Guild message search query.
 * @description Filters and paginates Discord’s indexed message search.
 */
interface IMessageSearchOptions {
    readonly limit?: number
    readonly offset?: number
    readonly maxId?: Snowflake
    readonly minId?: Snowflake
    readonly slop?: number
    readonly content?: string
    readonly channelId?: readonly Snowflake[]
    readonly authorType?: readonly string[]
    readonly authorId?: readonly Snowflake[]
    readonly mentions?: readonly Snowflake[]
    readonly mentionsRoleId?: readonly Snowflake[]
    readonly mentionEveryone?: boolean
    readonly repliedToUserId?: readonly Snowflake[]
    readonly repliedToMessageId?: readonly Snowflake[]
    readonly pinned?: boolean
    readonly has?: readonly string[]
    readonly embedType?: readonly string[]
    readonly embedProvider?: readonly string[]
    readonly linkHostname?: readonly string[]
    readonly attachmentFilename?: readonly string[]
    readonly attachmentExtension?: readonly string[]
    readonly sortBy?: "timestamp" | "relevance"
    readonly sortOrder?: "asc" | "desc"
    readonly includeNsfw?: boolean
}

export type { IMessageSearchOptions }
