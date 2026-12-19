import type { Snowflake } from "../../models/sdk/data/snowflakes/types/Snowflake"

/**
 * @summary Routes for the Discord API.
 * @description Class that proivdes all the routes for the Discord API.
 */
class Routes {
    /**
     * @summary Private constructor.
     * @description Prevents instanization & inheritance.
     */
    private constructor() {}

    /**
     * @summary Resolves the URL for the Discord API.
     * @description Resolves the URL for the Discord API by concatenating the base URL with the path and query parameters.
     * @param path - The path of the URL.
     * @param query - The query parameters of the URL.
     * @returns The resolved URL.
     */
    public static resolveUrl(path: string, query: Record<string, string | number | boolean> = {}): string {
        const url = new URL(Routes.DISCORD_API_BASE_URL + path)
        for (const [key, value] of Object.entries(query)) {
            url.searchParams.set(key, value.toString())
        }

        return url.toString()
    }

    /**
     * @summary The base URL of the Discord API.
     * @description Base endpoint of the Discord API, uses latest REST version.
     */
    public static readonly DISCORD_API_BASE_URL: string = "https://discord.com/api/v10"

    /**
     * @summary Builds a channel message URL.
     * @description Targets the collection, a message, or a documented message subresource.
     * @param channelId - Channel or thread snowflake.
     * @param suffix - Message snowflake or message subresource path.
     * @param query - Discord query parameters.
     */
    public static getChannelMessages(
        channelId: Snowflake,
        suffix: string = "",
        query: Record<string, string | number | boolean> = {},
    ): string {
        return Routes.resolveUrl(
            `/channels/${Routes.channelSnowflake(channelId)}/messages${suffix ? `/${suffix}` : ""}`,
            query,
        )
    }

    /**
     * @summary Builds a user item route.
     * @description Targets the public profile for one Discord account.
     * @param userId - Discord user snowflake.
     */
    public static getUser(userId: Snowflake): string {
        return Routes.resolveUrl(`/users/${Routes.channelSnowflake(userId)}`)
    }

    /**
     * @summary Builds the current account route.
     * @description Reads or edits the Discord account authenticated by the client.
     */
    public static getCurrentUser(): string {
        return Routes.resolveUrl("/users/@me")
    }

    /**
     * @summary Builds the current account's guild listing route.
     * @description Encodes the requested membership page and optional counts.
     * @param query - Discord query fields for the guild page.
     */
    public static getCurrentUserGuilds(query: Record<string, string | number | boolean> = {}): string {
        return Routes.resolveUrl("/users/@me/guilds", query)
    }

    /**
     * @summary Builds the current account's guild membership route.
     * @description Targets one guild for leaving as the authenticated bot.
     * @param guildId - Discord guild snowflake.
     */
    public static getCurrentUserGuild(guildId: Snowflake): string {
        return Routes.resolveUrl(`/users/@me/guilds/${Routes.channelSnowflake(guildId)}`)
    }

    /**
     * @summary Builds the current account's private channels route.
     * @description Opens a direct message channel for the authenticated bot.
     */
    public static getCurrentUserChannels(): string {
        return Routes.resolveUrl("/users/@me/channels")
    }

    /**
     * @summary Gets the webhook with token.
     * @description Gets the webhook with token by concatenating the base URL with the webhook ID and token, used to get a detailed webhook.
     * @param webhookId - The ID of the webhook.
     * @param webhookToken - The token of the webhook.
     * @returns Parsed route for getting webhook with token, used to get a detailed webhook.
     */
    public static getWebhookWithToken(webhookId: Snowflake, webhookToken: string): string {
        return Routes.resolveUrl(`/webhooks/${webhookId}/${webhookToken}`)
    }

    /**
     * @summary Gets a webhook message with token.
     * @description Builds `GET|PATCH|DELETE /webhooks/{webhook.id}/{webhook.token}/messages/{message.id}` with optional `thread_id` and `with_components` query params.
     * @param webhookId - The ID of the webhook.
     * @param webhookToken - The token of the webhook.
     * @param messageId - The ID of the message.
     * @param query - Optional Discord query params (`thread_id`, `with_components`).
     * @returns Parsed route for the webhook message endpoint.
     */
    public static getWebhookMessage(
        webhookId: Snowflake,
        webhookToken: string,
        messageId: Snowflake,
        query: { thread_id?: Snowflake; with_components?: boolean } = {},
    ): string {
        const params: Record<string, string | number | boolean> = {}
        if (query.thread_id !== undefined) params.thread_id = query.thread_id
        if (query.with_components !== undefined) params.with_components = query.with_components
        return Routes.resolveUrl(`/webhooks/${webhookId}/${webhookToken}/messages/${messageId}`, params)
    }

    /**
     * @summary Gets a sticker route.
     * @description Builds the global sticker resource URL.
     * @param stickerId - Sticker snowflake.
     * @returns Discord API URL.
     */
    public static getSticker(stickerId: Snowflake): string {
        return Routes.resolveUrl(`/stickers/${stickerId}`)
    }

