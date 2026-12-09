<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import IconExpandMore from '@/components/icons/IconExpandMore.vue'
import IconExpandLess from '@/components/icons/IconExpandLess.vue'

interface Props {
  /** id of the clipped region; target of aria-controls. Must be unique on the page. */
  regionId: string
  /** Already translated label while collapsed. */
  expandLabel: string
  /** Already translated label while expanded. */
  collapseLabel: string
  /** 'inverse' on the dark projects gradient, 'tonal' on light surfaces. */
  variant: 'inverse' | 'tonal'
}

defineProps<Props>()

const expanded = ref(false)
const settled = ref(false)
const contentHeight = ref(0)
const region = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)

let resizeObserver: ResizeObserver | null = null

function toggle(): void {
  if (!expanded.value) {
    if (content.value) {
      contentHeight.value = Math.ceil(content.value.getBoundingClientRect().height)
    }
    expanded.value = true
    settled.value = false
    return
  }

  settled.value = false
  expanded.value = false
  if (region.value && region.value.getBoundingClientRect().top < 0) {
    region.value.scrollIntoView({ block: 'start', behavior: 'auto' })
  }
}

function onTransitionEnd(event: TransitionEvent): void {
  if (event.propertyName === 'max-height' && expanded.value) {
    settled.value = true
  }
}

onMounted(() => {
  if (typeof ResizeObserver === 'undefined' || !content.value) return
  resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      contentHeight.value = Math.ceil(entry.contentRect.height)
    }
  })
  resizeObserver.observe(content.value)
})

onUnmounted(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <div
    :class="[
      'peek-collapse',
      `peek-collapse--${variant}`,
      { 'peek-collapse--expanded': expanded, 'peek-collapse--settled': settled },
    ]"
    :style="contentHeight > 0 ? { '--peek-content-height': `${contentHeight}px` } : undefined"
  >
    <div
      :id="regionId"
      ref="region"
      class="peek-collapse__region"
      :inert="!expanded"
      @transitionend.self="onTransitionEnd"
    >
      <div ref="content" class="peek-collapse__content"><slot /></div>
    </div>
    <div class="peek-collapse__toggle-row">
      <button
        type="button"
        class="peek-collapse__toggle"
        :aria-expanded="expanded"
        :aria-controls="regionId"
        @click="toggle"
      >
        <span class="peek-collapse__icon" aria-hidden="true">
          <IconExpandLess v-if="expanded" />
          <IconExpandMore v-else />
        </span>
        {{ expanded ? collapseLabel : expandLabel }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.peek-collapse__region {
  max-height: var(--peek-collapsed-height, 150px);
  overflow: hidden;
  -webkit-mask-image: linear-gradient(#000 35%, transparent);
  mask-image: linear-gradient(#000 35%, transparent);
  transition: max-height 0.45s ease;
  scroll-margin-top: var(--nav-height);
}

.peek-collapse__content {
  display: flow-root;
}

.peek-collapse--expanded .peek-collapse__region {
  max-height: var(--peek-content-height, none);
  -webkit-mask-image: none;
  mask-image: none;
}

.peek-collapse--expanded.peek-collapse--settled .peek-collapse__region {
  overflow: visible;
}

.peek-collapse__toggle-row {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  margin-top: var(--peek-toggle-offset, -42px);
  transition: margin-top 0.45s ease;
}

.peek-collapse--expanded .peek-collapse__toggle-row {
  margin-top: var(--peek-toggle-offset-expanded, 0px);
}

.peek-collapse__toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  height: 48px;
  padding: 0 24px;
  border-radius: var(--radius-full);
  font: 600 16px/22px var(--font-family-base);
  cursor: pointer;
}

.peek-collapse__icon {
  display: inline-flex;
  width: 20px;
  height: 20px;
}

.peek-collapse--inverse .peek-collapse__toggle {
  border: 1px solid rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.14);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  color: var(--color-on-footer);
}

.peek-collapse--inverse .peek-collapse__toggle:hover {
  background: rgba(255, 255, 255, 0.26);
}

.peek-collapse--inverse .peek-collapse__toggle:focus-visible {
  outline-color: var(--color-on-footer);
}

.peek-collapse--tonal .peek-collapse__toggle {
  border: 1px solid var(--color-primary);
  background: var(--color-primary-container);
  color: var(--color-on-primary-container);
}

.peek-collapse--tonal .peek-collapse__toggle:hover {
  background: var(--color-surface-container);
}
</style>
