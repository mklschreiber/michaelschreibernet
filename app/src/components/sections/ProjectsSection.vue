<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import ProjectCard from '@/components/ProjectCard.vue'
import PeekCollapse from '@/components/PeekCollapse.vue'
import type { Project } from '@/types/project'
import projectsData from '@/data/projects.json'
import { splitForPeek } from '@/utils/peekSplit'

const { t } = useI18n()

const projects: Project[] = projectsData as Project[]
const { visible, hidden } = splitForPeek(projects)
</script>

<template>
  <section id="projects" class="section projects-section" aria-labelledby="projects-title">
    <div class="section__inner">
      <h2 id="projects-title" class="section__title projects-section__title">
        {{ t('projects.title') }}
      </h2>
      <p class="section__subtitle projects-section__subtitle">{{ t('projects.subtitle') }}</p>

      <div class="projects-section__list">
        <ProjectCard v-for="project in visible" :key="project.id" :project="project" />
        <PeekCollapse
          v-if="hidden.length"
          class="projects-section__more"
          region-id="projects-more"
          variant="inverse"
          :expand-label="t('projects.showAll')"
          :collapse-label="t('projects.showLess')"
        >
          <div class="projects-section__hidden-list">
            <ProjectCard v-for="project in hidden" :key="project.id" :project="project" />
          </div>
        </PeekCollapse>
      </div>
    </div>
  </section>
</template>

<style scoped>
.projects-section {
  background: var(--gradient-projects);
  color: var(--color-on-footer);
}

.projects-section__title {
  background-image: var(--gradient-text-inverse);
}

.projects-section__subtitle {
  color: var(--color-on-footer);
  opacity: 0.88;
}

.projects-section__list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.projects-section__hidden-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
}

.projects-section__more {
  --peek-collapsed-height: 150px;
  --peek-toggle-offset: -42px;
  --peek-toggle-offset-expanded: var(--spacing-xl);
}

@media (max-width: 768px) {
  .projects-section__more {
    --peek-collapsed-height: 120px;
  }
}
</style>
