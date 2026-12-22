import { getLauncher, type LauncherId } from "@/lib/apps/registry";
import { openLink } from "@/lib/openLink";
import { useWindowStore, type WindowDestination } from "@/lib/store/windowStore";
import { useDontOpenThisStore } from "@/lib/store/dontOpenThisStore";

/**
 * Activate a launcher the same way from every surface (desktop icon, Start
 * menu, Quick Launch): window apps open (or focus) their singleton window,
 * the CV opens `public/resume.pdf` in a new browser tab (downloading it is the
 * icon's context-menu **Download**), external shortcuts follow their link.
 * `destination` is forwarded to `openWindow` (e.g. a project route).
 */
export function launch(id: LauncherId, destination?: WindowDestination): void {
  const launcher = getLauncher(id);
  if (launcher.kind === "document") {
    // Runs inside the click handler, so popup blockers let the new tab through.
    openLink(launcher.href, true);
  } else if (launcher.kind === "link") {
    openLink(launcher.href, launcher.external);
  } else if (launcher.kind === "action") {
    // Stage 10: the only action is "DON'T OPEN THIS.exe".
    useDontOpenThisStore.getState().open();
  } else {
    useWindowStore.getState().openWindow(launcher.id, destination);
  }
}
