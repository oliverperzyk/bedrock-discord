import type { Snowflake } from "../../models/sdk/data/snowflakes/types/Snowflake"
import type { IUserAvatarDecorationData } from "../../models/sdk/users/base/interfaces/IUserAvatarDecorationData"
import type { IUserCollectibles } from "../../models/sdk/users/base/interfaces/IUserCollectibles"
import type { IUserPrimaryGuild } from "../../models/sdk/users/base/interfaces/IUserPrimaryGuild"
import type { IPartialUserResponse } from "../../models/sdk/users/wire/interfaces/IPartialUserResponse"

/**
 * @summary Shared account profile behavior.
 * @description Reads public user data without making assumptions about guild context or supported REST operations.
 */
abstract class BaseUser {
    /**
     * @summary Creates an account profile view.
     * @description Accepts a known account ID even when Discord omits its embedded profile.
     * @param id - Account snowflake.
     * @param profile - Public user payload included in the response.
     */
    protected constructor(
        public readonly id: Snowflake,
        private readonly profile?: IPartialUserResponse,
    ) {}

    /**
     * @summary Account username.
     * @description May be absent from an embedded profile.
     */
    public get username(): IPartialUserResponse["username"] {
        return this.profile?.username
    }

    /**
     * @summary Legacy discriminator.
     * @description Uses zero for accounts with a migrated username.
     */
    public get discriminator(): IPartialUserResponse["discriminator"] {
        return this.profile?.discriminator
    }

    /**
     * @summary Account display name.
     * @description Distinguishes an omitted field from an explicitly unset display name.
     */
    public get globalName(): IPartialUserResponse["global_name"] {
        return this.profile?.global_name
    }

    /**
     * @summary Account avatar hash.
     * @description Null means Discord uses the default avatar.
     */
    public get avatar(): IPartialUserResponse["avatar"] {
        return this.profile?.avatar
    }

    /**
     * @summary Account banner hash.
     * @description Null means Discord has no configured banner.
     */
    public get banner(): IPartialUserResponse["banner"] {
        return this.profile?.banner
    }

    /**
     * @summary Bot account.
     * @description Indicates whether the account belongs to an application when supplied.
     */
    public get bot(): IPartialUserResponse["bot"] {
        return this.profile?.bot
    }

    /**
     * @summary Discord system account.
     * @description Indicates whether Discord operates the account when supplied.
     */
    public get system(): IPartialUserResponse["system"] {
        return this.profile?.system
    }

    /**
     * @summary Account accent color.
     * @description Contains the RGB integer when the response includes one.
     */
    public get accentColor(): IPartialUserResponse["accent_color"] {
        return this.profile?.accent_color
    }

    /**
     * @summary Public account flags.
     * @description Contains the Discord bitfield when supplied.
     */
    public get publicFlags(): IPartialUserResponse["public_flags"] {
        return this.profile?.public_flags
    }

    /**
     * @summary Equipped avatar decoration.
     * @description Maps the decoration to the SDK's camel-cased profile model.
     */
    public get avatarDecorationData(): IUserAvatarDecorationData | null | undefined {
        const decoration = this.profile?.avatar_decoration_data
        return decoration == null ? decoration : { asset: decoration.asset, skuId: decoration.sku_id }
    }

    /**
     * @summary Equipped profile collectibles.
     * @description Preserves an empty collectibles object when Discord supplies one without a nameplate.
     */
    public get collectibles(): IUserCollectibles | null | undefined {
        const collectibles = this.profile?.collectibles
        if (collectibles == null) return collectibles
        const nameplate = collectibles.nameplate
        if (nameplate === undefined) return {}
        if (nameplate === null) return { nameplate }
        return {
            nameplate: {
                skuId: nameplate.sku_id,
                asset: nameplate.asset,
                label: nameplate.label,
                palette: nameplate.palette,
            },
        }
    }

    /**
     * @summary Displayed primary guild identity.
     * @description Maps the account's server tag and preserves null identity values.
     */
    public get primaryGuild(): IUserPrimaryGuild | null | undefined {
        const guild = this.profile?.primary_guild
        return guild == null
            ? guild
            : {
                  identityGuildId: guild.identity_guild_id,
                  identityEnabled: guild.identity_enabled,
                  tag: guild.tag,
                  badge: guild.badge,
              }
    }

    /**
     * @summary Best available account display name.
     * @description Prefers the global display name and falls back to the username.
     */
    public get displayName(): string | undefined {
        return this.globalName ?? this.username
    }

    /**
     * @summary Builds the account avatar URL.
     * @description Uses GIF for an animated hash and preserves null or omitted hashes.
     */
    public avatarURL(): string | null | undefined {
        const hash = this.avatar
        return hash == null
            ? hash
            : `https://cdn.discordapp.com/avatars/${this.id}/${hash}.${hash.startsWith("a_") ? "gif" : "png"}`
    }

    /**
     * @summary Builds the default Discord avatar URL.
     * @description Uses the account's username system and returns undefined when the discriminator was omitted.
     */
    public defaultAvatarURL(): string | undefined {
        const discriminator = this.discriminator
        if (discriminator === undefined || !/^\d+$/.test(discriminator)) return undefined
        const index = discriminator === "0" ? Number((BigInt(this.id) >> 22n) % 6n) : Number(discriminator) % 5
        return `https://cdn.discordapp.com/embed/avatars/${index}.png`
    }

    /**
     * @summary Builds the displayed account avatar URL.
     * @description Uses the default avatar when Discord explicitly reports that the account has no custom avatar.
     */
    public displayAvatarURL(): string | undefined {
        const url = this.avatarURL()
        return url === null ? this.defaultAvatarURL() : url
    }

    /**
     * @summary Builds the account banner URL.
     * @description Uses GIF for an animated hash and preserves null or omitted hashes.
     */
    public bannerURL(): string | null | undefined {
        const hash = this.banner
        return hash == null
            ? hash
            : `https://cdn.discordapp.com/banners/${this.id}/${hash}.${hash.startsWith("a_") ? "gif" : "png"}`
    }
}

export { BaseUser }
