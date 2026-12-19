import { GuildMessageManager } from "../../messages/managers/GuildMessageManager"
import type { IChannel } from "../../../models/sdk/channels/base/interfaces/IChannel"
import { ChannelType } from "../../../models/sdk/channels/base/enums/ChannelType"
import { GuildChannel } from "../guild/GuildChannel"
import type { ChannelManager } from "../managers/ChannelManager"
import type { VideoQualityMode } from "../../../models/sdk/channels/base/enums/VideoQualityMode"

/**
 * @summary Base for guild voice and stage channels.
 * @description Provides shared voice settings and a typing indicator for the channel's chat.
 * @example
 * ```ts
 * if (channel instanceof BaseGuildVoiceChannel) console.log(channel.bitrate)
 * ```
 */
abstract class BaseGuildVoiceChannel<
    T extends ChannelType.GUILD_VOICE | ChannelType.GUILD_STAGE_VOICE,
> extends GuildChannel<T> {
    /**
     * @summary Channel message operations.
     * @description Uses the channel ID and its owning REST client.
     */
    public readonly messages: GuildMessageManager

    /**
     * @summary Creates a channel base snapshot.
     * @description Stores the manager and data shared by voice and stage channels.
     * @param manager - Owning channel manager.
     * @param data - Typed Discord channel payload.
     */
    protected constructor(manager: ChannelManager, data: IChannel<T>) {
        super(manager, data)
        this.messages = new GuildMessageManager(manager.client, data.id)
    }

    /**
     * @summary Audio bitrate.
     * @description Discord reports this rate in bits per second.
     */
    public get bitrate(): number | undefined {
        return this.data.bitrate
    }

    /**
     * @summary Voice user limit.
     * @description Zero means no limit where Discord supports it.
     */
    public get userLimit(): number | undefined {
        return this.data.user_limit
    }

    /**
     * @summary Voice region.
     * @description Null tells Discord to choose the region automatically.
     */
    public get rtcRegion(): string | null | undefined {
        return this.data.rtc_region
    }

    /**
     * @summary Voice video quality.
     * @description Available when Discord includes a camera quality setting.
     */
    public get videoQualityMode(): VideoQualityMode | undefined {
        return this.data.video_quality_mode
    }

    /**
     * @summary Sends a typing indicator.
     * @description The indicator expires after a short time and does not change the snapshot.
     */
    public sendTyping(): Promise<boolean> {
        return this.triggerTyping()
    }
}

export { BaseGuildVoiceChannel }
