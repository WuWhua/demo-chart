<template>
  <div class="container">
    <div class="toolbar">
      <button @click="clearAll">清除所有高亮</button>
      <div class="color-picker">
        <div v-for="color in colors" 
             :key="color"
             :style="{backgroundColor: color}"
             @click="selectedColor = color"
             :class="{selected: selectedColor === color}"></div>
      </div>
    </div>
    <div class="content" id="content">
      <h2>复杂结构示例</h2>
      <p>这是一个包含<span>嵌套元素</span>和多个文本节点的复杂结构。尝试选择不同位置<span>测试高亮重合</span>功能。注意：高亮状态会被持久化保存。</p>
      <p>第二段示例包含<strong>不同标签</strong>和<em>混合内容</em>，用于测试各种情况下的高亮表现。</p>
    </div>
  </div>
</template>

<script>
let uid = 1

export default {
  data() {
    return {
      highlights: new Map(),
      colors: ['#ffeb3b', '#a5d6a7', '#81d4fa'],
      selectedColor: '#ffeb3b'
    }
  },

  mounted() {
    this.restoreHighlights()
    document.addEventListener('mouseup', this.handleSelection)
  },

  beforeDestroy() {
    document.removeEventListener('mouseup', this.handleSelection)
  },

  methods: {
    handleSelection() {
      const sel = window.getSelection()
      if (sel.isCollapsed) return

      const range = sel.getRangeAt(0)
      this.createHighlight(range)
      sel.removeAllRanges()
    },

    createHighlight(range) {
      const id = `h${uid++}`
      const { startMeta, endMeta } = this.serializeRange(range)
      const highlight = {
        id,
        color: this.selectedColor,
        startMeta,
        endMeta,
        text: range.toString()
      }

      this.applyHighlight(highlight)
      this.highlights.set(id, highlight)
      this.saveHighlights()
    },

    serializeRange(range) {
      return {
        startMeta: this.serializePosition(range.startContainer, range.startOffset),
        endMeta: this.serializePosition(range.endContainer, range.endOffset)
      }
    },

    serializePosition(node, offset) {
      const parent = this.findTextParent(node)
      const textOffset = this.getTextPreOffset(parent, node, offset)
      const parents = document.getElementsByTagName(parent.tagName)
      const index = Array.from(parents).indexOf(parent)

      return {
        tagName: parent.tagName,
        index,
        textOffset
      }
    },

    findTextParent(node) {
      while (node && node.nodeType !== Node.ELEMENT_NODE) {
        node = node.parentElement
      }
      return node
    },

    getTextPreOffset(parent, node, offset) {
      let total = 0
      const walker = document.createTreeWalker(
        parent,
        NodeFilter.SHOW_TEXT,
        null,
        false
      )

      let curNode
      while ((curNode = walker.nextNode())) {
        if (curNode === node) {
          total += offset
          break
        }
        total += curNode.textContent.length
      }
      return total
    },

    applyHighlight(highlight) {
      const start = this.deserializePosition(highlight.startMeta)
      const end = this.deserializePosition(highlight.endMeta)
      if (!start.node || !end.node) return

      const range = document.createRange()
      range.setStart(start.node, start.offset)
      range.setEnd(end.node, end.offset)

      this.wrapRange(range, highlight)
    },

    deserializePosition(meta) {
      const parents = document.getElementsByTagName(meta.tagName)
      const parent = parents[meta.index]
      if (!parent) return {}

      const walker = document.createTreeWalker(
        parent,
        NodeFilter.SHOW_TEXT,
        null,
        false
      )

      let remaining = meta.textOffset
      let targetNode = null
      let targetOffset = 0

      let node
      while ((node = walker.nextNode())) {
        const length = node.textContent.length
        if (remaining <= length) {
          targetNode = node
          targetOffset = remaining
          break
        }
        remaining -= length
      }

      return { node: targetNode, offset: targetOffset }
    },

    wrapRange(range, highlight) {
      const spans = []
      const textNodes = this.getTextNodes(range)
      
      textNodes.forEach(({ node, startOffset, endOffset }) => {
        let wrapper = this.findExistingWrapper(node)
        
        if (wrapper) {
          this.updateExistingWrapper(wrapper, highlight.id)
        } else {
          wrapper = this.createNewWrapper(node, highlight)
          spans.push(wrapper)
        }

        this.splitAndWrap(node, startOffset, endOffset, wrapper, highlight.id)
      })

      spans.forEach(span => {
        const parent = span.parentNode
        parent.normalize()
      })
    },

    getTextNodes(range) {
      const textNodes = []
      const iterator = document.createNodeIterator(
        range.commonAncestorContainer,
        NodeFilter.SHOW_TEXT,
        node => {
          const nodeRange = document.createRange()
          nodeRange.selectNodeContents(node)
          return range.intersectsNode(node) ? 
            NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
        }
      )

      let node
      while ((node = iterator.nextNode())) {
        const startOffset = Math.max(
          range.startOffset - node.startOffset,
          0
        )
        const endOffset = Math.min(
          range.endOffset - node.startOffset,
          node.textContent.length
        )
        textNodes.push({ node, startOffset, endOffset })
      }

      return textNodes
    },

    splitAndWrap(node, start, end, wrapper, id) {
      if (start > 0) {
        node.splitText(start)
        node = node.nextSibling
      }

      if (end < node.textContent.length) {
        node.splitText(end - start)
      }

      if (!node.parentNode.isSameNode(wrapper)) {
        const clone = node.cloneNode(true)
        wrapper.appendChild(clone)
        node.parentNode.replaceChild(wrapper, node)
      }

      this.updateHighlightIds(wrapper, id)
    },

    findExistingWrapper(node) {
      let parent = node.parentNode
      while (parent && parent !== document) {
        if (parent.classList.contains('highlight')) {
          return parent
        }
        parent = parent.parentNode
      }
      return null
    },

    createNewWrapper(node, highlight) {
      const span = document.createElement('span')
      span.className = 'highlight'
      span.style.backgroundColor = highlight.color
      span.dataset.highlightIds = highlight.id
      return span
    },

    updateExistingWrapper(wrapper, id) {
      const ids = new Set(wrapper.dataset.highlightIds.split(','))
      if (!ids.has(id)) {
        ids.add(id)
        wrapper.dataset.highlightIds = Array.from(ids).join(',')
      }
    },

    updateHighlightIds(wrapper, id) {
      const ids = wrapper.dataset.highlightIds 
        ? new Set(wrapper.dataset.highlightIds.split(',')) 
        : new Set()
      ids.add(id)
      wrapper.dataset.highlightIds = Array.from(ids).join(',')
    },

    saveHighlights() {
      const data = Array.from(this.highlights.values())
      localStorage.setItem('highlights', JSON.stringify(data))
    },

    restoreHighlights() {
      const data = localStorage.getItem('highlights')
      if (data) {
        JSON.parse(data).forEach(h => {
          this.highlights.set(h.id, h)
          this.applyHighlight(h)
        })
      }
    },

    clearAll() {
      document.querySelectorAll('.highlight').forEach(el => {
        this.removeHighlightElement(el)
      })
      this.highlights.clear()
      localStorage.removeItem('highlights')
    },

    removeHighlightElement(el) {
      const parent = el.parentNode
      const ids = el.dataset.highlightIds.split(',')
      
      ids.forEach(id => this.highlights.delete(id))
      
      if (el.childNodes.length > 0) {
        const fragment = document.createDocumentFragment()
        while (el.firstChild) {
          fragment.appendChild(el.firstChild)
        }
        parent.replaceChild(fragment, el)
      } else {
        parent.removeChild(el)
      }
      parent.normalize()
    }
  }
}
</script>

<style>
.highlight {
  transition: background-color 0.3s;
  border-radius: 2px;
}

.toolbar {
  padding: 10px;
  display: flex;
  gap: 10px;
  align-items: center;
}

.color-picker {
  display: flex;
  gap: 5px;
}

.color-picker > div {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid transparent;
}

.color-picker > div.selected {
  border-color: #333;
}

button {
  padding: 6px 12px;
  background: #2196F3;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.content {
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  line-height: 1.6;
}

p {
  margin: 1em 0;
}
</style>