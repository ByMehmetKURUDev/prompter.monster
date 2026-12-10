/**
 * Everything the Studio needs to build output, behind one import: both prompt engines, the knowledge base and the
 * project-file exports.
 *
 * The Studio loads this module by itself, after the page is interactive (components/studio/usePromptLib.ts), so the
 * engines never sit on the page's critical path. Server code imports ./prompt and ./exports directly.
 */
export * from "./prompt";
export { PROJECT_FILES, buildProjectFiles } from "./exports";
