import { GuildMember } from "./GuildMember"
import type { DiscordRestClient } from "../../client/DiscordRestClient"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import { Routes } from "../../globals/Routes"
import type { IResourceFetchOptions } from "../../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { IGuildMember } from "../../../models/sdk/guilds/members/interfaces/IGuildMember"
import type { IGuildMemberListOptions } from "../../../models/sdk/guilds/client/interfaces/IGuildMemberListOptions"
import type { IGuildMemberSearchOptions } from "../../../models/sdk/guilds/client/interfaces/IGuildMemberSearchOptions"
import type { IGuildMemberEditOptions } from "../../../models/sdk/guilds/client/interfaces/IGuildMemberEditOptions"
import type { ICurrentGuildMemberEditOptions } from "../../../models/sdk/guilds/client/interfaces/ICurrentGuildMemberEditOptions"

/**
 * @summary GuildMemberManager.
 * @description Manages members for one guild through a shared REST client.
 * @example
 * ```ts
 * const members = guild.members
 * ```
 */
class GuildMemberManager {
    /**
     * @summary Creates the manager.
     * @description Uses the supplied client for authenticated requests and caching.
     * @param client - Shared REST client
     * @param guildId - Owning guild snowflake
     */
    public constructor(
        public readonly client: DiscordRestClient,
        public readonly guildId: Snowflake,
    ) {}

    /**
     * @summary Fetches one member.
     * @description Caches a guild member by user ID.
     * @param userId - Target user snowflake
     * @param options - Cache and refresh controls
     */
    public async fetch(userId: Snowflake, options: IResourceFetchOptions = {}): Promise<GuildMember | null> {
        const url = Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`)
        return this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<IGuildMember>(url)
                return response.success ? this.resolve(response.data, userId) : null
            },
            options,
        )
    }

    /**
     * @summary Lists one member page.
     * @description Requires the privileged guild members intent.
     * @param options - Page size and cursor
     */
    public async list(options: IGuildMemberListOptions = {}): Promise<readonly GuildMember[] | null> {
        const { limit = 100, after } = options
        const response = await this.client.get<readonly IGuildMember[]>(
            Routes.getGuildResource(this.guildId, "members", { limit, ...(after === undefined ? {} : { after }) }),
        )
        return response.success
            ? Array.isArray(response.data)
                ? response.data.flatMap((data: IGuildMember) => this.resolve(data) ?? [])
                : null
            : null
    }

    /**
     * @summary Searches members.
     * @description Matches username or nickname prefixes.
     * @param query - Prefix to match
     * @param options - Maximum results
     */
    public async search(
        query: string,
        options: IGuildMemberSearchOptions = {},
    ): Promise<readonly GuildMember[] | null> {
        const response = await this.client.get<readonly IGuildMember[]>(
            Routes.getGuildResource(this.guildId, "members/search", { query, limit: options.limit ?? 100 }),
        )
        return response.success
            ? Array.isArray(response.data)
                ? response.data.flatMap((data: IGuildMember) => this.resolve(data) ?? [])
                : null
            : null
    }

    /**
     * @summary Fetches computed permissions.
     * @description Returns the guild-level bitfield as a decimal string.
     * @param userId - Target user snowflake
     */
    public async fetchPermissions(userId: Snowflake): Promise<string | null> {
        const response = await this.client.get<{ permissions: string }>(
            Routes.getGuildResource(this.guildId, `permissions/member/${Routes.guildResourceId(userId)}`),
        )
        return response.success ? (response.data?.permissions ?? null) : null
    }

    /**
     * @summary Edits a member.
     * @description Updates the supplied attributes under their Discord permissions.
     * @param userId - Target user snowflake
     * @param options - Member attributes and reason
     */
    public async edit(userId: Snowflake, options: IGuildMemberEditOptions): Promise<GuildMember | null> {
        const response = await this.client.patch<IGuildMember>(
            Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`),
            {
                nick: options.nick,
                roles: options.roles,
                mute: options.mute,
                deaf: options.deaf,
                channel_id: options.channelId,
                communication_disabled_until: options.communicationDisabledUntil,
                flags: options.flags,
            },
            options.reason,
        )
        if (!response.success) return null
        this.client.invalidateResource(
            Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`),
        )
        return this.resolve(response.data, userId)
    }

    /**
     * @summary Edits the current member.
     * @description Updates the authenticated bot nickname.
     * @param options - Nickname and audit reason
     */
    public async editCurrent(options: ICurrentGuildMemberEditOptions): Promise<GuildMember | null> {
        const response = await this.client.patch<IGuildMember>(
            Routes.getGuildResource(this.guildId, "members/@me"),
            { nick: options.nick },
            options.reason,
        )
        if (!response.success) return null
        const id = response.data?.user?.id
        if (typeof id === "string" && /^\d+$/.test(id))
            this.client.invalidateResource(
                Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(id)}`),
            )
        else this.client.invalidateCache(Routes.getGuildResource(this.guildId, "members/"))
        return this.resolve(response.data)
    }

    /**
     * @summary addRole for a member.
     * @description Returns whether Discord accepted the role assignment change.
     * @param userId - Target user snowflake
     * @param roleId - Target role snowflake
     * @param reason - Optional audit-log reason
     */
    public async addRole(userId: Snowflake, roleId: Snowflake, reason?: string): Promise<boolean> {
        const response = await this.client.put(
            Routes.getGuildResource(
                this.guildId,
                `members/${Routes.guildResourceId(userId)}/roles/${Routes.guildResourceId(roleId)}`,
            ),
            undefined,
            reason,
        )
        if (!response.success) return false
        this.client.invalidateResource(
            Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`),
        )
        return true
    }

    /**
     * @summary removeRole for a member.
     * @description Returns whether Discord accepted the role assignment change.
     * @param userId - Target user snowflake
     * @param roleId - Target role snowflake
     * @param reason - Optional audit-log reason
     */
    public async removeRole(userId: Snowflake, roleId: Snowflake, reason?: string): Promise<boolean> {
        const response = await this.client.delete(
            Routes.getGuildResource(
                this.guildId,
                `members/${Routes.guildResourceId(userId)}/roles/${Routes.guildResourceId(roleId)}`,
            ),
            reason,
        )
        if (!response.success) return false
        this.client.invalidateResource(
            Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`),
        )
        return true
    }

    /**
     * @summary Kicks a member.
     * @description Invalidates cached member data and guild counts following removal.
     * @param userId - Target user snowflake
     * @param reason - Optional audit-log reason
     */
    public async kick(userId: Snowflake, reason?: string): Promise<boolean> {
        const response = await this.client.delete(
            Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`),
            reason,
        )
        if (!response.success) return false
        this.client.invalidateResource(
            Routes.getGuildResource(this.guildId, `members/${Routes.guildResourceId(userId)}`),
        )
        this.client.invalidateResource(Routes.getGuild(this.guildId))
        return true
    }
    /**
     * @summary Hydrates a member snapshot.
     * @description Uses the route ID when an item response omits the user ID and rejects conflicting IDs.
     * @param data - Discord member payload
     * @param userId - Known user ID from the item route
     */
    private resolve(data: IGuildMember | undefined, userId?: Snowflake): GuildMember | null {
        const embeddedId = data?.user?.id
        if (userId !== undefined && embeddedId !== undefined && embeddedId !== userId) return null
        const id = embeddedId ?? userId
        if (!data || typeof id !== "string" || !/^\d+$/.test(id)) return null
        return new GuildMember(this, data, id)
    }
}
export { GuildMemberManager }
