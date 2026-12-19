import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"

/**
 * @summary GuildBan.
 * @description Typed Discord guild resource data or request parameters.
 */
interface IGuildBan {
    /**
     * @summary Reason supplied when banning.
     * @description Value for reason in this contract.
     */
    readonly reason: string | null

    /**
     * @summary Banned Discord user.
     * @description Carries Discord's public user data for the banned account.
     */
    readonly user: IPartialUserResponse
}
export type { IGuildBan }
