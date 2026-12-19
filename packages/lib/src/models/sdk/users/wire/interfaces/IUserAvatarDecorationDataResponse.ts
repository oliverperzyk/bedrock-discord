import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"

/**
 * @summary Avatar decoration wire payload.
 * @description Preserves Discord's CDN asset and purchase SKU.
 */
interface IUserAvatarDecorationDataResponse {
    /**
     * @summary Decoration asset.
     * @description Identifies the decoration on Discord's CDN.
     */
    readonly asset: string

    /**
     * @summary Decoration SKU.
     * @description Identifies the decoration in the shop.
     */
    readonly sku_id: Snowflake
}

export type { IUserAvatarDecorationDataResponse }
