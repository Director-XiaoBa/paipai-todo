<template>
  <!-- 1280×720 画布 管理页 -->
  <div class="w-screen h-screen overflow-hidden bg-[#EDEEF5]">
    <div class="absolute inset-0 flex items-center justify-center">
      <div
        ref="canvasRef"
        :style="canvasStyle"
        class="bg-white overflow-hidden rounded-[12px]"
        style="box-shadow: 0 4px 24px rgba(0,0,0,0.08)"
      >
        <div class="w-[1280px] h-[720px] flex flex-col p-[20px]">
          <!-- 顶栏 -->
          <div class="flex items-center justify-between mb-[16px] shrink-0">
            <div class="flex items-center gap-[12px]">
              <button @click="goBack"
                class="w-[32px] h-[32px] flex items-center justify-center rounded-[8px] hover:bg-[#f0f2ff] transition-colors cursor-pointer">
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path d="M12 4L6 10L12 16" stroke="#666" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
              <h1 class="text-[18px] font-bold text-[var(--color-text-primary)]">语录管理</h1>
              <span class="text-[12px] text-[var(--color-text-muted)]">共 {{ quotes.length }} 条</span>
            </div>
            <button @click="showAdd = true"
              class="h-[34px] px-[16px] rounded-[8px] text-[13px] font-semibold text-white cursor-pointer"
              :style="{ backgroundColor: 'var(--color-primary)' }">
              + 新增语录
            </button>
          </div>

          <!-- 语录列表（可滚动） -->
          <div class="flex-1 overflow-y-auto min-h-0">
            <div v-if="quotes.length === 0" class="flex items-center justify-center h-full text-[14px] text-[var(--color-text-muted)]">
              暂无语录，点击右上角新增
            </div>

            <div v-for="quote in quotes" :key="quote.id"
              class="flex items-start gap-[12px] px-[14px] py-[10px] rounded-[10px] mb-[6px]"
              :class="quote.enabled ? 'bg-[#f8f9ff]' : 'bg-[#f5f5f5] opacity-60'"
            >
              <!-- 序号 -->
              <span class="text-[12px] text-[var(--color-text-muted)] w-[24px] shrink-0 mt-[3px]">{{ quote.id }}</span>

              <!-- 内容 -->
              <div class="flex-1 min-w-0">
                <p class="text-[13px] text-[var(--color-text-primary)] leading-relaxed">{{ quote.text }}</p>
                <div class="flex items-center gap-[10px] mt-[4px]">
                  <span v-if="quote.author" class="text-[11px] text-[var(--color-text-muted)]">— {{ quote.author }}</span>
                  <span class="text-[11px] text-[var(--color-text-muted)]"
                    :class="quote.enabled ? 'text-green-500' : 'text-gray-400'">
                    {{ quote.enabled ? '已启用' : '已禁用' }}
                  </span>
                </div>
              </div>

              <!-- 操作按钮 -->
              <div class="flex items-center gap-[6px] shrink-0">
                <button @click="editQuote(quote)"
                  class="w-[30px] h-[30px] flex items-center justify-center rounded-[6px] hover:bg-white transition-colors cursor-pointer"
                  title="编辑">
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                    <path d="M13 3L17 7L7 17H3V13L13 3Z" stroke="#999" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
                <button @click="toggleQuote(quote)"
                  class="w-[30px] h-[30px] flex items-center justify-center rounded-[6px] hover:bg-white transition-colors cursor-pointer"
                  :title="quote.enabled ? '禁用' : '启用'">
                  <svg v-if="quote.enabled" width="15" height="15" viewBox="0 0 20 20" fill="none">
                    <path d="M4 4L16 16M16 4L4 16" stroke="#999" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                  <svg v-else width="15" height="15" viewBox="0 0 20 20" fill="none">
                    <path d="M5 10H15" stroke="#999" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
                <button @click="deleteQuote(quote.id)"
                  class="w-[30px] h-[30px] flex items-center justify-center rounded-[6px] hover:bg-white transition-colors cursor-pointer"
                  title="删除">
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                    <path d="M4 6H16M7 6V4C7 3.45 7.45 3 8 3H12C12.55 3 13 3.45 13 4V6M15 6V16C15 16.55 14.55 17 14 17H6C5.45 17 5 16.55 5 16V6" stroke="#FF6B6B" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <div v-if="showAdd || editingQuote" class="fixed inset-0 bg-black/30 flex items-center justify-center z-50"
      @click.self="closeEdit">
      <div class="bg-white rounded-[14px] w-[420px] p-[24px]" style="box-shadow: 0 8px 32px rgba(0,0,0,0.12)">
        <h2 class="text-[15px] font-bold mb-[16px]">{{ editingQuote ? '编辑语录' : '新增语录' }}</h2>

        <div class="mb-[12px]">
          <label class="text-[12px] text-[var(--color-text-muted)] mb-[4px] block">语录内容</label>
          <textarea v-model="formText" maxlength="500" rows="3"
            class="w-full border border-[#e0e0e0] rounded-[8px] px-[12px] py-[8px] text-[13px] outline-none resize-none"
            placeholder="输入语录内容..."
            :style="{ borderColor: 'var(--color-primary)' }"
          ></textarea>
          <span class="text-[11px] text-[var(--color-text-muted)]">{{ formText.length }}/500</span>
        </div>

        <div class="mb-[20px]">
          <label class="text-[12px] text-[var(--color-text-muted)] mb-[4px] block">作者（可选）</label>
          <input v-model="formAuthor" maxlength="100"
            class="w-full border border-[#e0e0e0] rounded-[8px] px-[12px] py-[8px] text-[13px] outline-none"
            placeholder="留空则不显示作者"
          />
        </div>

        <div class="flex justify-end gap-[10px]">
          <button @click="closeEdit"
            class="h-[34px] px-[20px] rounded-[8px] text-[13px] text-[#666] bg-[#f0f0f0] cursor-pointer">
            取消
          </button>
          <button @click="submitQuote"
            class="h-[34px] px-[20px] rounded-[8px] text-[13px] font-semibold text-white cursor-pointer"
            :style="{ backgroundColor: 'var(--color-primary)' }"
            :disabled="!formText.trim()">
            确定
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { quoteApi, type Quote } from '../api/语录'

