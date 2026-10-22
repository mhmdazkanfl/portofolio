import { NAV_ITEMS } from "#lib/constant.ts";

/** Position of a path in `NAV_ITEMS`, or -1 when it isn't a nav page. */
export function navIndex(pathname: string) {
  return NAV_ITEMS.findIndex(({ href }) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)
  );
}
