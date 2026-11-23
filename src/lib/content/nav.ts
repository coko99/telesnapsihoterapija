import { publicPath } from "./paths";
import type { NavItem, Page } from "./types";

export function publicNavigation(items: NavItem[], pages: Page[]): NavItem[] {
  const byId = new Map(pages.map((page) => [page.id, page]));

  const walk = (list: NavItem[]): NavItem[] => {
    const visible: NavItem[] = [];
    for (const item of list) {
      const children = walk(item.children);
      if (item.pageId) {
        const page = byId.get(item.pageId);
        if (!page || page.status !== "published") continue;
        visible.push({
          ...item,
          href: publicPath(page),
          children,
        });
        continue;
      }
      if (item.href || children.length > 0) {
        visible.push({ ...item, children });
      }
    }
    return visible;
  };

  return walk(items);
}

export function stripPageFromNav(items: NavItem[], pageId: string): NavItem[] {
  return items
    .filter((item) => item.pageId !== pageId)
    .map((item) => ({
      ...item,
      children: stripPageFromNav(item.children, pageId),
    }));
}

export function navDepth(items: NavItem[]): number {
  let max = 0;
  const walk = (list: NavItem[], depth: number) => {
    for (const item of list) {
      max = Math.max(max, depth);
      walk(item.children, depth + 1);
    }
  };
  walk(items, 0);
  return max;
}

export function findNavItem(items: NavItem[], pageId: string): NavItem | null {
  for (const item of items) {
    if (item.pageId === pageId) return item;
    const nested = findNavItem(item.children, pageId);
    if (nested) return nested;
  }
  return null;
}