const router = useRouter()
const authStore = useAuthStore()

const quotes = ref<Quote[]>([])
const showAdd = ref(false)
const editingQuote = ref<Quote | null>(null)
const formText = ref('')
const formAuthor = ref('')

const CANVAS_W = 1280
const CANVAS_H = 720
const viewportW = ref(window.innerWidth)
const viewportH = ref(window.innerHeight)

function updateViewport() {
  viewportW.value = window.innerWidth
  viewportH.value = window.innerHeight
}

const canvasStyle = computed(() => {
  const scale = Math.min(viewportW.value / CANVAS_W, viewportH.value / CANVAS_H)
  return {
    width: `${CANVAS_W}px`,
    height: `${CANVAS_H}px`,
    transform: `scale(${scale})`,
  }
})

function goBack() {
  router.push('/home')
}

function closeEdit() {
  showAdd.value = false
  editingQuote.value = null
  formText.value = ''
  formAuthor.value = ''
}

async function fetchQuotes() {
  try {
    quotes.value = await quoteApi.getAll()
  } catch (e) {
    console.error('获取语录失败', e)
  }
}

async function submitQuote() {
  if (!formText.value.trim()) return
  try {
    if (editingQuote.value) {
      await quoteApi.update(editingQuote.value.id, {
        text: formText.value.trim(),
        author: formAuthor.value.trim(),
      })
    } else {
      await quoteApi.create(formText.value.trim(), formAuthor.value.trim())
    }
    closeEdit()
    await fetchQuotes()
  } catch (e: any) {
    console.error('保存失败', e)
  }
}

function editQuote(quote: Quote) {
  editingQuote.value = quote
  formText.value = quote.text
  formAuthor.value = quote.author
}

async function toggleQuote(quote: Quote) {
  try {
    await quoteApi.update(quote.id, { enabled: !quote.enabled })
    await fetchQuotes()
  } catch (e) {
    console.error('切换状态失败', e)
  }
}

async function deleteQuote(id: number) {
  if (!confirm('确定删除这条语录吗？')) return
  try {
    await quoteApi.remove(id)
    await fetchQuotes()
  } catch (e) {
    console.error('删除失败', e)
  }
}

onMounted(() => {
  window.addEventListener('resize', updateViewport)
  fetchQuotes()
})
</script>
