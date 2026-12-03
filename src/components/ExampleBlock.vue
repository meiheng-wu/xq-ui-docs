<!-- @format -->

<script setup lang="ts">
import { computed, ref } from "vue";
import { CaretBottom, CopyDocument, Select } from "@element-plus/icons-vue";
import { highlight } from "@/utils/highlight";

const props = defineProps<{
  /** 功能标题（demo-section title） */
  title: string;
  /** 功能说明（demo-section description） */
  description?: string;
  /** 用法代码（.uvue 片段） */
  code: string;
  /** 默认是否展开代码（EP 风格默认收起） */
  defaultExpanded?: boolean;
}>();

const expanded = ref(props.defaultExpanded ?? false);
const copied = ref(false);
const lines = computed(() => highlight(props.code));

async function copy() {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(props.code);
    } else {
      // 兜底：老浏览器 / 非安全上下文
      const ta = document.createElement("textarea");
      ta.value = props.code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    copied.value = true;
    setTimeout(() => (copied.value = false), 1600);
  } catch {
    /* 剪贴板不可用（如标签页失焦）时忽略 */
  }
}
</script>

<template>
  <section class="exblock">
    <header class="exblock__head">
      <h3 class="exblock__title">{{ title }}</h3>
      <p
        v-if="description"
        class="exblock__desc"
      >
        {{ description }}
      </p>
    </header>
    <div class="exblock__demo">
      <slot />
    </div>
    <div
      v-if="code"
      class="exblock__codebar"
    >
      <span class="exblock__lang">VUE</span>
      <div class="exblock__actions">
        <el-button
          text
          size="small"
          :icon="copied ? Select : CopyDocument"
          @click="copy"
        >
          {{ copied ? "已复制" : "复制代码" }}
        </el-button>
        <el-button
          text
          size="small"
          class="exblock__toggle"
          @click="expanded = !expanded"
        >
          <span class="exblock__toggle-label">{{
            expanded ? "收起代码" : "显示代码"
          }}</span>
          <el-icon
            class="exblock__caret"
            :class="{ 'exblock__caret--open': expanded }"
          >
            <CaretBottom />
          </el-icon>
        </el-button>
      </div>
    </div>
    <el-collapse-transition>
      <div
        v-show="expanded && code"
        class="exblock__code"
      >
        <pre><code><div v-for="(l, i) in lines" :key="i" class="exblock__line"><span class="exblock__ln">{{ i + 1 }}</span><span v-html="l.html"></span></div></code></pre>
      </div>
    </el-collapse-transition>
  </section>
</template>

<style scoped>
.exblock {
  border: 1px solid var(--docs-border);
  border-radius: 8px;
  margin: 0 0 28px;
  overflow: hidden;
  background: var(--docs-bg);
  transition: border-color 0.2s;
}

.exblock:hover {
  border-color: var(--docs-border-strong);
}

/* 标题与描述 */
.exblock__head {
  padding: 18px 24px 0;
}

.exblock__title {
  font-size: 15.5px;
  font-weight: 600;
  margin: 0 0 6px;
  color: var(--docs-text);
}

.exblock__desc {
  font-size: 13.5px;
  color: var(--docs-text-2);
  line-height: 1.7;
  margin: 0;
}

/* 在线演示区域（EP 风格浅灰底） */
.exblock__demo {
  padding: 20px 24px;
}

/* 代码操作条 */
.exblock__codebar {
  border-top: 1px solid var(--docs-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  background: var(--docs-bg);
}

.exblock__lang {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--docs-text-3);
  padding-left: 8px;
  user-select: none;
}

.exblock__actions {
  display: flex;
  gap: 6px;
}

.exblock__actions :deep(.el-button) {
  color: var(--docs-text-2);
}

.exblock__actions :deep(.el-button:hover) {
  color: var(--docs-primary);
  background: var(--docs-primary-weak);
}

.exblock__toggle-label {
  margin-right: 4px;
}

.exblock__caret {
  margin-left: 2px;
  transition: transform 0.2s;
}

.exblock__caret--open {
  transform: rotate(180deg);
}

/* 代码面板（深色，类似 EP 文档） */
.exblock__code {
  border-top: 1px solid var(--docs-border);
  background: #1e1e28;
  max-height: 520px;
  overflow: auto;
}

.exblock__code pre {
  margin: 0;
  padding: 14px 0;
  background: transparent;
}

.exblock__code code {
  display: block;
  background: transparent;
  font-family: "JetBrains Mono", Consolas, Menlo, monospace;
  font-size: 12.8px;
  line-height: 1.65;
}

.exblock__line {
  display: flex;
  padding: 0 18px 0 0;
  white-space: pre;
}

.exblock__ln {
  flex-shrink: 0;
  width: 44px;
  text-align: right;
  padding-right: 16px;
  color: #4a5068;
  user-select: none;
}
</style>

<style>
/* 高亮着色（非 scoped：v-html 动态节点） */
.exblock__code .tok-tag {
  color: #7ee0a3;
}
.exblock__code .tok-attr {
  color: #8ab8ff;
}
.exblock__code .tok-str {
  color: #e6b96b;
}
.exblock__code .tok-kw {
  color: #c678dd;
}
.exblock__code .tok-num {
  color: #d19a66;
}
.exblock__code .tok-comment {
  color: #6a7186;
  font-style: italic;
}
.exblock__code .tok-punct {
  color: #8892a8;
}
.exblock__code .tok-fn {
  color: #61cdbb;
}
.exblock__code .tok-mustache {
  color: #e06c9f;
}
</style>
