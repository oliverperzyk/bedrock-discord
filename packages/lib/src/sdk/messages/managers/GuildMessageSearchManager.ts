import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { IMessageSearchOptions } from "../../../models/sdk/messages/client/interfaces/IMessageSearchOptions"
import type { MessageSearchResult } from "../../../models/sdk/messages/client/types/MessageSearchResult"
import type { IMessageSearchResponse } from "../../../models/sdk/messages/wire/interfaces/IMessageSearchResponse"
import type { DiscordRestClient } from "../../client/DiscordRestClient"
import { UserManager } from "../../users/UserManager"
import { Routes } from "../../globals/Routes"
import { Message } from "../Message"

/**
 * @summary Indexed message search within a guild.
 * @description Hydrates matches while exposing Discord’s indexing status and approximate totals.
 * @example
 * ```ts
 * const result = await guild.messages.search({ content: "server status", limit: 10 })
 * ```
 */
class GuildMessageSearchManager {
    /** @summary Embedded user resolver. @description Uses the originating guild’s REST client. */
    private readonly users: UserManager

    /**
     * @summary Scopes message search to a guild.
     * @description Uses the supplied client for authenticated guild search.
     * @param client - Owning Discord client.
     * @param guildId - Guild to search.
     */
    public constructor(
        private readonly client: DiscordRestClient,
        private readonly guildId: Snowflake,
    ) {
        this.users = new UserManager(client)
    }

    /**
     * @summary Searches the guild message index.
     * @description Returns grouped matches or the server’s suggested indexing retry delay.
     * @param options - Search filters, sort and pagination parameters.
     */
    public async search(options: IMessageSearchOptions = {}): Promise<MessageSearchResult | null> {
        const { limit, offset } = options
        if (limit !== undefined && (!Number.isInteger(limit) || limit < 1 || limit > 25)) {
            throw new RangeError("Message search limit must be 1–25.")
        }
        if (offset !== undefined && (!Number.isInteger(offset) || offset < 0 || offset > 9975)) {
            throw new RangeError("Message search offset must be 0–9975.")
        }
        const url = new URL(Routes.resolveUrl(`/guilds/${this.guildId}/messages/search`))
        for (const [field, value] of Object.entries(options)) {
            if (value === undefined) continue
            const key = field.replace(/[A-Z]/g, (capital) => `_${capital.toLowerCase()}`)
            for (const entry of Array.isArray(value) ? value : [value]) url.searchParams.append(key, String(entry))
        }
        const response = await this.client.get<
            IMessageSearchResponse | { retry_after: number; documents_indexed?: number }
        >(url.toString())
        if (!response.success) return null
        const { data } = response
        if (response.statusCode === 202 && "retry_after" in data) {
            return { status: "indexing", retryAfter: data.retry_after, documentsIndexed: data.documents_indexed }
        }
        if (!("messages" in data)) return null
        return {
            status: "ready",
            messages: data.messages.map((group) => group.map((message) => new Message(this.users, message))),
            totalResults: data.total_results,
            doingDeepHistoricalIndex: data.doing_deep_historical_index,
            documentsIndexed: data.documents_indexed,
            threads: data.threads,
            members: data.members,
        }
    }
}

export { GuildMessageSearchManager }
