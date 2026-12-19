import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Guild message search query.
 * @description Filters and paginates Discord’s indexed message search.
 */
interface IMessageSearchOptions {
    /**
     * @summary Page size.
     * @description Caps the results returned in a single request.
     */
    readonly limit?: number
    /**
     * @summary Search offset.
     * @description Skips the supplied number of indexed results.
     */
    readonly offset?: number
    /**
     * @summary Upper message bound.
     * @description Matches messages before this ID.
     */
    readonly maxId?: Snowflake
    /**
     * @summary Lower message bound.
     * @description Matches messages after this ID.
     */
    readonly minId?: Snowflake
    /**
     * @summary Token spacing.
     * @description Limits how many words can separate the search tokens.
     */
    readonly slop?: number
    /**
     * @summary Search text.
     * @description Matches indexed message content.
     */
    readonly content?: string
    /**
     * @summary Channel filter.
     * @description Restricts search to the supplied channel or thread IDs.
     */
    readonly channelId?: readonly Snowflake[]
    /**
     * @summary Author kind filter.
     * @description Matches user, bot or webhook authors, with a minus prefix for exclusion.
     */
    readonly authorType?: readonly string[]
    /**
     * @summary Author ID filter.
     * @description Restricts matches to specific authors.
     */
    readonly authorId?: readonly Snowflake[]
    /**
     * @summary Mentioned user filter.
     * @description Matches messages that mention the supplied accounts.
     */
    readonly mentions?: readonly Snowflake[]
    /**
     * @summary Mentioned role filter.
     * @description Matches messages that mention the supplied roles.
     */
    readonly mentionsRoleId?: readonly Snowflake[]
    /**
     * @summary Everyone mention filter.
     * @description Matches messages based on whether they mention everyone.
     */
    readonly mentionEveryone?: boolean
    /**
     * @summary Reply author filter.
     * @description Matches replies to the supplied users.
     */
    readonly repliedToUserId?: readonly Snowflake[]
    /**
     * @summary Reply message filter.
     * @description Matches replies to the supplied messages.
     */
    readonly repliedToMessageId?: readonly Snowflake[]
    /**
     * @summary Pin filter.
     * @description Matches messages according to pin state.
     */
    readonly pinned?: boolean
    /**
     * @summary Content kind filter.
     * @description Matches messages with specified media, embeds or other content.
     */
    readonly has?: readonly string[]
    /**
     * @summary Embed kind filter.
     * @description Matches Discord’s indexed embed categories.
     */
    readonly embedType?: readonly string[]
    /**
     * @summary Embed provider filter.
     * @description Matches case-sensitive embed provider names.
     */
    readonly embedProvider?: readonly string[]
    /**
     * @summary Link hostname filter.
     * @description Matches links from the supplied hostnames.
     */
    readonly linkHostname?: readonly string[]
    /**
     * @summary Filename filter.
     * @description Matches supplied attachment filenames.
     */
    readonly attachmentFilename?: readonly string[]
    /**
     * @summary Extension filter.
     * @description Matches supplied file extensions.
     */
    readonly attachmentExtension?: readonly string[]
    /**
     * @summary Search sort.
     * @description Selects creation time or relevance.
     */
    readonly sortBy?: "timestamp" | "relevance"
    /**
     * @summary Sort direction.
     * @description Applies to timestamp ordering.
     */
    readonly sortOrder?: "asc" | "desc"
    /**
     * @summary Age-restricted channel filter.
     * @description Requests inclusion of age-restricted channel results where permitted.
     */
    readonly includeNsfw?: boolean
}

export type { IMessageSearchOptions }
