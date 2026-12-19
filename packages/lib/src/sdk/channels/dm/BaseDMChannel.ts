import { ChannelMessageManager } from "../../messages/managers/ChannelMessageManager"
import type { IChannel } from "../../../models/sdk/channels/base/interfaces/IChannel"
import { ChannelType } from "../../../models/sdk/channels/base/enums/ChannelType"
import { BaseChannel } from "../BaseChannel"
import type { ChannelManager } from "../managers/ChannelManager"
import type { User } from "../../users/User"
import { UserManager } from "../../users/UserManager"

/**
 * @summary Base for direct-message channels.
 * @description Shares recipient data, typing indicators, and close behavior for DMs.
 * @example
 * ```ts
 * if (channel instanceof BaseDMChannel) await channel.close()
 * ```
 */
abstract class BaseDMChannel<T extends ChannelType.DM | ChannelType.GROUP_DM> extends BaseChannel<T> {
    /**
     * @summary Channel message operations.
     * @description Uses the channel ID and its owning REST client.
     */
    public readonly messages: ChannelMessageManager

    /**
     * @summary Direct message recipients.
     * @description Contains user snapshots when Discord includes the recipient list. The wire records remain available through toJSON.
     */
    public readonly recipients: readonly User[] | undefined

    /**
     * @summary Creates a channel base snapshot.
     * @description Stores the manager and data shared by direct-message channels.
     * @param manager - Owning channel manager.
     * @param data - Typed Discord channel payload.
     */
    protected constructor(manager: ChannelManager, data: IChannel<T>) {
        super(manager, data)
        this.messages = new ChannelMessageManager(manager.client, data.id)
        const users = new UserManager(manager.client)
        this.recipients = data.recipients?.flatMap((recipient) => users.resolve(recipient) ?? [])
    }

    /**
     * @summary Sends a typing indicator.
     * @description The indicator expires after a short time and does not change the snapshot.
     */
    public sendTyping(): Promise<boolean> {
        return this.triggerTyping()
    }

    /**
     * @summary Closes the direct message channel.
     * @description Calls the same resource operation as deleting a channel.
     */
    public close(): Promise<boolean> {
        return this.delete()
    }
}

export { BaseDMChannel }
