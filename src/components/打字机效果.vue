<template>
  <div class="demoPage">
    <div class="boxStyle markdownBox" v-html="processedHtml" ref="markdownContainer" />

    <div class="boxStyle operationBox ">
      <p>操作</p>
      <div class="btnBox">
        <el-button @click="editMsg(1)" plain type="primary" :icon="EditPen">扩写</el-button>
        <el-button @click="editMsg(2)" plain type="primary" :icon="Refresh">改写</el-button>
        <el-button @click="editMsg(3)" plain type="primary" :icon="Plus">续写</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { EditPen, Refresh, Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { parseMarkdown } from '@/utils/markdownParser'
import { ref, nextTick, watchEffect } from 'vue'

const markdownText = ref("# 示例标题\nHello World!")
const processedHtml = ref(parseMarkdown(markdownText.value))
const markdownContainer = ref(null)

// 获取选中文本及其在原始内容中的位置
const getSelectionInfo = () => {
  const selection = window.getSelection()
  if (!selection.rangeCount) return null

  const range = selection.getRangeAt(0)
  const preSelectionRange = range.cloneRange()
  preSelectionRange.selectNodeContents(markdownContainer.value)
  preSelectionRange.setEnd(range.startContainer, range.startOffset)

  return {
    text: selection.toString().trim(),
    start: preSelectionRange.toString().length,
    end: preSelectionRange.toString().length + selection.toString().length
  }
}

// 打字机效果动画
const typewriterAnimation = (targetText, currentLength = 0) => {
  if (currentLength < targetText.length) {
    markdownText.value = targetText.slice(0, currentLength + 1)
    requestAnimationFrame(() => {
      typewriterAnimation(targetText, currentLength + 1)
    })
  }
}

const editMsg = async (type) => {
  const selection = getSelectionInfo()


  let newContent = ''
  switch (type) {
    case 1: newContent = '# 扩写后的内容\n**示例内容**...'; break
    case 2: newContent = '## 改写后的内容\n`console.log("Hello")`'; break
    case 3: newContent = '### 续写内容\n1. 列表项\n2. 继续添加...'; break
  }

  const original = markdownText.value
  let newText = ''

  if (type === 1 || type === 2) {
    // 替换选中内容
    if (!selection || !selection.text) {
      ElMessage({
        message: '请先选中文本',
        type: 'warning',
      })
      return
    }
    newText = original.slice(0, selection.start) +
      newContent +
      original.slice(selection.end)
  } else if (type === 3) {
    // 在选中内容后追加
    newText = original + newContent
  }

  // 执行打字机动画
  const originalLength = markdownText.value.length
  const targetLength = newText.length
  const animateText = original + newText // 临时拼接用于动画

  await nextTick()
  typewriterAnimation(animateText.slice(0, originalLength + targetLength))
}

// 更新处理后的HTML
watchEffect(() => {
  processedHtml.value = parseMarkdown(markdownText.value)
})
</script>

<style scoped lang="less">
/* 添加打字机动画效果 */
.markdownBox {
  position: relative;
  overflow: hidden;

  &::after {
    content: "|";
    animation: blink 1s infinite;
    color: #333;
  }
}

@keyframes blink {

  0%,
  100% {
    opacity: 0
  }

  50% {
    opacity: 1
  }
}

.demoPage {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  display: grid;
  grid-template-columns: 1fr 400px;
  padding: 10px;
  box-sizing: border-box;
  grid-gap: 10px;

  .boxStyle {
    background-color: #fff;
    padding: 20px;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    &.markdownBox {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      line-height: 1.6;


      h1 {
        border-bottom: 1px solid #eaecef;
        padding-bottom: 0.3em;
      }

      pre {
        background: #f6f8fa;
        padding: 16px;
        border-radius: 6px;
        overflow: auto;
      }

      code {
        font-family: SFMono-Regular, Consolas, Liberation Mono, Menlo, monospace;
      }
    }

    &.operationBox {}
  }


}
</style>