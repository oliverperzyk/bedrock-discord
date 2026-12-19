import type { IPartialUserResponse } from "../../../users/wire/interfaces/IPartialUserResponse"
import type { IUserResponse } from "../../../users/wire/interfaces/IUserResponse"

/**
 * @summary Emoji uploader wire data.
 * @description An emoji response can omit the global display name while supplying the uploader's basic identity and avatar.
 */
type IEmojiUser = IPartialUserResponse & Pick<IUserResponse, "username" | "discriminator" | "avatar">

export type { IEmojiUser }
