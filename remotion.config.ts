/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setConcurrency(4);
Config.setAskAIEnabled(false);
Config.setOverwriteOutput(true);
Config.setVideoImageFormat("jpeg");
Config.setPreferLosslessAudio(true);
Config.setKeyboardShortcutsEnabled(false);
