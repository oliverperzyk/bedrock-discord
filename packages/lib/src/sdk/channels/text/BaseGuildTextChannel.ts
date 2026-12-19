import { GuildMessageManager } from "../../messages/managers/GuildMessageManager"
import type { IChannel } from "../../../models/sdk/channels/base/interfaces/IChannel"
import { ChannelType } from "../../../models/sdk/channels/base/enums/ChannelType"
import type { ChannelManager } from "../managers/ChannelManager"
import { Routes } from "../../globals/Routes"
import { GuildChannel } from "../guild/GuildChannel"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { IThreadFromMessageOptions } from "../../../models/sdk/channels/client/interfaces/IThreadFromMessageOptions"
import { ChannelThreads } from "../../../internal/channels/ChannelThreads"
import type { ThreadChannel } from "../threads/ThreadChannel"
import type { IArchivedThreadFetchOptions } from "../../../models/sdk/channels/client/interfaces/IArchivedThreadFetchOptions"
import type { IArchivedThreadPage } from "../../../models/sdk/channels/client/interfaces/IArchivedThreadPage"

/**
 * @summary Base for guild text and announcement channels.
 * @description Shares message-backed thread creation and public archive listing across both channel types.
 * @example
 * ```ts
 * if (channel instanceof BaseGuildTextChannel) await channel.fetchPublicArchivedThreads({ limit: 25 })
 * ```
 */
abstract class BaseGuildTextChannel<
    T extends ChannelType.GUILD_TEXT | ChannelType.GUILD_ANNOUNCEMENT,
> extends GuildChannel<T> {
    /**
     * @summary Channel message operations.
     * @description Uses the channel ID and its owning REST client.
     */
    public readonly messages: GuildMessageManager

    /**
     * @summary Creates a channel base snapshot.
     * @description Stores the manager and data shared by guild text and announcement channels.
     * @param manager - Owning channel manager.
     * @param data - Typed Discord channel payload.
     */
    protected constructor(manager: ChannelManager, data: IChannel<T>) {
        super(manager, data)
        this.messages = new GuildMessageManager(manager.client, data.id)
    }

    /**
     * @summary Channel topic.
     * @description Optional description visible in the channel.
     */
    public get topic(): string | null | undefined {
        return this.data.topic
    }

    /**
     * @summary Most recent message ID.
     * @description Can reference a message that no longer exists.
     */
    public get lastMessageId(): Snowflake | null | undefined {
        return this.data.last_message_id
    }

    /**
     * @summary Sends a typing indicator.
     * @description The indicator expires after a short time and does not change the snapshot.
     */
    public sendTyping(): Promise<boolean> {
        return this.triggerTyping()
    }

    /**
     * @summary Creates a thread from an existing message.
     * @description Discord chooses the thread type from the parent and reuses the message ID for the new thread.
     * @param messageId - Existing message snowflake in this channel.
     * @param options - Thread title, archive duration, slowmode and audit reason.
     */
    public createThreadFromMessage(
        messageId: Snowflake,
        options: IThreadFromMessageOptions,
    ): Promise<ThreadChannel | null> {
        return ChannelThreads.create(
            this.manager,
            this.id,
            Routes.getChannelMessageThreads(this.id, messageId),
            {
                name: options.name,
                auto_archive_duration: options.autoArchiveDuration,
                rate_limit_per_user: options.rateLimitPerUser,
            },
            options.reason,
        ).then((thread) => {
            if (thread) this.manager.client.invalidateResource(Routes.getChannelMessages(this.id, messageId))
            return thread
        })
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

export { BaseGuildTextChannel }
