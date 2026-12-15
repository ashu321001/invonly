"use client"

import * as React from "react"
import { motion } from "motion/react"
import { fadeUp, staggerParent, transition } from "@/lib/motion"

type DivProps = React.ComponentProps<typeof motion.div>

/** Fades content up 8px as it enters the viewport, once. */
export function FadeIn({ delay = 0, ...props }: DivProps & { delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={{
        hidden: fadeUp.hidden,
        show: { opacity: 1, y: 0, transition: { ...transition.base, delay } },
      }}
      {...props}
    />
  )
}

/** Parent that staggers its <StaggerItem> children by 60ms. */
export function Stagger({ delay = 0, ...props }: DivProps & { delay?: number }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10% 0px" }}
      variants={staggerParent(delay)}
      {...props}
    />
  )
}

export function StaggerItem(props: DivProps) {
  return <motion.div variants={fadeUp} {...props} />
}
