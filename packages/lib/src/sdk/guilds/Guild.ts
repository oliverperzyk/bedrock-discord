import { GuildMessageSearchManager } from "../messages/managers/GuildMessageSearchManager"
import { GuildChannelManager } from "./channels/GuildChannelManager"
import type { IGuildInvite } from "../../models/sdk/invites/base/interfaces/IGuildInvite"
import { GuildStickerManager } from "../stickers/GuildStickerManager"
import { GuildEmojiManager } from "../emojis/managers/GuildEmojiManager"
import { GuildBanManager } from "./bans/GuildBanManager"
import { GuildAutoModerationRuleManager } from "./autoModeration/GuildAutoModerationRuleManager"
import { GuildRoleManager } from "./roles/GuildRoleManager"
import { GuildMemberManager } from "./members/GuildMemberManager"
import type { GuildManager } from "./GuildManager"
import type { GuildSnapshot } from "../../models/sdk/guilds/base/types/GuildSnapshot"
import type { IGuildFetchOptions } from "../../models/sdk/guilds/client/interfaces/IGuildFetchOptions"
import type { IGuildEditOptions } from "../../models/sdk/guilds/client/interfaces/IGuildEditOptions"
import type { IGuildResponse } from "../../models/sdk/guilds/wire/interfaces/IGuildResponse"
import { Routes } from "../globals/Routes"

/**
 * @summary Guild.
 * @description Read-only guild snapshot with item operations.
 * @example
 * ```ts
 * const guild = await guilds.fetch(guildId)
 * const rules = await guild?.autoModerationRules.list()
 * ```
 */
class Guild {
    /**
     * @summary Guild Auto Moderation rules.
     * @description Scopes rule reads and mutations to this guild through the shared REST client.
     */
    public readonly autoModerationRules: GuildAutoModerationRuleManager

    /**
     * @summary Guild message search.
     * @description Queries the guild’s index across channels with a single request.
     */
    public readonly messages: GuildMessageSearchManager

    /**
     * @summary channels.
     * @description Scopes channels operations to this guild.
     */
    public readonly channels: GuildChannelManager

    /**
     * @summary stickers.
     * @description Uses the existing guild stickers API.
     */
    public readonly stickers: GuildStickerManager

    /**
     * @summary emojis.
     * @description Uses the existing guild emojis API.
     */
    public readonly emojis: GuildEmojiManager

    /**
     * @summary bans.
     * @description Scopes bans operations to this guild.
     */
    public readonly bans: GuildBanManager

    /**
     * @summary roles.
     * @description Scopes roles operations to this guild.
     */
    public readonly roles: GuildRoleManager

    /**
     * @summary members.
     * @description Scopes members operations to this guild.
     */
    public readonly members: GuildMemberManager

    /**
     * @summary Creates a guild snapshot.
     * @description Associates immutable response data with its originating manager and initializes guild-scoped operations.
     * @param manager - Manager that loaded the guild
     * @param data - Mapped guild response
     * @param withCounts - Whether this snapshot requested counts
     */
    public constructor(
        private readonly manager: GuildManager,
        public readonly data: GuildSnapshot,
        private readonly withCounts = false,
    ) {
        this.autoModerationRules = new GuildAutoModerationRuleManager(this.manager.client, this.id)
        this.messages = new GuildMessageSearchManager(this.manager.client, this.id)
        this.channels = new GuildChannelManager(this.manager.client, this.id)

        this.stickers = new GuildStickerManager(this.manager.client, this.id)

        this.emojis = new GuildEmojiManager(this.manager.client, this.id)

        this.bans = new GuildBanManager(this.manager.client, this.id)

        this.roles = new GuildRoleManager(this.manager.client, this.id)

        this.members = new GuildMemberManager(this.manager.client, this.id)
    }

    /**
     * @summary id.
     * @description Returns the field from the loaded snapshot.
     */
    public get id(): GuildSnapshot["id"] {
        return this.data.id
    }

    /**
     * @summary name.
     * @description Returns the field from the loaded snapshot.
     */
    public get name(): GuildSnapshot["name"] {
        return this.data.name
    }

    /**
     * @summary ownerId.
     * @description Returns the field from the loaded snapshot.
     */
    public get ownerId(): GuildSnapshot["ownerId"] {
        return this.data.ownerId
    }

    /**
     * @summary features.
     * @description Returns the field from the loaded snapshot.
     */
    public get features(): GuildSnapshot["features"] {
        return this.data.features
    }

    /**
     * @summary approximateMemberCount.
     * @description Returns the field from the loaded snapshot.
     */
    public get approximateMemberCount(): GuildSnapshot["approximateMemberCount"] {
        return this.data.approximateMemberCount
    }

    /**
     * @summary approximatePresenceCount.
     * @description Returns the field from the loaded snapshot.
     */
    public get approximatePresenceCount(): GuildSnapshot["approximatePresenceCount"] {
        return this.data.approximatePresenceCount
    }

    /**
     * @summary Refreshes the guild.
     * @description Bypasses the cache by default and preserves the count query.
     * @param options - Cache and count overrides
     */
    public refresh(options: IGuildFetchOptions = {}): Promise<Guild | null> {
        return this.manager.fetch(this.id, { withCounts: this.withCounts, force: true, ...options })
    }

    /**
     * @summary Updates guild settings.
     * @description Returns a new snapshot and invalidates cached guild variants.
     * @param options - Updated guild settings and audit reason
     */
    public async edit(options: IGuildEditOptions): Promise<Guild | null> {
        const url = Routes.getGuild(this.id)
        const response = await this.manager.client.patch<IGuildResponse>(
            url,
            {
                name: options.name,
                description: options.description,
                verification_level: options.verificationLevel,
                default_message_notifications: options.defaultMessageNotifications,
                explicit_content_filter: options.explicitContentFilter,
                afk_channel_id: options.afkChannelId,
                afk_timeout: options.afkTimeout,
                icon: options.icon,
                owner_id: options.ownerId,
                splash: options.splash,
                discovery_splash: options.discoverySplash,
                banner: options.banner,
                system_channel_id: options.systemChannelId,
                system_channel_flags: options.systemChannelFlags,
                rules_channel_id: options.rulesChannelId,
                public_updates_channel_id: options.publicUpdatesChannelId,
                preferred_locale: options.preferredLocale,
                features: options.features,
                premium_progress_bar_enabled: options.premiumProgressBarEnabled,
                safety_alerts_channel_id: options.safetyAlertsChannelId,
            },
            options.reason,
        )
        if (!response.success) return null
        this.manager.client.invalidateResource(url)
        return this.manager.resolve(response.data, this.withCounts)
    }

    /**
     * @summary Fetches guild invites.
     * @description Returns guild-wide invites with metadata when Discord grants access.
     */
    public async fetchInvites(): Promise<readonly IGuildInvite[] | null> {
        const response = await this.manager.client.get<readonly IGuildInvite[]>(
            Routes.getGuildResource(this.id, "invites"),
        )
        return response.success ? (response.data ?? null) : null
    }
}
export { Guild }