    /**
     * @summary Gets the pack listing route.
     * @description Builds the URL for all available standard sticker packs.
     * @returns Discord API URL.
     */
    public static getStickerPacks(): string {
        return Routes.resolveUrl("/sticker-packs")
    }

    /**
     * @summary Gets one pack route.
     * @description Builds the resource URL for a standard sticker pack.
     * @param packId - Pack snowflake.
     * @returns Discord API URL.
     */
    public static getStickerPack(packId: Snowflake): string {
        return Routes.resolveUrl(`/sticker-packs/${packId}`)
    }

    /**
     * @summary Gets the guild sticker collection route.
     * @description Used to list stickers or create a new guild sticker.
     * @param guildId - Owning guild snowflake.
     * @returns Discord API URL.
     */
    public static getGuildStickers(guildId: Snowflake): string {
        return Routes.resolveUrl(`/guilds/${guildId}/stickers`)
    }

    /**
     * @summary Gets one guild sticker route.
     * @description Used to fetch, modify or delete a custom sticker.
     * @param guildId - Owning guild snowflake.
     * @param stickerId - Sticker snowflake.
     * @returns Discord API URL.
     */
    public static getGuildSticker(guildId: Snowflake, stickerId: Snowflake): string {
        return Routes.resolveUrl(`/guilds/${guildId}/stickers/${stickerId}`)
    }

    /**
     * @summary Gets the application emoji collection route.
     * @description Used for application emoji listing, creation and collection cache invalidation.
     * @param applicationId - Owning application snowflake.
     * @returns Discord API URL.
     */
    public static getApplicationEmojis(applicationId: Snowflake): string {
        return Routes.resolveUrl(`/applications/${applicationId}/emojis`)
    }

    /**
     * @summary Gets an application emoji route.
     * @description Used to fetch, rename and delete a custom application emoji.
     * @param applicationId - Owning application snowflake.
     * @param emojiId - Custom emoji snowflake.
     * @returns Discord API URL.
     */
    public static getApplicationEmoji(applicationId: Snowflake, emojiId: Snowflake): string {
        return Routes.resolveUrl(`/applications/${applicationId}/emojis/${emojiId}`)
    }

    /**
     * @summary Gets the guild emoji collection route.
     * @description Used for listing and creating custom guild emojis.
     * @param guildId - Owning guild snowflake.
     * @returns Discord API URL.
     */
    public static getGuildEmojis(guildId: Snowflake): string {
        return Routes.resolveUrl(`/guilds/${guildId}/emojis`)
    }

    /**
     * @summary Gets a guild emoji item route.
     * @description Used for retrieving, editing and deleting custom guild emojis.
     * @param guildId - Owning guild snowflake.
     * @param emojiId - Custom emoji snowflake.
     * @returns Discord API URL.
     */
    public static getGuildEmoji(guildId: Snowflake, emojiId: Snowflake): string {
        return Routes.resolveUrl(`/guilds/${guildId}/emojis/${emojiId}`)
    }

