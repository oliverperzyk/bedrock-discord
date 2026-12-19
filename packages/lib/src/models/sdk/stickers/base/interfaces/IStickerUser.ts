import type { IUserResponse } from "../../../users/wire/interfaces/IUserResponse"

/**
 * @summary Sticker uploader wire data.
 * @description Shares the full public user payload when Discord includes the uploader.
 */
type IStickerUser = IUserResponse

export type { IStickerUser }
