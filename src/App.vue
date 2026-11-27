<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { appStore } from './stores/appStore'
import TopNavLayout from './layouts/TopNavLayout.vue'
import AdminSidebarLayout from './layouts/AdminSidebarLayout.vue'
import ApplyDialog from './components/ApplyDialog.vue'
import AppToast from './components/AppToast.vue'
import FloatingActions from './components/FloatingActions.vue'

const route = useRoute()

const isLoginRoute = computed(() => route.path === '/login' || !appStore.user)
const isAdmin = computed(() => appStore.user?.role === 'admin')
</script>

<template>
  <router-view v-if="isLoginRoute" />

  <AdminSidebarLayout v-else-if="isAdmin">
    <router-view />
  </AdminSidebarLayout>

  <TopNavLayout v-else>
    <router-view />
  </TopNavLayout>

  <ApplyDialog />
  <AppToast />
  <FloatingActions v-if="!isLoginRoute" />
</template>
