import { createCn } from "cn/config"

/**
 * Class merging for InvOnly. Registers our custom type scale so that
 * `text-display` (a size) is never mistaken for a colour like `text-ink`.
 */
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "h1", "h2", "h3", "lede", "eyebrow"] }],
    },
  },
})
