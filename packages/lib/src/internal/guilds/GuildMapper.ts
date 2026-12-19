import type { GuildSnapshot } from "../../models/sdk/guilds/base/types/GuildSnapshot"
import type { IGuildResponse } from "../../models/sdk/guilds/wire/interfaces/IGuildResponse"

/**
 * @summary Maps Discord guild responses.
 * @description Converts wire fields and nested settings into the SDK guild snapshot shape.
 */
class GuildMapper {
    /**
     * @summary Prevents instantiation.
     * @description Callers use the static methods for this stateless helper.
     */
    private constructor() {}

    /**
     * @summary Maps a guild response.
     * @description Preserves optional fields and maps nested settings to their public model names.
     * @param data - Discord guild payload
     */
    public static map(data: IGuildResponse): GuildSnapshot {
        const welcome = data.welcome_screen
        const incidents = data.incidents_data
        return {
            iconHash: data.icon_hash,
            discoverySplash: data.discovery_splash,
            owner: data.owner,
            ownerId: data.owner_id,
            permissions: data.permissions,
            region: data.region,
            afkChannelId: data.afk_channel_id,
            afkTimeout: data.afk_timeout,
            widgetEnabled: data.widget_enabled,
            widgetChannelId: data.widget_channel_id,
            verificationLevel: data.verification_level,
            defaultMessageNotifications: data.default_message_notifications,
            explicitContentFilter: data.explicit_content_filter,
            roles: data.roles,
            emojis: data.emojis,
            features: data.features,
            mfaLevel: data.mfa_level,
            applicationId: data.application_id,
            systemChannelId: data.system_channel_id,
            systemChannelFlags: data.system_channel_flags,
            rulesChannelId: data.rules_channel_id,
            maxPresences: data.max_presences,
            maxMembers: data.max_members,
            vanityUrlCode: data.vanity_url_code,
            description: data.description,
            banner: data.banner,
            premiumTier: data.premium_tier,
            premiumSubscriptionCount: data.premium_subscription_count,
            preferredLocale: data.preferred_locale,
            publicUpdatesChannelId: data.public_updates_channel_id,
            maxVideoChannelUsers: data.max_video_channel_users,
            maxStageVideoChannelUsers: data.max_stage_video_channel_users,
            approximateMemberCount: data.approximate_member_count,
            approximatePresenceCount: data.approximate_presence_count,
            nsfwLevel: data.nsfw_level,
            stickers: data.stickers,
            premiumProgressBarEnabled: data.premium_progress_bar_enabled,
            safetyAlertsChannelId: data.safety_alerts_channel_id,
            id: data.id,
            name: data.name,
            icon: data.icon,
            splash: data.splash,
            welcomeScreen: welcome && {
                description: welcome.description,
                welcomeChannels: welcome.welcome_channels.map((channel) => ({
                    channelId: channel.channel_id,
                    description: channel.description,
                    emojiId: channel.emoji_id,
                    emojiName: channel.emoji_name,
                })),
            },
            incidentsData: incidents && {
                invitesDisabledUntil: incidents.invites_disabled_until,
                dmsDisabledUntil: incidents.dms_disabled_until,
                dmSpamDetectedAt: incidents.dm_spam_detected_at,
                raidDetectedAt: incidents.raid_detected_at,
            },
        }
    }
}

export { GuildMapper }
