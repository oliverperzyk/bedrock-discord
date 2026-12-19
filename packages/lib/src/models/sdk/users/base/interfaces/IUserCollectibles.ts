import type { IUserNameplate } from "./IUserNameplate"

/**
 * @summary User collectibles.
 * @description Profile cosmetics excluding avatar decorations and profile effects.
 */
interface IUserCollectibles {
    /**
     * @summary Equipped nameplate.
     * @description Nameplate currently shown on the profile. Null means no nameplate is equipped.
     */
    readonly nameplate?: IUserNameplate | null
}

export type { IUserCollectibles }
