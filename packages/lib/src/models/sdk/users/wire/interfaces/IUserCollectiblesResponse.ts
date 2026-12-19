import type { IUserNameplateResponse } from "./IUserNameplateResponse"

/**
 * @summary Profile collectibles wire payload.
 * @description Contains equipped collectible items shared by Discord.
 */
interface IUserCollectiblesResponse {
    /**
     * @summary Equipped nameplate.
     * @description May be omitted, or null when no nameplate is equipped.
     */
    readonly nameplate?: IUserNameplateResponse | null
}

export type { IUserCollectiblesResponse }
