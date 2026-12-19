import { AnnouncementMessageManager } from "../../messages/managers/AnnouncementMessageManager"
import type { IChannel } from "../../../models/sdk/channels/base/interfaces/IChannel"
import { ChannelType } from "../../../models/sdk/channels/base/enums/ChannelType"
import type { ChannelManager } from "../managers/ChannelManager"
import { Routes } from "../../globals/Routes"
import { BaseGuildTextChannel } from "./BaseGuildTextChannel"
import type { Snowflake } from "../../../models/sdk/data/snowflakes/types/Snowflake"
import type { IFollowedChannel } from "../../../models/sdk/channels/base/interfaces/IFollowedChannel"

/**
 * @summary Guild announcement channel.
 * @description Can be followed to relay published messages into another channel.
 * @example
 * ```ts
 * if (channel instanceof AnnouncementChannel) await channel.follow(targetChannelId)
 * ```
 */
class AnnouncementChannel extends BaseGuildTextChannel<ChannelType.GUILD_ANNOUNCEMENT> {
    /**
     * @summary Announcement message operations.
     * @description Adds crossposting to the common guild message operations.
     */
    declare public readonly messages: AnnouncementMessageManager

    /**
     * @summary Creates a channel snapshot.
     * @description Binds Discord's response data to the manager that loaded the resource.
     * @param manager - Owning channel manager.
     * @param data - Typed Discord channel payload.
     */
    public constructor(manager: ChannelManager, data: IChannel<ChannelType.GUILD_ANNOUNCEMENT>) {
        super(manager, data)
        this.messages = new AnnouncementMessageManager(manager.client, data.id)
    }

    /**
     * @summary Follows the announcement channel.
     * @description Discord creates a relay webhook in the target channel and returns its identity.
     * @param targetChannelId - Channel that receives published announcements.
     * @param reason - Optional audit log reason.
     */
    public async follow(targetChannelId: Snowflake, reason?: string): Promise<IFollowedChannel | null> {
        const response = await this.manager.client.post<IFollowedChannel>(
            Routes.getChannelFollowers(this.id),
            { webhook_channel_id: targetChannelId },
            reason,
        )
        return response.success ? response.data : null
    }
}

export { AnnouncementChannel }
