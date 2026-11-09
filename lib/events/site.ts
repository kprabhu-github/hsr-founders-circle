// The events this deployment shows: published events, plus samples in preview mode only.
import { isPreviewMode } from "../preview.ts";
import { visibleEvents } from "./calendar.ts";
import { EVENTS } from "./events.ts";

export const SITE_EVENTS = visibleEvents(EVENTS, isPreviewMode);