    /**
     * @summary Builds the channel item route.
     * @description Fetches, edits or deletes a channel.
     * @param channelId - Channel snowflake.
     */
    public static getChannel(channelId: Snowflake): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}`)
    }

    /**
     * @summary Builds a computed channel permissions route.
     * @description Queries computed permissions for a guild member or role.
     * @param channelId - Channel snowflake.
     * @param kind - Kind of permission subject.
     * @param targetId - Guild member or role snowflake.
     * @param query - Discord query parameters for filtering or pagination.
     */
    public static getChannelPermissions(
        channelId: Snowflake,
        kind: "member" | "role",
        targetId: Snowflake,
        query: Record<string, string | number | boolean> = {},
    ): string {
        return Routes.resolveUrl(
            `/channels/${Routes.channelSnowflake(channelId)}/permissions/${kind}/${Routes.channelSnowflake(targetId)}`,
            query,
        )
    }

    /**
     * @summary Builds a permission overwrite route.
     * @description Updates or deletes a single permission overwrite.
     * @param channelId - Channel snowflake.
     * @param overwriteId - Guild member or role affected by the overwrite.
     */
    public static getChannelPermissionOverwrite(channelId: Snowflake, overwriteId: Snowflake): string {
        return Routes.resolveUrl(
            `/channels/${Routes.channelSnowflake(channelId)}/permissions/${Routes.channelSnowflake(overwriteId)}`,
        )
    }

    /**
     * @summary Builds the channel invites route.
     * @description Lists channel invites or creates a new invite.
     * @param channelId - Channel snowflake.
     */
    public static getChannelInvites(channelId: Snowflake): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/invites`)
    }

    /**
     * @summary Builds an announcement follower route.
     * @description Follows an announcement channel from a target channel.
     * @param channelId - Channel snowflake.
     */
    public static getChannelFollowers(channelId: Snowflake): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/followers`)
    }

    /**
     * @summary Builds the voice status route.
     * @description Updates or clears a voice channel status.
     * @param channelId - Channel snowflake.
     */
    public static getChannelVoiceStatus(channelId: Snowflake): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/voice-status`)
    }

    /**
     * @summary Builds the channel typing route.
     * @description Sends a typing indicator to a channel.
     * @param channelId - Channel snowflake.
     */
    public static getChannelTyping(channelId: Snowflake): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/typing`)
    }

    /**
     * @summary Builds a group DM recipient route.
     * @description Adds or removes a group DM recipient.
     * @param channelId - Channel snowflake.
     * @param userId - Discord user snowflake.
     */
    public static getChannelRecipient(channelId: Snowflake, userId: Snowflake): string {
        return Routes.resolveUrl(
            `/channels/${Routes.channelSnowflake(channelId)}/recipients/${Routes.channelSnowflake(userId)}`,
        )
    }

    /**
     * @summary Builds the channel thread creation route.
     * @description Creates a standalone thread or a forum or media post.
     * @param channelId - Channel snowflake.
     */
    public static getChannelThreads(channelId: Snowflake): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/threads`)
    }

    /**
     * @summary Builds the message thread creation route.
     * @description Starts a thread from an existing channel message.
     * @param channelId - Channel snowflake.
     * @param messageId - Existing message snowflake.
     */
    public static getChannelMessageThreads(channelId: Snowflake, messageId: Snowflake): string {
        return Routes.resolveUrl(
            `/channels/${Routes.channelSnowflake(channelId)}/messages/${Routes.channelSnowflake(messageId)}/threads`,
        )
    }

    /**
     * @summary Builds the thread member collection route.
     * @description Lists thread members with optional pagination.
     * @param channelId - Channel snowflake.
     * @param query - Discord query parameters for filtering or pagination.
     */
    public static getChannelThreadMembers(
        channelId: Snowflake,
        query: Record<string, string | number | boolean> = {},
    ): string {
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/thread-members`, query)
    }

    /**
     * @summary Builds a thread membership route.
     * @description Targets a user or the authenticated member of the thread.
     * @param channelId - Thread channel snowflake.
     * @param userId - User snowflake, or @me for the authenticated user.
     * @param query - Discord options for the member payload.
     */
    public static getChannelThreadMember(
        channelId: Snowflake,
        userId: Snowflake | "@me",
        query: Record<string, string | number | boolean> = {},
    ): string {
        const member = userId === "@me" ? userId : Routes.channelSnowflake(userId)
        return Routes.resolveUrl(`/channels/${Routes.channelSnowflake(channelId)}/thread-members/${member}`, query)
    }

    /**
     * @summary Builds an archived thread collection route.
     * @description Joined private archives use the current user's route; public and private archives use the parent channel collection.
     * @param channelId - Parent channel snowflake.
     * @param audience - Archive type and membership filter.
     * @param query - Discord pagination parameters for the selected route.
     */
    public static getChannelArchivedThreads(
        channelId: Snowflake,
        audience: "public" | "private" | "joined",
        query: Record<string, string | number | boolean> = {},
    ): string {
        const parent = `/channels/${Routes.channelSnowflake(channelId)}`
        const path = audience === "joined" ? "/users/@me/threads/archived/private" : `/threads/archived/${audience}`
        return Routes.resolveUrl(parent + path, query)
    }

    /**
     * @summary Builds a guild item route.
     * @description Includes the optional approximate count query.
     * @param guildId - Guild snowflake
     * @param withCounts - Whether to request approximate counts
     */
    public static getGuild(guildId: Snowflake, withCounts = false): string {
        return Routes.resolveUrl(`/guilds/${Routes.channelSnowflake(guildId)}`, withCounts ? { with_counts: true } : {})
    }

    /**
     * @summary Builds a guild subresource route.
     * @description Encodes query values for SDK-defined relative paths.
     * @param guildId - Owning guild snowflake
     * @param path - SDK-defined subresource path
     * @param query - Query parameters
     */
    public static getGuildResource(
        guildId: Snowflake,
        path: string,
        query: Record<string, string | number | boolean> = {},
    ): string {
        return Routes.resolveUrl(`/guilds/${Routes.channelSnowflake(guildId)}/${path}`, query)
    }

    /**
     * @summary Validates a guild resource identifier.
     * @description Accepts only decimal snowflakes as path segments.
     * @param id - Candidate snowflake
     */
    public static guildResourceId(id: Snowflake): Snowflake {
        return Routes.channelSnowflake(id)
    }

    /**
     * @summary Validates a snowflake before using it as a route segment.
     * @description Discord channel routes require decimal identifiers.
     * @param id - Candidate identifier for the channel route.
     */
    private static channelSnowflake(id: Snowflake): Snowflake {
        if (typeof id !== "string" || !/^\d+$/.test(id))
            throw new TypeError("Channel route IDs must be decimal snowflakes.")
        return id
    }
}

export { Routes }
