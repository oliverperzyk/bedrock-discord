import type { IMessageResponse } from "../../../messages/wire/interfaces/IMessageResponse"
import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"
import type { ChannelType } from "../enums/ChannelType"
import type { VideoQualityMode } from "../enums/VideoQualityMode"
import type { ForumSortOrder } from "../enums/ForumSortOrder"
import type { ForumLayout } from "../enums/ForumLayout"
import type { DefaultReaction } from "../types/DefaultReaction"
import type { ThreadAutoArchiveDuration } from "../types/ThreadAutoArchiveDuration"
import type { IChannelPermissionOverwrite } from "./IChannelPermissionOverwrite"
import type { IForumTag } from "./IForumTag"
import type { IThreadMetadata } from "./IThreadMetadata"
import type { IThreadMember } from "./IThreadMember"

/**
 * @summary Discord channel wire payload.
 * @description Optional fields depend on the channel type, endpoint, and caller permissions.
 */
interface IChannel<T extends ChannelType = ChannelType> {
    /**
     * @summary Channel identifier.
     * @description Identifies this resource in channel routes.
     */
    readonly id: Snowflake

    /**
     * @summary Channel discriminator.
     * @description Determines the fields and operations supported by the channel.
     */
    readonly type: T

    /**
     * @summary Owning guild.
     * @description Present for guild resources when Discord includes the ID.
     */
    readonly guild_id?: Snowflake

    /**
     * @summary Channel position.
     * @description Relative position in the guild channel list.
     */
    readonly position?: number

    /**
     * @summary Permission overwrites.
     * @description Channel-specific member and role overrides.
     */
    readonly permission_overwrites?: readonly IChannelPermissionOverwrite[]

    /**
     * @summary Display name.
     * @description Optional for direct messages and partial data.
     */
    readonly name?: string | null

    /**
     * @summary Channel topic.
     * @description Describes the text, announcement, forum or media channel.
     */
    readonly topic?: string | null

    /**
     * @summary Age restriction.
     * @description Indicates an age-restricted guild channel.
     */
    readonly nsfw?: boolean

    /**
     * @summary Most recent item ID.
     * @description May identify a thread in forum and media channels or reference a deleted item.
     */
    readonly last_message_id?: Snowflake | null

    /**
     * @summary Audio bitrate.
     * @description Expressed in bits per second.
     */
    readonly bitrate?: number

    /**
     * @summary Voice participant limit.
     * @description Zero represents an unlimited voice channel.
     */
    readonly user_limit?: number

    /**
     * @summary Slowmode interval.
     * @description Measured in seconds.
     */
    readonly rate_limit_per_user?: number

    /**
     * @summary Direct message recipients.
     * @description Raw Discord user payloads returned with DMs.
     */
    readonly recipients?: readonly IPartialUserResponse[]

    /**
     * @summary Group DM icon.
     * @description The image hash when the channel has an icon.
     */
    readonly icon?: string | null

    /**
     * @summary Channel owner.
     * @description Creator of a thread or owner of a group DM.
     */
    readonly owner_id?: Snowflake

    /**
     * @summary Associated application.
     * @description Can identify the application that created a group DM.
     */
    readonly application_id?: Snowflake | null

    /**
     * @summary Application-managed group DM.
     * @description Indicates management through the gdm.join scope.
     */
    readonly managed?: boolean

    /**
     * @summary Parent resource ID.
     * @description Identifies a category for a guild channel or the channel containing a thread.
     */
    readonly parent_id?: Snowflake | null

    /**
     * @summary Most recent pin.
     * @description ISO 8601 timestamp when available.
     */
    readonly last_pin_timestamp?: string | null

    /**
     * @summary Voice region.
     * @description Null means Discord chooses the region.
     */
    readonly rtc_region?: string | null

    /**
     * @summary Camera quality.
     * @description Absent when no explicit mode was sent.
     */
    readonly video_quality_mode?: VideoQualityMode

    /**
     * @summary Thread message count.
     * @description Excludes deleted messages and the source message.
     */
    readonly message_count?: number

    /**
     * @summary Approximate thread member count.
     * @description Discord caps the reported count.
     */
    readonly member_count?: number

    /**
     * @summary Archive settings.
     * @description Present on thread payloads when Discord includes metadata.
     */
    readonly thread_metadata?: IThreadMetadata

    /**
     * @summary Current user's thread membership.
     * @description Included by endpoints such as Get Channel when applicable.
     */
    readonly member?: IThreadMember

    /**
     * @summary Default auto-archive interval.
     * @description Client default for new threads started under the channel.
     */
    readonly default_auto_archive_duration?: ThreadAutoArchiveDuration

    /**
     * @summary Invoking user's permissions.
     * @description Computed bitfield included in interaction resolved data.
     */
    readonly permissions?: string

    /**
     * @summary Application permissions.
     * @description Computed bot permissions for this channel when available.
     */
    readonly app_permissions?: string

    /**
     * @summary Channel flags.
     * @description Combined channel flag bitfield.
     */
    readonly flags?: number

    /**
     * @summary Lifetime thread message count.
     * @description Does not decrease when messages are deleted.
     */
    readonly total_message_sent?: number

    /**
     * @summary Available tags.
     * @description Options that can be applied to forum or media posts.
     */
    readonly available_tags?: readonly IForumTag[]

    /**
     * @summary Applied tags.
     * @description Tag IDs currently set on a forum or media post.
     */
    readonly applied_tags?: readonly Snowflake[]

    /**
     * @summary Default reaction.
     * @description Emoji offered on posts in a thread-only channel.
     */
    readonly default_reaction_emoji?: DefaultReaction | null

    /**
     * @summary Default thread slowmode.
     * @description Initial slowmode copied to new threads.
     */
    readonly default_thread_rate_limit_per_user?: number

    /**
     * @summary Preferred post order.
     * @description Null when administrators have set no preference.
     */
    readonly default_sort_order?: ForumSortOrder | null

    /**
     * @summary Preferred forum layout.
     * @description Applies to forum channels.
     */
    readonly default_forum_layout?: ForumLayout

    /**
     * @summary Starter message.
     * @description Raw message payload included when creating a forum or media post.
     */
    readonly message?: IMessageResponse
}

export type { IChannel }
