<script setup>
import { computed } from 'vue'
import { useAuthStore } from './stores/authStore'

const authStore = useAuthStore()
const userEmail = computed(() => authStore.user?.email || 'Deslogado')
</script>

<template>
  <div class="layout">
    <header class="topbar">
      <h2><i class="fa-solid fa-note-sticky"></i> Anotações </h2>
      <span class="muted">Usuario: {{ userEmail }}</span>
    </header>

    <nav class="menu">
      <router-link to="/"><i class="fa-solid fa-house"></i> Início</router-link>
      <router-link to="/login"><i class="fa-solid fa-right-to-bracket"></i> Login</router-link>
      <router-link to="/anotacoes"><i class="fa-solid fa-note-sticky"></i> Anotações</router-link>
      <button v-if="authStore.user" class="linklike" @click="authStore.logout()">
        <i class="fa-solid fa-right-from-bracket"></i> Sair
      </button>
    </nav>

    <router-view></router-view>
  </div>
</template>
