<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { collection, addDoc, onSnapshot, query, where, deleteDoc, doc } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

const titulo = ref('')
const conteudo = ref('')
const anotacoes = ref([])
const aviso = ref('')
const loading = ref(false)

let unsubscribe = null

const salvarAnotacao = async () => {
  aviso.value = ''
  
  if (!titulo.value || !conteudo.value) {
    aviso.value = 'Preencha título e conteúdo!'
    return
  }

  if (!auth.currentUser) {
    aviso.value = 'Você não está logado!'
    return
  }

  loading.value = true

  try {
    const uid = auth.currentUser.uid
    
    const docRef = await addDoc(collection(db, 'anotacoes'), {
      titulo: titulo.value,
      conteudo: conteudo.value,
      userId: uid,
      criadoEm: new Date(),
      atualizadoEm: new Date()
    })
    
    console.log('✅ Anotação salva!', docRef.id)
    
    titulo.value = ''
    conteudo.value = ''
    aviso.value = '✅ Anotação salva com sucesso!'
    setTimeout(() => { aviso.value = '' }, 2000)
  } catch (error) {
    console.error('❌ ERRO:', error)
    aviso.value = 'Erro: ' + error.message
  } finally {
    loading.value = false
  }
}

const ouvirAnotacoes = () => {
  const q = query(
    collection(db, 'anotacoes'),
    where('userId', '==', auth.currentUser.uid)
  )

  unsubscribe = onSnapshot(q, (snapshot) => {
    anotacoes.value = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data()
    })).sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
  })
}

const deletarAnotacao = async (id) => {
  if (!confirm('Tem certeza que deseja deletar?')) return
  
  try {
    await deleteDoc(doc(db, 'anotacoes', id))
    console.log('✅ Anotação deletada!')
  } catch (error) {
    console.error('❌ Erro ao deletar:', error)
  }
}

onMounted(() => {
  if (auth.currentUser) {
    ouvirAnotacoes()
  }
})

onBeforeUnmount(() => {
  if (unsubscribe) unsubscribe()
})
</script>


<template>
  <section class="card">

    <h1><i class="fa-solid fa-note-sticky"></i> Minhas Anotações</h1>
    <p class="muted">Organize suas ideias com anotações sincronizadas na nuvem.</p>

    <div class="form-anotacao">
      <input 
        v-model="titulo" 
        placeholder="Título da anotação" 
        class="input-titulo"
      />
      <textarea 
        v-model="conteudo" 
        placeholder="Escreva sua anotação aqui..." 
        class="textarea-conteudo"
      ></textarea>
      <button @click="salvarAnotacao" :disabled="loading" class="btn-salvar">
        <i class="fa-solid fa-save"></i> {{ loading ? 'Salvando...' : 'Salvar Anotação' }}
      </button>
    </div>

    <p v-if="aviso" class="error">
      <i class="fa-solid fa-triangle-exclamation"></i> {{ aviso }}
    </p>

    <h3>Anotações Recentes</h3>

    <div v-if="anotacoes.length" class="lista-anotacoes">
      <div v-for="anotacao in anotacoes" :key="anotacao.id" class="anotacao-item">
        <div class="anotacao-header">
          <h4>{{ anotacao.titulo }}</h4>
          <button @click="deletarAnotacao(anotacao.id)" class="btn-deletar" title="Deletar">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
        <p class="anotacao-conteudo">{{ anotacao.conteudo }}</p>
        <span class="anotacao-data">
          {{ new Date(anotacao.criadoEm?.toDate?.() || anotacao.criadoEm).toLocaleDateString('pt-BR') }}
        </span>
      </div>
    </div>

    <p v-else class="muted">Nenhuma anotação yet. Crie uma nova!</p>

  </section>
</template>

<style scoped>
.form-anotacao {
  background: rgba(20, 184, 166, 0.05);
  border: 1px solid rgba(20, 184, 166, 0.2);
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 32px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.input-titulo {
  padding: 14px 16px;
  border: 1.5px solid rgba(20, 184, 166, 0.3);
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  background: rgba(30, 41, 59, 0.8);
  color: #e2e8f0;
  font-family: inherit;
  transition: all 0.3s ease;
}

.input-titulo:focus {
  outline: none;
  border-color: #14b8a6;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2);
  background: rgba(30, 41, 59, 0.9);
}

.input-titulo::placeholder,
.textarea-conteudo::placeholder {
  color: #64748b;
}

.textarea-conteudo {
  padding: 14px 16px;
  border: 1.5px solid rgba(20, 184, 166, 0.3);
  border-radius: 8px;
  font-size: 14px;
  background: rgba(30, 41, 59, 0.8);
  color: #e2e8f0;
  font-family: inherit;
  resize: vertical;
  min-height: 120px;
  transition: all 0.3s ease;
}

.textarea-conteudo:focus {
  outline: none;
  border-color: #14b8a6;
  box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2);
  background: rgba(30, 41, 59, 0.9);
}

.btn-salvar {
  padding: 12px 28px;
  background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%);
  color: #0f172a;
  border: none;
  border-radius: 8px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(20, 184, 166, 0.3);
}

.btn-salvar:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(20, 184, 166, 0.5);
}

.btn-salvar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.lista-anotacoes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 32px;
}

.anotacao-item {
  background: linear-gradient(135deg, #1e293b 0%, #172339 100%);
  border: 1px solid rgba(20, 184, 166, 0.15);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: all 0.3s ease;
}

.anotacao-item:hover {
  transform: translateY(-8px);
  box-shadow: 0 16px 48px rgba(20, 184, 166, 0.3);
  border-color: rgba(20, 184, 166, 0.4);
}

.anotacao-header {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 12px;
}

.anotacao-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #14b8a6;
  line-height: 1.3;
}

.btn-deletar {
  background: none;
  border: none;
  color: #ef4444;
  cursor: pointer;
  padding: 6px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.btn-deletar:hover {
  color: #dc2626;
  transform: scale(1.15);
}

.anotacao-conteudo {
  color: #cbd5e1;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.anotacao-data {
  color: #64748b;
  font-size: 12px;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .form-anotacao {
    padding: 16px;
    gap: 12px;
  }

  .lista-anotacoes {
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: 16px;
  }

  .anotacao-item {
    padding: 16px;
  }
}
</style>
