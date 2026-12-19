import type { Snowflake } from "../../../data/snowflakes/types/Snowflake"
import type { UserNameplatePalette } from "../../base/enums/UserNameplatePalette"

/**
 * @summary Profile nameplate wire payload.
 * @description Describes the equipped nameplate's asset and palette.
 */
interface IUserNameplateResponse {
    /**
     * @summary Nameplate SKU.
     * @description Identifies the nameplate in the shop.
     */
    readonly sku_id: Snowflake

    /**
     * @summary Nameplate asset.
     * @description Contains the CDN path fragment.
     */
    readonly asset: string

    /**
     * @summary Nameplate label.
     * @description Contains the label supplied by Discord.
     */
    readonly label: string

    /**
     * @summary Nameplate palette.
     * @description Selects the profile background colors.
     */
    readonly palette: UserNameplatePalette
}

export type { IUserNameplateResponse }
