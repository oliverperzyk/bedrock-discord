import { ChannelType } from "../../models/sdk/channels/base/enums/ChannelType"
import type { IChannel } from "../../models/sdk/channels/base/interfaces/IChannel"
import type { IResourceFetchOptions } from "../../models/sdk/client/interfaces/IResourceFetchOptions"
import type { Snowflake } from "../../models/sdk/data/snowflakes/types/Snowflake"
import type { ICurrentUserEditOptions } from "../../models/sdk/users/client/interfaces/ICurrentUserEditOptions"
import type { ICurrentUserGuild } from "../../models/sdk/users/client/interfaces/ICurrentUserGuild"
import type { ICurrentUserGuildListOptions } from "../../models/sdk/users/client/interfaces/ICurrentUserGuildListOptions"
import type { IPartialUserResponse } from "../../models/sdk/users/wire/interfaces/IPartialUserResponse"
import type { DMChannel } from "../channels/dm/DMChannel"
import type { DiscordRestClient } from "../client/DiscordRestClient"
import { ImageDataManager } from "../data/ImageDataManager"
import { Routes } from "../globals/Routes"
import { User } from "./User"

/**
 * @summary Loads Discord user snapshots.
 * @description Performs account operations using the supplied bot-authenticated REST client.
 * @example
 * ```ts
 * const users = new UserManager(client)
 * const bot = await users.fetchCurrent()
 * ```
 */
class UserManager {
    /**
     * @summary Creates the manager.
     * @description Uses the supplied client for authenticated requests and cached reads.
     * @param client - Shared REST client.
     */
    public constructor(public readonly client: DiscordRestClient) {}

    /**
     * @summary Hydrates a public user payload.
     * @description Accepts partial profiles with an account ID without performing REST or updating the user cache.
     * @param data - Public user payload when included in the response.
     */
    public resolve(data: IPartialUserResponse | undefined): User | null {
        if (typeof data?.id !== "string" || !/^\d+$/.test(data.id)) return null
        return new User(this, data)
    }

    /**
     * @summary Fetches an account by ID.
     * @description Caches matching responses with the core profile fields. Returns partial profiles without storing them.
     * @param id - Target account snowflake.
     * @param options - Cache and refresh controls.
     */
    public async fetch(id: Snowflake, options: IResourceFetchOptions = {}): Promise<User | null> {
        const url = Routes.getUser(id)
        let partial: User | null = null
        const snapshot = await this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<IPartialUserResponse>(url)
                if (!response.success || response.data?.id !== id) return null
                const data = response.data
                const user = this.resolve(data)
                if (
                    typeof data.username === "string" &&
                    typeof data.discriminator === "string" &&
                    (data.global_name === null || typeof data.global_name === "string") &&
                    (data.avatar === null || typeof data.avatar === "string")
                ) {
                    return user
                }
                partial = user
                return null
            },
            options,
        )
        return snapshot ?? partial
    }

    /**
     * @summary Fetches the authenticated bot account.
     * @description Caches the public profile under the current-user route, separately from lookups by ID.
     * @param options - Cache and refresh controls.
     */
    public fetchCurrent(options: IResourceFetchOptions = {}): Promise<User | null> {
        const url = Routes.getCurrentUser()
        return this.client.fetchResource(
            url,
            async () => {
                const response = await this.client.get<IPartialUserResponse>(url)
                return response.success ? this.resolve(response.data) : null
            },
            options,
        )
    }

    /**
     * @summary Edits the authenticated bot account.
     * @description Sends only supplied profile fields and invalidates account reads after a successful update.
     * @param options - Username and optional image updates. Null clears an image.
     */
    public async editCurrent(options: ICurrentUserEditOptions): Promise<User | null> {
        const { username, avatar, banner } = options
        if (avatar != null && !ImageDataManager.isImageData(avatar))
            throw new TypeError("User avatar must be Discord image data or null.")
        if (banner != null && !ImageDataManager.isImageData(banner))
            throw new TypeError("User banner must be Discord image data or null.")

        const url = Routes.getCurrentUser()
        const response = await this.client.patch<IPartialUserResponse>(url, {
            ...(username === undefined ? {} : { username }),
            ...(avatar === undefined ? {} : { avatar }),
            ...(banner === undefined ? {} : { banner }),
        })
        if (!response.success) return null

        this.client.invalidateResource(url)
        const user = this.resolve(response.data)
        if (user) this.client.invalidateResource(Routes.getUser(user.id))
        else this.client.invalidateCache(Routes.resolveUrl("/users/"))
        return user
    }

    /**
     * @summary Lists one page of the bot's guild memberships.
     * @description Returns Discord's partial guild records, including counts when supplied.
     * @param options - Cursor, page size, shard, and count controls.
     */
    public async listCurrentGuilds(
        options: ICurrentUserGuildListOptions = {},
    ): Promise<readonly ICurrentUserGuild[] | null> {
        const { before, after, limit, shard, withCounts } = options
        const url = Routes.getCurrentUserGuilds({
            ...(before === undefined ? {} : { before }),
            ...(after === undefined ? {} : { after }),
            ...(limit === undefined ? {} : { limit }),
            ...(shard === undefined ? {} : { shard }),
            ...(withCounts === undefined ? {} : { with_counts: withCounts }),
        })
        const response = await this.client.get<readonly ICurrentUserGuild[]>(url)
        return response.success && Array.isArray(response.data) ? response.data : null
    }

    /**
     * @summary Leaves a guild as the authenticated bot.
     * @description Treats an empty successful response as success and clears affected guild and channel reads.
     * @param guildId - Guild the bot should leave.
     */
    public async leaveGuild(guildId: Snowflake): Promise<boolean> {
        const response = await this.client.delete(Routes.getCurrentUserGuild(guildId))
        if (!response.success) return false
        const guildUrl = Routes.getGuild(guildId)
        this.client.invalidateResource(guildUrl)
        this.client.invalidateCache(`${guildUrl}/`)
        this.client.invalidateGuildChannelItems(guildId)
        return true
    }

    /**
     * @summary Opens a direct message channel.
     * @description Hydrates the existing or newly created channel returned by Discord.
     * @param userId - Recipient account snowflake.
     */
    public async createDM(userId: Snowflake): Promise<DMChannel | null> {
        const response = await this.client.post<IChannel>(Routes.getCurrentUserChannels(), { recipient_id: userId })
        if (!response.success || response.data?.type !== ChannelType.DM) return null

        // DM snapshots use UserManager to hydrate their recipients.
        const { ChannelManager } = await import("../channels/managers/ChannelManager")
        const channel = new ChannelManager(this.client).resolve(response.data)
        return channel?.type === ChannelType.DM ? channel : null
    }
}

export { UserManager }
