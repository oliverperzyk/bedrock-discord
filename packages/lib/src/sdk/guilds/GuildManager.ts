import type { DiscordRestClient } from "../client/DiscordRestClient"
import type { Snowflake } from "../../models/sdk/data/snowflakes/types/Snowflake"
import { Routes } from "../globals/Routes"
import { Guild } from "./Guild"
import type { IGuildResponse } from "../../models/sdk/guilds/wire/interfaces/IGuildResponse"
import type { IGuildPreview } from "../../models/sdk/guilds/base/interfaces/IGuildPreview"
import type { IGuildFetchOptions } from "../../models/sdk/guilds/client/interfaces/IGuildFetchOptions"
import { GuildMapper } from "../../internal/guilds/GuildMapper"
import { SnowflakeManager } from "../data/SnowflakeManager"

/**
 * @summary GuildManager.
 * @description Client-scoped entry point for guild snapshots and previews.
 * @example
 * ```ts
 * const guild = await new GuildManager(client).fetch(guildId)
 * ```
 */
class GuildManager {
    /**
     * @summary Creates the manager.
     * @description Uses the supplied client for authenticated requests and caching.
     * @param client - Shared REST client
     */
    public constructor(public readonly client: DiscordRestClient) {}

    /**
     * @summary Fetches a guild.
     * @description Caches snapshots by guild and count query.
     * @param id - Guild snowflake
     * @param options - Fetch and count controls
     */
    public fetch(id: Snowflake, options: IGuildFetchOptions = {}): Promise<Guild | null> {
        const url = Routes.getGuild(id, options.withCounts)
        return this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<IGuildResponse>(url)
                return response.success ? this.resolve(response.data, options.withCounts) : null
            },
            options,
        )
    }

    /**
     * @summary Fetches a guild preview.
     * @description Returns preview data without hydrating a full guild.
     * @param id - Guild snowflake
     */
    public async fetchPreview(id: Snowflake): Promise<IGuildPreview | null> {
        const response = await this.client.get<IGuildPreview>(Routes.getGuildResource(id, "preview"))
        return response.success ? response.data : null
    }

    /**
     * @summary Hydrates a guild snapshot.
     * @description Accepts omitted optional fields and rejects payloads without a guild identity.
     * @param data - Discord guild response
     * @param withCounts - Whether counts were requested
     */
    public resolve(data: IGuildResponse | undefined, withCounts = false): Guild | null {
        if (!data || !SnowflakeManager.isSnowflake(data.id) || typeof data.name !== "string") return null
        return new Guild(this, GuildMapper.map(data), withCounts)
    }
}
export { GuildManager }
