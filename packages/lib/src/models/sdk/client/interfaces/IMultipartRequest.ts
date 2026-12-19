import type { HttpHeader } from "@minecraft/server-net"
import type { IMultipartFile } from "./IMultipartFile"

/**
 * @summary Authenticated multipart adapter request.
 * @description The adapter encodes the form and supplies its Content-Type boundary.
 */
interface IMultipartRequest {
    /**
     * @summary Destination URL.
     * @description Absolute Discord URL with the configured API version.
     */
    readonly url: string

    /**
     * @summary Request method.
     * @description Creation uses POST and message edits use PATCH.
     */
    readonly method: "POST" | "PATCH"

    /**
     * @summary Request headers.
     * @description Authentication and optional audit reason.
     */
    readonly headers: readonly HttpHeader[]

    /**
     * @summary Text fields.
     * @description Unencoded form parts, including payload_json when used by the endpoint.
     */
    readonly fields: Readonly<Record<string, string>>

    /**
     * @summary File parts.
     * @description Named binary parts with filenames and media types.
     */
    readonly files: readonly IMultipartFile[]
}

export type { IMultipartRequest }
