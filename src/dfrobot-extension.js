/**
 * DFRobot custom-extension catalogue (one independent extension per device).
 *
 * This module is the integration point between the declarative device
 * catalogue (src/dfrobot/), the DSH authoring catalogue / reference
 * generator, and the real mPython desktop custom-extension format.
 */

import { buildDfrCatalog, DFR_MASTER, DFR_WIKI_URL, DFR_COLOURS, DFR_SHARED_DEFS, dfrRenderBlock } from './dfrobot/extension-builder.js'
import { DFR_DEVICES } from './dfrobot/devices.js'

export { DFR_MASTER, DFR_WIKI_URL, DFR_COLOURS, DFR_SHARED_DEFS, dfrRenderBlock, DFR_DEVICES }

const catalog = buildDfrCatalog(DFR_DEVICES)

/** One entry per device: id = `dfrobot_<deviceId>`. */
export const DFR_EXTENSIONS = catalog.extensions
/** Concatenated JS evaluated by mPython's own custom-extension store hook. */
export const DFROBOT_EXTENSION_JS = DFR_EXTENSIONS
  .map(extension => `${extension.blocksJs}\n${extension.generatorsJs}`)
  .join('\n')
/** Metadata entries for `block_other_data.json`. */
export const DFR_METADATA = catalog.metadata
export function dfrobotMetadataEntries() { return catalog.metadata }
/** DSH block catalogues (raw; blockdefs.js converts inputs to pickers). */
export const DFR_BLOCK_DEFS = catalog.blockDefs
export const DFR_CATEGORIES = catalog.categories
export const DFR_NUMBER_TYPES = catalog.numberTypes
/** Reference generator records: { type, role, spec, defs: [[key, code], ...] }. */
export const DFR_GENERATION = catalog.generation
/** All Python definitions keyed by definition key. */
export const DFR_DEFINITIONS = catalog.definitions
/** Lookup a device record by extension id (or device id). */
export function dfrDeviceByExtension(extensionId) {
  return DFR_DEVICES.find(device => `dfrobot_${device.id}` === extensionId) ?? null
}
