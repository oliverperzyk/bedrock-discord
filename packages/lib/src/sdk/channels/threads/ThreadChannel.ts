import { Message } from "../../messages/Message"
import { UserManager } from "../../users/UserManager"
import { GuildMessageManager } from "../../messages/managers/GuildMessageManager"
import type { IChannel } from "../../../models/sdk/channels/base/interfaces/IChannel"
import { ChannelType } from "../../../models/sdk/channels/base/enums/ChannelType"
import type { ChannelManager } from "../managers/ChannelManager"
import { Routes } from "../../globals/Routes"
import { BaseChannel } from "../BaseChannel"
import { ThreadMemberManager } from "../managers/ThreadMemberManager"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { ThreadChannelType } from "../../../models/sdk/channels/base/types/ThreadChannelType"
import type { IThreadEditOptions } from "../../../models/sdk/channels/client/interfaces/IThreadEditOptions"
import type { IChannelPermissionOptions } from "../../../models/sdk/channels/client/interfaces/IChannelPermissionOptions"
import type { IThreadMember } from "../../../models/sdk/channels/base/interfaces/IThreadMember"
import type { IThreadMetadata } from "../../../models/sdk/channels/base/interfaces/IThreadMetadata"

/**
 * @summary Discord thread snapshot.
 * @description Represents public, private, and announcement threads with shared membership and settings operations.
 * @example
 * ```ts
 * if (channel instanceof ThreadChannel) {
 *     await channel.join()
 *     const members = await channel.members.list({ limit: 25 })
 * }
 * ```
 */
class ThreadChannel extends BaseChannel<ThreadChannelType> {
    /**
     * @summary Channel message operations.
     * @description Uses the channel ID and its owning REST client.
     */
    public readonly messages: GuildMessageManager

    /**
     * @summary Starter message.
     * @description Includes the starter when Discord embeds it in the thread response.
     */
    public readonly starterMessage: Message | undefined

    /**
     * @summary Thread member manager.
     * @description Queries or changes the membership of this thread.
     */
    public readonly members: ThreadMemberManager

    /**
     * @summary Creates a thread snapshot.
     * @description Binds a member manager to the thread identifier so membership operations target this resource.
     * @param manager - Owning channel manager.
     * @param data - Discord thread channel response.
     */
    public constructor(manager: ChannelManager, data: IChannel<ThreadChannelType>) {
        super(manager, data)
        this.starterMessage =
            data.message === undefined ? undefined : new Message(new UserManager(manager.client), data.message)
        this.messages = new GuildMessageManager(manager.client, data.id)
        this.members = new ThreadMemberManager(manager.client, data.id)
    }

    /**
     * @summary Owning guild.
     * @description Available when Discord includes a guild ID.
     */
    public get guildId(): Snowflake | undefined {
        return this.data.guild_id
    }

    /**
     * @summary Parent channel.
     * @description Identifies the channel containing this thread when supplied.
     */
    public get parentId(): Snowflake | null | undefined {
        return this.data.parent_id
    }

    /**
     * @summary Thread owner.
     * @description Identifies the creator of the thread.
     */
    public get ownerId(): Snowflake | undefined {
        return this.data.owner_id
    }

    /**
     * @summary Thread metadata.
     * @description Contains archive state, timestamps, and invitation settings.
     */
    public get metadata(): IThreadMetadata | undefined {
        return this.data.thread_metadata
    }

    /**
     * @summary Current user's membership.
     * @description Discord includes this in certain responses, such as a channel item fetch.
     */
    public get member(): IThreadMember | undefined {
        return this.data.member
    }

    /**
     * @summary Applied post tags.
     * @description Tag IDs on a forum or media post.
     */
    public get appliedTags(): readonly Snowflake[] | undefined {
        return this.data.applied_tags
    }

    /**
     * @summary Edits a thread.
     * @description Updates thread settings and lets Discord enforce restrictions based on the parent channel.
     * @param options - Thread settings and optional audit reason.
     */
    public async edit(options: IThreadEditOptions): Promise<ThreadChannel | null> {
        if (options.invitable !== undefined && this.type !== ChannelType.PRIVATE_THREAD)
            throw new TypeError("Only private threads support the invitable setting.")
        const channel = await this.update(
            {
                name: options.name,
                archived: options.archived,
                auto_archive_duration: options.autoArchiveDuration,
                locked: options.locked,
                invitable: options.invitable,
                rate_limit_per_user: options.rateLimitPerUser,
                flags: options.flags,
                applied_tags: options.appliedTags,
            },
            options.reason,
        )
        return channel instanceof ThreadChannel ? channel : null
    }

    /**
     * @summary Sends a typing indicator.
     * @description The indicator expires after a short time and does not change the snapshot.
     */
    public sendTyping(): Promise<boolean> {
        return this.triggerTyping()
    }

    /**
     * @summary Fetches a guild member's computed permissions.
     * @description Discord combines roles and channel overwrites and optionally applies implicit masking.
     * @param userId - Guild member's user snowflake.
     * @param options - Controls implicit permission masking.
     */
    public fetchMemberPermissions(userId: Snowflake, options: IChannelPermissionOptions = {}): Promise<string | null> {
        return this.fetchPermissions("member", userId, options)
    }

    /**
     * @summary Fetches a role's computed permissions.
     * @description Discord includes the default role and the relevant channel overwrites.
     * @param roleId - Guild role snowflake.
     * @param options - Controls implicit permission masking.
     */
    public fetchRolePermissions(roleId: Snowflake, options: IChannelPermissionOptions = {}): Promise<string | null> {
        return this.fetchPermissions("role", roleId, options)
    }

    /**
     * @summary Joins the thread as the authenticated user.
     * @description Treats a successful empty response as a completed join.
     */
    public async join(): Promise<boolean> {
        const response = await this.manager.client.put(Routes.getChannelThreadMember(this.id, "@me"))
        if (response.success) this.invalidate()
        return response.success
    }

    /**
     * @summary Leaves the thread as the authenticated user.
     * @description Clears the cached snapshot after leaving the thread.
     */
    public async leave(): Promise<boolean> {
        const response = await this.manager.client.delete(Routes.getChannelThreadMember(this.id, "@me"))
        if (response.success) this.invalidate()
        return response.success
    }
}

export { ThreadChannel }
