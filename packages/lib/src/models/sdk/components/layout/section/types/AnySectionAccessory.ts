import type { BaseComponent } from "../../../../../../sdk/builders/components/base/BaseComponent"

/**
 * @summary Component that can be a section accessory.
 * @description Matches the component builder accepted by {@link Section.setAccessory}. Its payload must represent a Discord section accessory, such as a button or thumbnail.
 */
type AnySectionAccessory = BaseComponent

export type { AnySectionAccessory }
