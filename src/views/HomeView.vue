<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/authStore'

const authStore = useAuthStore()
const userEmail = computed(() => authStore.user?.email || 'Nenhum usuario logado')
</script>

<template>
  <section class="card">
    <h1><i class="fa-solid fa-house"></i> Inicio</h1>
    <p>App de Anotações</p>
    <p>
      <strong>Status:</strong>
      {{ authStore.user ? 'Logado' : 'Deslogado' }}
      <span class="muted">({{ userEmail }})</span>
    </p>
    <p class="muted">
      Dica: tente acessar o Anotações sem logar para ver a guarda em acao.
    </p>

  </section>
</template>