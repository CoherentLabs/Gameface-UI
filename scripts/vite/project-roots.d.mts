/**
 * Types for `project-roots.mjs`. The implementation is plain JavaScript so that
 * `generate-image-types.mjs` can run under plain `node`; this file keeps it
 * typed where `vite.config.mts` imports it.
 */

import type { Alias } from 'vite';

export declare const DEFAULT_TEMPLATE: string;

export interface ProjectRoots {
    /** The template laid over `src/`, or null when the project has no `templates/` folder. */
    template: string | null;
    /** The `src` folders, bottom first: the boilerplate's, then the template's. */
    src: string[];
    /** `<src>/views` for each of `src`. */
    views: string[];
    /** `<src>/assets` for each of `src`. */
    assets: string[];
    /** `<src>/custom-components` for each of `src`. */
    customComponents: string[];
}

/** Ids of the templates in `<projectRoot>/templates`: folders holding a `template.json`. */
export declare function listTemplates(projectRoot: string): string[];

export interface TemplateInfo {
    /** The template's folder name. */
    id: string;
    /** Display name from `template.json`, or the id when it has none. */
    name: string;
    description?: string;
}

/** A template's `template.json`, with its folder name as `id`. */
export declare function readTemplate(projectRoot: string, id: string): TemplateInfo;

/**
 * `src/`, plus the template laid over it when the project has a `templates/`
 * folder. `template` defaults to the `TEMPLATE` environment variable, then `starter`.
 *
 * @throws If `template` names no template.
 */
export declare function projectRoots(projectRoot: string, template?: string): ProjectRoots;

/**
 * A Vite alias that points at several folders laid over each other, bottom first:
 * an import resolves to the topmost folder that has the file.
 */
export declare function overlayAlias(find: string, dirs: string[]): Alias;
