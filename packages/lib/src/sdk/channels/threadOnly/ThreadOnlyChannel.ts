import { MessagePayloadSerializer } from "../../../internal/messages/MessagePayloadSerializer"
import type { IChannel } from "../../../models/sdk/channels/base/interfaces/IChannel"
import { ChannelType } from "../../../models/sdk/channels/base/enums/ChannelType"
import type { ChannelManager } from "../managers/ChannelManager"
import { Routes } from "../../globals/Routes"
import { GuildChannel } from "../guild/GuildChannel"
import type { IForumPostCreateOptions } from "../../../models/sdk/channels/client/interfaces/IForumPostCreateOptions"
import type { IForumTag } from "../../../models/sdk/channels/base/interfaces/IForumTag"
import type { DefaultReaction } from "../../../models/sdk/channels/base/types/DefaultReaction"
import type { ForumSortOrder } from "../../../models/sdk/channels/base/enums/ForumSortOrder"
import { ChannelThreads } from "../../../internal/channels/ChannelThreads"
import type { ThreadChannel } from "../threads/ThreadChannel"
import type { IArchivedThreadFetchOptions } from "../../../models/sdk/channels/client/interfaces/IArchivedThreadFetchOptions"
import type { IArchivedThreadPage } from "../../../models/sdk/channels/client/interfaces/IArchivedThreadPage"

/**
 * @summary Base for forum and media channels.
 * @description Creates posts as public threads with starter messages and exposes the public archive.
 * @example
 * ```ts
 * if (channel instanceof ThreadOnlyChannel) await channel.createPost({ name: "Showcase", message: { content: "Share your builds here." } })
 * ```
 */
abstract class ThreadOnlyChannel<T extends ChannelType.GUILD_FORUM | ChannelType.GUILD_MEDIA> extends GuildChannel<T> {
    /**
     * @summary Creates a channel base snapshot.
     * @description Stores the manager and data shared by forum and media channels.
     * @param manager - Owning channel manager.
     * @param data - Typed Discord channel payload.
     */
    protected constructor(manager: ChannelManager, data: IChannel<T>) {
        super(manager, data)
    }

    /**
     * @summary Channel topic.
     * @description Description of the forum or media channel.
     */
    public get topic(): string | null | undefined {
        return this.data.topic
    }

    /**
     * @summary Available tags.
     * @description Parent channel tags that can be applied to posts.
     */
    public get availableTags(): readonly IForumTag[] | undefined {
        return this.data.available_tags
    }

    /**
     * @summary Default reaction.
     * @description Emoji Discord offers on new posts by default.
     */
    public get defaultReactionEmoji(): DefaultReaction | null | undefined {
        return this.data.default_reaction_emoji
    }

    /**
     * @summary Post sort order.
     * @description Null means that no preferred sort order has been configured.
     */
    public get defaultSortOrder(): ForumSortOrder | null | undefined {
        return this.data.default_sort_order
    }

    /**
     * @summary Creates a forum or media post.
     * @description Sends the starter message with the thread settings and uses multipart when files are included.
     * @param options - Post title, starter message, tags and optional files and audit reason.
     */
    public createPost(options: IForumPostCreateOptions): Promise<ThreadChannel | null> {
        const { name, message, appliedTags, autoArchiveDuration, rateLimitPerUser, reason, files = [] } = options
        const body = {
            name,
            message: MessagePayloadSerializer.serialize({ ...message }, "starter", files),
            applied_tags: appliedTags,
            auto_archive_duration: autoArchiveDuration,
            rate_limit_per_user: rateLimitPerUser,
        }
        return ChannelThreads.create(this.manager, this.id, Routes.getChannelThreads(this.id), body, reason, files)
    }

    /**
     * @summary Fetches public archived threads.
     * @description The cursor is an archive timestamp. Discord returns a page of threads and memberships.
     * @param options - Optional archive cursor and page size.
     */
    public fetchPublicArchivedThreads(
        options: IArchivedThreadFetchOptions<string> = {},
    ): Promise<IArchivedThreadPage | null> {
        return ChannelThreads.fetchArchived(this.manager, this.id, "public", options)
    }
}

export { ThreadOnlyChannel }
